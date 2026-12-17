import zlib from 'zlib';
import type { NextFunction, Request, Response } from 'express';

const COMPRESSIBLE_CONTENT_TYPE_RE =
  /^(?:text\/|application\/(?:json|javascript|x-javascript|xml|xhtml\+xml)|image\/svg\+xml)/i;

const SKIP_CONTENT_TYPE_RE =
  /^(?:image\/(?!svg\+xml)|video\/|audio\/|font\/|application\/(?:zip|gzip|x-gzip|octet-stream|pdf|woff|woff2))/i;

const DEFAULT_THRESHOLD_BYTES = 1024;

function chooseEncoding(req: Request): 'br' | 'gzip' | null {
  if (req.headers['x-no-compression']) return null;
  const acceptRaw = req.headers['accept-encoding'];
  const accept = Array.isArray(acceptRaw) ? acceptRaw.join(',') : acceptRaw || '';
  if (!accept) return null;

  // Match br and gzip tokens cleanly while respecting q=0 opt-outs
  const tokens = accept.toLowerCase().split(',').map((t) => t.trim());
  let brAllowed = false;
  let gzipAllowed = false;

  for (const token of tokens) {
    const [enc, ...params] = token.split(';').map((p) => p.trim());
    const qParam = params.find((p) => p.startsWith('q='));
    const qVal = qParam ? Number(qParam.slice(2)) : 1;
    if (Number.isFinite(qVal) && qVal === 0) continue;
    if (enc === 'br') brAllowed = true;
    if (enc === 'gzip') gzipAllowed = true;
  }

  if (brAllowed) return 'br';
  if (gzipAllowed) return 'gzip';
  return null;
}

function isCompressibleContentType(contentType: string | number | string[] | undefined): boolean {
  if (!contentType) return false;
  const str = Array.isArray(contentType) ? contentType.join(';') : String(contentType);
  if (SKIP_CONTENT_TYPE_RE.test(str)) return false;
  return COMPRESSIBLE_CONTENT_TYPE_RE.test(str);
}

export function createCompressionMiddleware(thresholdBytes = DEFAULT_THRESHOLD_BYTES) {
  return function compressionMiddleware(req: Request, res: Response, next: NextFunction) {
    if (req.method === 'HEAD') {
      next();
      return;
    }

    const chosenEncoding = chooseEncoding(req);
    if (!chosenEncoding) {
      res.vary('Accept-Encoding');
      next();
      return;
    }
    const encoding: 'br' | 'gzip' = chosenEncoding;

    res.vary('Accept-Encoding');

    let decided = false;
    let compressing = false;
    let compressor: zlib.BrotliCompress | zlib.Gzip | null = null;
    const bufferedChunks: Buffer[] = [];
    let bufferedBytes = 0;

    const origWrite = res.write.bind(res) as (...args: unknown[]) => boolean;
    const origEnd = res.end.bind(res) as (...args: unknown[]) => Response;
    const origOn = res.on.bind(res);

    function flushBufferedWithoutCompression() {
      decided = true;
      compressing = false;
      for (const c of bufferedChunks) {
        origWrite(c);
      }
      bufferedChunks.length = 0;
    }

    function startCompressor() {
      decided = true;
      compressing = true;
      res.removeHeader('Content-Length');
      res.setHeader('Content-Encoding', encoding);

      compressor =
        encoding === 'br'
          ? zlib.createBrotliCompress({
              params: {
                [zlib.constants.BROTLI_PARAM_QUALITY]: 4,
              },
            })
          : zlib.createGzip({ level: 6 });

      compressor.on('data', (chunk: Buffer) => {
        if (!origWrite(chunk)) {
          compressor?.pause();
        }
      });

      origOn('drain', () => {
        compressor?.resume();
      });

      compressor.on('end', () => {
        origEnd();
      });

      for (const c of bufferedChunks) {
        compressor.write(c);
      }
      bufferedChunks.length = 0;
    }

    function shouldNeverCompressStatus(): boolean {
      const code = res.statusCode;
      return code < 200 || code === 204 || code === 304;
    }

    res.write = function patchedWrite(
      chunk: unknown,
      encodingOrCb?: BufferEncoding | ((error: Error | null | undefined) => void),
      cb?: (error: Error | null | undefined) => void,
    ): boolean {
      if (chunk === undefined || chunk === null) {
        return origWrite(chunk, encodingOrCb, cb);
      }

      const buf = Buffer.isBuffer(chunk)
        ? chunk
        : Buffer.from(
            String(chunk),
            typeof encodingOrCb === 'string' ? encodingOrCb : 'utf8',
          );

      if (!decided) {
        if (
          shouldNeverCompressStatus() ||
          res.getHeader('Content-Encoding') ||
          !isCompressibleContentType(res.getHeader('Content-Type'))
        ) {
          decided = true;
          compressing = false;
          return origWrite(buf);
        }

        const contentLengthHeader = res.getHeader('Content-Length');
        const knownLen = contentLengthHeader ? Number(contentLengthHeader) : NaN;
        if (Number.isFinite(knownLen) && knownLen < thresholdBytes) {
          decided = true;
          compressing = false;
          return origWrite(buf);
        }

        bufferedChunks.push(buf);
        bufferedBytes += buf.length;

        if (
          bufferedBytes >= thresholdBytes ||
          (Number.isFinite(knownLen) && knownLen >= thresholdBytes)
        ) {
          startCompressor();
        }
        return true;
      }

      if (compressing && compressor) {
        return compressor.write(buf);
      }
      return origWrite(buf);
    } as Response['write'];

    res.end = function patchedEnd(
      chunk?: unknown,
      encodingOrCb?: BufferEncoding | (() => void),
      cb?: () => void,
    ): Response {
      const finalChunk =
        chunk !== undefined && chunk !== null && typeof chunk !== 'function'
          ? Buffer.isBuffer(chunk)
            ? chunk
            : Buffer.from(
                String(chunk),
                typeof encodingOrCb === 'string' ? encodingOrCb : 'utf8',
              )
          : null;

      if (!decided) {
        if (finalChunk) {
          bufferedChunks.push(finalChunk);
          bufferedBytes += finalChunk.length;
        }

        if (
          shouldNeverCompressStatus() ||
          res.getHeader('Content-Encoding') ||
          !isCompressibleContentType(res.getHeader('Content-Type')) ||
          bufferedBytes < thresholdBytes
        ) {
          if (bufferedChunks.length === 1 && finalChunk && bufferedChunks[0] === finalChunk) {
            bufferedChunks.length = 0;
            decided = true;
            compressing = false;
            return origEnd(finalChunk);
          }
          flushBufferedWithoutCompression();
          return origEnd();
        }

        const combined =
          bufferedChunks.length === 1 ? bufferedChunks[0] : Buffer.concat(bufferedChunks);
        bufferedChunks.length = 0;
        decided = true;
        compressing = true;

        const compressed =
          encoding === 'br'
            ? zlib.brotliCompressSync(combined, {
                params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 4 },
              })
            : zlib.gzipSync(combined, { level: 6 });

        res.removeHeader('Content-Length');
        res.setHeader('Content-Encoding', encoding);
        res.setHeader('Content-Length', String(compressed.length));
        return origEnd(compressed);
      }

      if (compressing && compressor) {
        if (finalChunk) {
          compressor.end(finalChunk);
        } else {
          compressor.end();
        }
        return res;
      }

      if (finalChunk) {
        return origEnd(finalChunk);
      }
      return origEnd();
    } as Response['end'];

    next();
  };
}
