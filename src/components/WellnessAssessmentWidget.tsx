import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowRight, CheckCircle2, ClipboardCheck, RotateCcw } from 'lucide-react';
import { useWellness } from '../context/WellnessContext';
import { buildWhatsAppUrl } from '../utils/whatsapp';

interface AssessmentAnswers {
  ageGroup: string;
  heightCm: string;
  weightKg: string;
  goal: string;
  activity: string;
  eatingHabit: string;
  sleepHours: string;
}

export function WellnessAssessmentWidget() {
  const { lang, t, siteData } = useWellness();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<AssessmentAnswers>({
    ageGroup: '',
    heightCm: '168',
    weightKg: '68',
    goal: '',
    activity: '',
    eatingHabit: '',
    sleepHours: '',
  });
  const [validationError, setValidationError] = useState('');
  const [completed, setCompleted] = useState(false);

  const totalSteps = 6;

  const validateCurrentStep = () => {
    setValidationError('');
    if (step === 0 && !answers.ageGroup) {
      setValidationError(lang === 'hi' ? 'कृपया आयु वर्ग चुनें।' : 'Please select an age group.');
      return false;
    }
    if (step === 1) {
      const h = parseFloat(answers.heightCm);
      const w = parseFloat(answers.weightKg);
      if (!Number.isFinite(h) || h < 110 || h > 235 || !Number.isFinite(w) || w < 25 || w > 240) {
        setValidationError(
          lang === 'hi'
            ? 'कृपया मान्य लंबाई (110–235 cm) और वजन (25–240 kg) दर्ज करें।'
            : 'Please enter valid height (110–235 cm) and weight (25–240 kg).',
        );
        return false;
      }
    }
    if (step === 2 && !answers.goal) {
      setValidationError(lang === 'hi' ? 'कृपया मुख्य लक्ष्य चुनें।' : 'Please select your primary goal.');
      return false;
    }
    if (step === 3 && !answers.activity) {
      setValidationError(lang === 'hi' ? 'कृपया गतिविधि स्तर चुनें।' : 'Please select your activity level.');
      return false;
    }
    if (step === 4 && !answers.eatingHabit) {
      setValidationError(lang === 'hi' ? 'कृपया खान-पान की आदत चुनें।' : 'Please select your eating habit.');
      return false;
    }
    if (step === 5 && !answers.sleepHours) {
      setValidationError(lang === 'hi' ? 'कृपया नींद की अवधि चुनें।' : 'Please select your sleep pattern.');
      return false;
    }
    return true;
  };

  const handleNext = () => {
    if (!validateCurrentStep()) return;
    if (step < totalSteps - 1) {
      setStep((s) => s + 1);
    } else {
      setCompleted(true);
    }
  };

  const handleReset = () => {
    setStep(0);
    setCompleted(false);
    setValidationError('');
    setAnswers({
      ageGroup: '',
      heightCm: '168',
      weightKg: '68',
      goal: '',
      activity: '',
      eatingHabit: '',
      sleepHours: '',
    });
  };

  const computedBmi = (() => {
    const h = parseFloat(answers.heightCm) / 100;
    const w = parseFloat(answers.weightKg);
    if (!h || !w) return null;
    return (w / (h * h)).toFixed(1);
  })();

  const summaryWhatsAppUrl = buildWhatsAppUrl(
    `Hello Bhawna Wellness Center,\n\nI completed the online Wellness Assessment.\nGoal: ${answers.goal}\nActivity: ${answers.activity}\nMorning Habit: ${answers.eatingHabit}\n\nI would like to schedule a consultation at your Saharsa center.`,
    siteData.settings.whatsappNumber,
  );

  const optionCardClass = (selected: boolean) =>
    `p-4 rounded-xl border text-left transition-all cursor-pointer ${
      selected
        ? 'border-[#008C76] bg-[#F0F8F3] text-[#103D32] font-semibold shadow-sm'
        : 'border-[#103D32]/15 bg-white hover:border-[#008C76]/50 text-[#172B25]'
    }`;

  return (
    <section className="py-16 lg:py-20 bg-[#F9FCFA] border-b border-[#103D32]/10">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <p className="text-sm font-ui font-medium text-[#008C76] mb-1.5">
            {lang === 'hi' ? 'निःशुल्क ऑनलाइन क्विज़ (कोई अकाउंट आवश्यक नहीं)' : 'Quick Guided Check (No Account Required)'}
          </p>
          <h2 className="font-display font-bold text-3xl sm:text-4xl text-[#103D32] tracking-tight mb-2.5">
            {t.sections.assessmentHeading}
          </h2>
          <p className="text-sm sm:text-base text-[#52665D]">{t.sections.assessmentSub}</p>
        </div>

        <div className="bg-white rounded-3xl border border-[#103D32]/10 shadow-sm p-6 sm:p-10">
          {!completed ? (
            <div className="space-y-6">
              {/* Progress Bar */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-ui text-[#52665D]">
                  <span>
                    {lang === 'hi' ? `चरण ${step + 1} / ${totalSteps}` : `Step ${step + 1} of ${totalSteps}`}
                  </span>
                  <span className="tabular-nums">{Math.round(((step + 1) / totalSteps) * 100)}%</span>
                </div>
                <div className="h-2 rounded-full bg-[#F0F8F3] overflow-hidden">
                  <motion.div
                    className="h-full bg-[#008C76] rounded-full"
                    initial={false}
                    animate={{ width: `${((step + 1) / totalSteps) * 100}%` }}
                    transition={{ duration: 0.25 }}
                  />
                </div>
              </div>

              {step === 0 && (
                <div className="space-y-4">
                  <h3 className="font-display font-bold text-xl text-[#103D32]">
                    {lang === 'hi' ? '1. आपका आयु वर्ग क्या है?' : '1. What is your age group?'}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {[
                      { val: '18-29', en: '18 – 29 years', hi: '18 – 29 वर्ष' },
                      { val: '30-44', en: '30 – 44 years', hi: '30 – 44 वर्ष' },
                      { val: '45-59', en: '45 – 59 years', hi: '45 – 59 वर्ष' },
                      { val: '60+', en: '60+ years', hi: '60+ वर्ष' },
                    ].map((opt) => (
                      <button
                        key={opt.val}
                        type="button"
                        onClick={() => setAnswers((a) => ({ ...a, ageGroup: opt.val }))}
                        className={optionCardClass(answers.ageGroup === opt.val)}
                      >
                        {lang === 'hi' ? opt.hi : opt.en}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {step === 1 && (
                <div className="space-y-4">
                  <h3 className="font-display font-bold text-xl text-[#103D32]">
                    {lang === 'hi' ? '2. अनुमानित लंबाई और वजन' : '2. Approximate Height & Weight'}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-ui text-[#52665D] mb-1.5">
                        {lang === 'hi' ? 'लंबाई (cm)' : 'Height (cm)'}
                      </label>
                      <input
                        type="number"
                        value={answers.heightCm}
                        onChange={(e) => setAnswers((a) => ({ ...a, heightCm: e.target.value }))}
                        className="w-full px-4 py-3 rounded-xl border border-[#103D32]/20 text-sm tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-ui text-[#52665D] mb-1.5">
                        {lang === 'hi' ? 'वजन (kg)' : 'Weight (kg)'}
                      </label>
                      <input
                        type="number"
                        value={answers.weightKg}
                        onChange={(e) => setAnswers((a) => ({ ...a, weightKg: e.target.value }))}
                        className="w-full px-4 py-3 rounded-xl border border-[#103D32]/20 text-sm tabular-nums"
                      />
                    </div>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-4">
                  <h3 className="font-display font-bold text-xl text-[#103D32]">
                    {lang === 'hi' ? '3. आपका मुख्य वेलनेस लक्ष्य क्या है?' : '3. What is your primary wellness goal?'}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {[
                      { val: 'Weight Loss', en: 'Healthy Weight Loss', hi: 'स्वस्थ वजन घटाना' },
                      { val: 'Weight Gain', en: 'Healthy Weight Gain', hi: 'स्वस्थ वजन बढ़ाना' },
                      { val: 'Fitness & Stamina', en: 'Fitness, Strength & Stamina', hi: 'फिटनेस और स्टेमिना' },
                      { val: 'Healthy Breakfast & Energy', en: 'Daily Nutrition & Energy', hi: 'दैनिक पोषण और ऊर्जा' },
                    ].map((opt) => (
                      <button
                        key={opt.val}
                        type="button"
                        onClick={() => setAnswers((a) => ({ ...a, goal: opt.val }))}
                        className={optionCardClass(answers.goal === opt.val)}
                      >
                        {lang === 'hi' ? opt.hi : opt.en}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-4">
                  <h3 className="font-display font-bold text-xl text-[#103D32]">
                    {lang === 'hi' ? '4. आपकी दैनिक शारीरिक गतिविधि कैसी है?' : '4. How active is your daily routine?'}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {[
                      { val: 'Low', en: 'Mostly sitting / minimal walking', hi: 'अधिकतर बैठने का काम' },
                      { val: 'Moderate', en: 'Light walking or household chores', hi: 'हल्की सैर या घरेलू कार्य' },
                      { val: 'Active', en: 'Regular exercise or yoga (3–5 days)', hi: 'नियमित योग या व्यायाम' },
                      { val: 'Very Active', en: 'Daily intensive physical work/training', hi: 'दैनिक उच्च शारीरिक गतिविधि' },
                    ].map((opt) => (
                      <button
                        key={opt.val}
                        type="button"
                        onClick={() => setAnswers((a) => ({ ...a, activity: opt.val }))}
                        className={optionCardClass(answers.activity === opt.val)}
                      >
                        {lang === 'hi' ? opt.hi : opt.en}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {step === 4 && (
                <div className="space-y-4">
                  <h3 className="font-display font-bold text-xl text-[#103D32]">
                    {lang === 'hi' ? '5. आपकी सुबह के नाश्ते की आदत क्या है?' : '5. What does your typical morning meal look like?'}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {[
                      { val: 'Skip Breakfast', en: 'Often skip breakfast or have tea only', hi: 'अक्सर नाश्ता छूट जाता है / केवल चाय' },
                      { val: 'Heavy/Fried', en: 'Heavy, fried, or high-carb breakfast', hi: 'तला-भुना या भारी नाश्ता' },
                      { val: 'Irregular', en: 'Irregular timings due to work', hi: 'काम के कारण अनियमित समय' },
                      { val: 'Balanced', en: 'Consistent protein & balanced meals', hi: 'संतुलित और नियमित नाश्ता' },
                    ].map((opt) => (
                      <button
                        key={opt.val}
                        type="button"
                        onClick={() => setAnswers((a) => ({ ...a, eatingHabit: opt.val }))}
                        className={optionCardClass(answers.eatingHabit === opt.val)}
                      >
                        {lang === 'hi' ? opt.hi : opt.en}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {step === 5 && (
                <div className="space-y-4">
                  <h3 className="font-display font-bold text-xl text-[#103D32]">
                    {lang === 'hi' ? '6. आप औसतन कितने घंटे सोते हैं?' : '6. How many hours do you sleep on average?'}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {[
                      { val: '<6h', en: 'Under 6 hours', hi: '6 घंटे से कम' },
                      { val: '6-8h', en: '6 – 8 hours', hi: '6 – 8 घंटे' },
                      { val: '8+h', en: 'Over 8 hours', hi: '8 घंटे से अधिक' },
                    ].map((opt) => (
                      <button
                        key={opt.val}
                        type="button"
                        onClick={() => setAnswers((a) => ({ ...a, sleepHours: opt.val }))}
                        className={optionCardClass(answers.sleepHours === opt.val)}
                      >
                        {lang === 'hi' ? opt.hi : opt.en}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {validationError && (
                <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-2.5">
                  {validationError}
                </p>
              )}

              <div className="flex items-center justify-between pt-4 border-t border-[#103D32]/10">
                <button
                  type="button"
                  onClick={() => setStep((s) => Math.max(0, s - 1))}
                  disabled={step === 0}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#103D32]/20 text-sm font-ui font-medium text-[#172B25] disabled:opacity-40 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>{t.actions.previous}</span>
                </button>

                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-xl bg-[#008C76] hover:bg-[#075B60] text-white btn-type text-sm transition-colors cursor-pointer"
                >
                  <span>
                    {step === totalSteps - 1
                      ? lang === 'hi'
                        ? 'सारांश देखें'
                        : 'View Wellness Summary'
                      : t.actions.next}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              <div className="flex items-start gap-3">
                <span className="w-11 h-11 rounded-xl bg-[#F0F8F3] text-[#008C76] flex items-center justify-center shrink-0">
                  <ClipboardCheck className="w-6 h-6" />
                </span>
                <div>
                  <h3 className="font-display font-bold text-2xl text-[#103D32]">
                    {lang === 'hi' ? 'आपका सामान्य वेलनेस सारांश' : 'Your General Wellness Summary'}
                  </h3>
                  <p className="text-sm text-[#52665D]">
                    {lang === 'hi'
                      ? 'यह सारांश केवल आपके ब्राउज़र में तैयार किया गया है और कहीं संग्रहीत नहीं किया गया है।'
                      : 'Generated locally for lifestyle guidance—not stored on our servers and not a medical diagnosis.'}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-5 rounded-2xl bg-[#F0F8F3]">
                <div>
                  <p className="text-xs text-[#52665D]">
                    {lang === 'hi' ? 'प्राथमिक लक्ष्य' : 'Focus Goal'}
                  </p>
                  <p className="font-display font-bold text-[#103D32]">{answers.goal}</p>
                </div>
                <div>
                  <p className="text-xs text-[#52665D]">
                    {lang === 'hi' ? 'अनुमानित BMI' : 'Estimated BMI'}
                  </p>
                  <p className="font-display font-bold text-[#103D32] tabular-nums">
                    {computedBmi ? `${computedBmi} kg/m²` : '—'}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#52665D]">
                    {lang === 'hi' ? 'सुझाया गया सत्र' : 'Suggested Center Focus'}
                  </p>
                  <p className="font-display font-bold text-[#075B60]">
                    {answers.eatingHabit === 'Skip Breakfast' || answers.eatingHabit === 'Heavy/Fried'
                      ? 'Healthy Breakfast + Coaching'
                      : '80/20 Nutrition & Checkup'}
                  </p>
                </div>
              </div>

              <ul className="space-y-2.5 text-sm text-[#172B25]">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#65B946] mt-0.5 shrink-0" />
                  <span>
                    {lang === 'hi'
                      ? `शिवपुरी ढाला केंद्र पर सुबह (${siteData.settings.morningHours}) या शाम (${siteData.settings.eveningHours}) आकर अपना BMI, फैट% और BP चेकअप करवाएं।`
                      : `Visit Shivpuri Dhala during Morning (${siteData.settings.morningHours}) or Evening (${siteData.settings.eveningHours}) for a baseline BMI, fat %, and BP wellness check.`}
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#65B946] mt-0.5 shrink-0" />
                  <span>
                    {lang === 'hi'
                      ? '80% पौष्टिक आहार और 20% नियमित गतिविधि के साथ दिन की शुरुआत संतुलित नाश्ते और पर्याप्त पानी से करें।'
                      : 'Pair consistent hydration and balanced morning nutrition with moderate daily activity following our 80/20 wellness framework.'}
                  </span>
                </li>
              </ul>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  to={`/book?service=${encodeURIComponent(
                    answers.goal === 'Weight Loss'
                      ? 'Weight Loss'
                      : answers.goal === 'Weight Gain'
                        ? 'Weight Gain'
                        : answers.goal === 'Fitness & Stamina'
                          ? 'Fitness & Stamina Guidance'
                          : answers.goal === 'Healthy Breakfast'
                            ? 'Healthy Breakfast & American Tea'
                            : 'Weight Management',
                  )}`}
                  className="px-5 py-3 rounded-xl bg-[#008C76] hover:bg-[#075B60] text-white btn-type text-sm transition-colors"
                >
                  {t.nav.bookConsultation}
                </Link>
                <a
                  href={summaryWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-3 rounded-xl border border-[#103D32]/20 hover:bg-[#F0F8F3] text-[#103D32] btn-type text-sm transition-colors"
                >
                  {t.actions.enquireWhatsApp}
                </a>
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 px-4 py-3 text-sm font-ui text-[#52665D] hover:text-[#103D32] cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>{t.actions.reset}</span>
                </button>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </section>
  );
}
