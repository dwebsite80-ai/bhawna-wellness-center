import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  Activity,
  Calculator,
  Droplets,
  Flame,
  Info,
  RotateCcw,
  Scale,
  Beef,
  Percent,
} from 'lucide-react';
import { useWellness } from '../context/WellnessContext';

type ToolId =
  | 'bmi'
  | 'bmr'
  | 'calorie'
  | 'ideal-weight'
  | 'protein'
  | 'water'
  | 'body-fat';

interface CalcResult {
  primaryValue: string;
  unit: string;
  categoryLabel: string;
  explanation: string;
  accentTone: 'emerald' | 'amber' | 'teal';
}

export function HealthToolsWidget() {
  const { lang, t } = useWellness();
  const [activeTool, setActiveTool] = useState<ToolId>('bmi');

  // Shared validated adult inputs
  const [unitSystem, setUnitSystem] = useState<'metric' | 'imperial'>('metric');
  const [age, setAge] = useState<string>('30');
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [heightCm, setHeightCm] = useState<string>('170');
  const [heightFt, setHeightFt] = useState<string>('5');
  const [heightIn, setHeightIn] = useState<string>('7');
  const [weightKg, setWeightKg] = useState<string>('68');
  const [weightLbs, setWeightLbs] = useState<string>('150');
  const [activityFactor, setActivityFactor] = useState<string>('1.55');
  const [goalType, setGoalType] = useState<'maintain' | 'mild-loss' | 'mild-gain'>('maintain');
  const [neckCm, setNeckCm] = useState<string>('37');
  const [waistCm, setWaistCm] = useState<string>('84');
  const [hipCm, setHipCm] = useState<string>('95');

  const [error, setError] = useState<string>('');
  const [result, setResult] = useState<CalcResult | null>(null);

  const tools: Array<{
    id: ToolId;
    labelEn: string;
    labelHi: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'bmi', labelEn: 'BMI Calculator', labelHi: 'BMI कैलकुलेटर', icon: Scale },
    { id: 'bmr', labelEn: 'BMR Calculator', labelHi: 'BMR कैलकुलेटर', icon: Flame },
    { id: 'calorie', labelEn: 'Daily Calorie', labelHi: 'दैनिक कैलोरी', icon: Calculator },
    { id: 'ideal-weight', labelEn: 'Healthy Weight Range', labelHi: 'स्वस्थ वजन सीमा', icon: Activity },
    { id: 'protein', labelEn: 'Protein Requirement', labelHi: 'प्रोटीन आवश्यकता', icon: Beef },
    { id: 'water', labelEn: 'Water Intake', labelHi: 'दैनिक पानी मात्रा', icon: Droplets },
    { id: 'body-fat', labelEn: 'Body Fat Estimator', labelHi: 'बॉडी फैट अनुमान', icon: Percent },
  ];

  const getMetricValues = () => {
    const hCm =
      unitSystem === 'metric'
        ? parseFloat(heightCm)
        : (parseFloat(heightFt) * 12 + parseFloat(heightIn || '0')) * 2.54;
    const wKg =
      unitSystem === 'metric' ? parseFloat(weightKg) : parseFloat(weightLbs) * 0.45359237;
    const ageNum = parseInt(age, 10);
    return { hCm, wKg, ageNum };
  };

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const { hCm, wKg, ageNum } = getMetricValues();
    if (!Number.isFinite(hCm) || hCm < 120 || hCm > 240) {
      setError(
        lang === 'hi'
          ? 'कृपया मान्य वयस्क लंबाई (120–240 सेमी) दर्ज करें।'
          : 'Please enter a valid adult height (120–240 cm).',
      );
      return;
    }
    if (!Number.isFinite(wKg) || wKg < 30 || wKg > 250) {
      setError(
        lang === 'hi'
          ? 'कृपया मान्य वयस्क वजन (30–250 किग्रा) दर्ज करें।'
          : 'Please enter a valid adult weight (30–250 kg).',
      );
      return;
    }
    if ((activeTool === 'bmr' || activeTool === 'calorie') && (!Number.isFinite(ageNum) || ageNum < 18 || ageNum > 100)) {
      setError(
        lang === 'hi'
          ? 'ये वयस्क सूत्र 18 वर्ष और उससे अधिक आयु के लिए हैं।'
          : 'Adult formulas apply to ages 18 and above. Please enter an age between 18 and 100.',
      );
      return;
    }

    const hM = hCm / 100;

    if (activeTool === 'bmi') {
      const bmi = wKg / (hM * hM);
      let cat = lang === 'hi' ? 'सामान्य वजन श्रेणी' : 'Normal Weight Range';
      let tone: CalcResult['accentTone'] = 'emerald';
      if (bmi < 18.5) {
        cat = lang === 'hi' ? 'कम वजन श्रेणी' : 'Underweight Range';
        tone = 'amber';
      } else if (bmi >= 25 && bmi < 30) {
        cat = lang === 'hi' ? 'अधिक वजन श्रेणी' : 'Overweight Range';
        tone = 'amber';
      } else if (bmi >= 30) {
        cat = lang === 'hi' ? 'मोटापा श्रेणी' : 'Obese Range';
        tone = 'amber';
      }
      setResult({
        primaryValue: bmi.toFixed(1),
        unit: 'kg/m²',
        categoryLabel: cat,
        explanation:
          lang === 'hi'
            ? 'WHO के सामान्य वयस्क दिशानिर्देश: 18.5 – 24.9 को सामान्य BMI माना जाता है। यह मांसपेशी और फैट के अंतर को अलग नहीं दर्शाता।'
            : 'General WHO adult reference: 18.5–24.9 kg/m² is considered normal. BMI does not distinguish between muscle and fat mass.',
        accentTone: tone,
      });
      return;
    }

    // Mifflin-St Jeor adult BMR
    const bmr =
      gender === 'male'
        ? 10 * wKg + 6.25 * hCm - 5 * ageNum + 5
        : 10 * wKg + 6.25 * hCm - 5 * ageNum - 161;

    if (activeTool === 'bmr') {
      setResult({
        primaryValue: Math.round(bmr).toString(),
        unit: 'kcal/day',
        categoryLabel:
          lang === 'hi'
            ? 'Mifflin-St Jeor वयस्क BMR अनुमान'
            : 'Mifflin-St Jeor Adult BMR Estimate',
        explanation:
          lang === 'hi'
            ? 'यह वह अनुमानित ऊर्जा है जिसकी आवश्यकता आपके शरीर को पूर्ण विश्राम की स्थिति में होती है।'
            : 'Estimated daily energy your body uses at complete rest, computed via the Mifflin-St Jeor equation.',
        accentTone: 'teal',
      });
      return;
    }

    if (activeTool === 'calorie') {
      const tdee = bmr * parseFloat(activityFactor);
      let target = tdee;
      let label = lang === 'hi' ? 'दैनिक संतुलन कैलोरी (Maintenance)' : 'Estimated Maintenance Calories';
      if (goalType === 'mild-loss') {
        target = Math.max(gender === 'female' ? 1200 : 1500, tdee - 350);
        label = lang === 'hi' ? 'सौम्य वजन घटाने का अनुमान' : 'Moderate Weight Loss Estimate';
      } else if (goalType === 'mild-gain') {
        target = tdee + 300;
        label = lang === 'hi' ? 'स्वस्थ वजन बढ़ाने का अनुमान' : 'Steady Weight Gain Estimate';
      }
      setResult({
        primaryValue: Math.round(target).toString(),
        unit: 'kcal/day',
        categoryLabel: label,
        explanation:
          lang === 'hi'
            ? 'यह संतुलित और सुरक्षित दैनिक कैलोरी अनुमान है। हम अत्यधिक कम कैलोरी डाइट की सलाह नहीं देते।'
            : 'A moderate, non-extreme daily energy estimate based on your activity level. Never adopt extreme deficits without physician supervision.',
        accentTone: 'emerald',
      });
      return;
    }

    if (activeTool === 'ideal-weight') {
      const minKg = 18.5 * hM * hM;
      const maxKg = 24.9 * hM * hM;
      setResult({
        primaryValue: `${minKg.toFixed(1)} – ${maxKg.toFixed(1)}`,
        unit: 'kg',
        categoryLabel: lang === 'hi' ? 'WHO सामान्य BMI वजन सीमा' : 'General Healthy Weight Range',
        explanation:
          lang === 'hi'
            ? 'यह सीमा आपकी लंबाई के लिए 18.5 से 24.9 BMI के अनुरूप है। शरीर की संरचना के अनुसार व्यक्तिगत भिन्नता संभव है।'
            : 'Corresponding to a general adult BMI between 18.5 and 24.9 for your height. Individual lean muscle mass can shift ideal targets.',
        accentTone: 'emerald',
      });
      return;
    }

    if (activeTool === 'protein') {
      const factor = parseFloat(activityFactor);
      const minG = wKg * (factor >= 1.55 ? 1.1 : 0.85);
      const maxG = wKg * (factor >= 1.725 ? 1.6 : 1.2);
      setResult({
        primaryValue: `${Math.round(minG)} – ${Math.round(maxG)}`,
        unit: 'g/day',
        categoryLabel: lang === 'hi' ? 'अनुमानित दैनिक प्रोटीन सीमा' : 'Estimated Daily Protein Range',
        explanation:
          lang === 'hi'
            ? 'दैनिक सक्रियता के आधार पर सामान्य वयस्क आवश्यकता। किडनी या किसी स्वास्थ्य स्थिति में डॉक्टर की सलाह लें।'
            : 'General adult range scaled by activity level. Consult a qualified doctor if you have kidney or metabolic health conditions.',
        accentTone: 'teal',
      });
      return;
    }

    if (activeTool === 'water') {
      const baseLiters = wKg * 0.033;
      const activityBonus = parseFloat(activityFactor) >= 1.55 ? 0.5 : 0.25;
      const total = baseLiters + activityBonus;
      setResult({
        primaryValue: total.toFixed(1),
        unit: 'Liters/day',
        categoryLabel: lang === 'hi' ? 'दैनिक हाइड्रेशन मार्गदर्शन' : 'Estimated Daily Fluid Target',
        explanation:
          lang === 'hi'
            ? 'गर्मी के मौसम या अधिक पसीने में आवश्यकता थोड़ी बढ़ सकती है। पूरे दिन थोड़ा-थोड़ा पानी पिएं।'
            : 'General hydration estimate (~33 ml per kg plus activity). Needs may rise in warm Bihar summers or heavy exertion.',
        accentTone: 'teal',
      });
      return;
    }

    // US Navy Body Fat Estimator
    const neck = parseFloat(neckCm);
    const waist = parseFloat(waistCm);
    const hip = parseFloat(hipCm);
    if (!Number.isFinite(neck) || !Number.isFinite(waist) || waist <= neck) {
      setError(
        lang === 'hi'
          ? 'कृपया कमर और गर्दन का सही माप (सेमी में) दर्ज करें।'
          : 'Please enter valid neck and waist measurements (waist must exceed neck).',
      );
      return;
    }
    let bodyFat = 0;
    if (gender === 'male') {
      bodyFat =
        495 /
          (1.0324 - 0.19077 * Math.log10(waist - neck) + 0.15456 * Math.log10(hCm)) -
        450;
    } else {
      if (!Number.isFinite(hip) || waist + hip <= neck) {
        setError(
          lang === 'hi'
            ? 'कृपया हिप (कूल्हे) का मान्य माप दर्ज करें।'
            : 'Please enter a valid hip measurement in cm.',
        );
        return;
      }
      bodyFat =
        495 /
          (1.29579 - 0.35004 * Math.log10(waist + hip - neck) + 0.221 * Math.log10(hCm)) -
        450;
    }
    const clampedBf = Math.max(4, Math.min(60, bodyFat));
    setResult({
      primaryValue: clampedBf.toFixed(1),
      unit: '%',
      categoryLabel: lang === 'hi' ? 'अनुमानित बॉडी फैट प्रतिशत' : 'Estimated Body Fat % (Tape Method)',
      explanation:
        lang === 'hi'
          ? 'यह माप-आधारित अनुमान है। केंद्र पर बॉडी कंपोजीशन स्कैन से अधिक सटीक तुलना मिल सकती है।'
          : 'Circumference-based estimate (U.S. Navy formula). Visit our center for a structured body composition wellness check.',
      accentTone: 'teal',
    });
  };

  const handleReset = () => {
    setError('');
    setResult(null);
    setAge('30');
    setHeightCm('170');
    setWeightKg('68');
  };

  return (
    <section className="py-16 lg:py-20 bg-white border-b border-[#103D32]/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="max-w-2xl mb-8">
          <p className="text-sm font-ui font-medium text-[#008C76] mb-1.5">
            {lang === 'hi' ? '7 इंटरैक्टिव वेलनेस कैलकुलेटर' : '7 Interactive Wellness Calculators'}
          </p>
          <h2 className="font-display font-bold text-3xl sm:text-4xl text-[#103D32] tracking-tight mb-2.5">
            {t.sections.toolsHeading}
          </h2>
          <p className="text-sm sm:text-base text-[#52665D]">{t.sections.toolsSub}</p>
        </div>

        {/* Tool Selector Strip */}
        <div className="flex flex-wrap gap-2 mb-8">
          {tools.map((tool) => {
            const Icon = tool.icon;
            const active = activeTool === tool.id;
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => {
                  setActiveTool(tool.id);
                  setError('');
                  setResult(null);
                }}
                className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl font-ui text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#075B60] text-white shadow-sm'
                    : 'bg-[#F0F8F3] text-[#172B25] hover:bg-[#65B946]/20'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{lang === 'hi' ? tool.labelHi : tool.labelEn}</span>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Form Column */}
          <form
            onSubmit={handleCalculate}
            className="lg:col-span-7 bg-[#F9FCFA] rounded-2xl border border-[#103D32]/10 p-6 sm:p-8 space-y-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#103D32]/10">
              <h3 className="font-display font-bold text-xl text-[#103D32]">
                {lang === 'hi'
                  ? tools.find((x) => x.id === activeTool)?.labelHi
                  : tools.find((x) => x.id === activeTool)?.labelEn}
              </h3>

              <div className="flex items-center gap-1 p-1 bg-white rounded-lg border border-[#103D32]/15">
                <button
                  type="button"
                  onClick={() => setUnitSystem('metric')}
                  className={`px-3 py-1 rounded-md text-xs font-ui font-medium cursor-pointer ${
                    unitSystem === 'metric'
                      ? 'bg-[#103D32] text-white'
                      : 'text-[#52665D] hover:text-[#103D32]'
                  }`}
                >
                  cm / kg
                </button>
                <button
                  type="button"
                  onClick={() => setUnitSystem('imperial')}
                  className={`px-3 py-1 rounded-md text-xs font-ui font-medium cursor-pointer ${
                    unitSystem === 'imperial'
                      ? 'bg-[#103D32] text-white'
                      : 'text-[#52665D] hover:text-[#103D32]'
                  }`}
                >
                  ft-in / lbs
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Gender */}
              {(activeTool === 'bmr' ||
                activeTool === 'calorie' ||
                activeTool === 'body-fat') && (
                <div>
                  <label className="block text-xs font-ui font-medium text-[#52665D] mb-1.5">
                    {lang === 'hi' ? 'लिंग (वयस्क)' : 'Gender (Adult)'}
                  </label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value as 'male' | 'female')}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#103D32]/20 text-sm text-[#172B25] focus:outline-2 focus:outline-[#008C76]"
                  >
                    <option value="male">{lang === 'hi' ? 'पुरुष (Male)' : 'Male'}</option>
                    <option value="female">{lang === 'hi' ? 'महिला (Female)' : 'Female'}</option>
                  </select>
                </div>
              )}

              {/* Age */}
              {(activeTool === 'bmr' || activeTool === 'calorie') && (
                <div>
                  <label className="block text-xs font-ui font-medium text-[#52665D] mb-1.5">
                    {lang === 'hi' ? 'आयु (18+ वर्ष)' : 'Age (18+ years)'}
                  </label>
                  <input
                    type="number"
                    min={18}
                    max={100}
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#103D32]/20 text-sm tabular-nums focus:outline-2 focus:outline-[#008C76]"
                  />
                </div>
              )}

              {/* Height */}
              {unitSystem === 'metric' ? (
                <div>
                  <label className="block text-xs font-ui font-medium text-[#52665D] mb-1.5">
                    {lang === 'hi' ? 'लंबाई (सेमी / cm)' : 'Height (cm)'}
                  </label>
                  <input
                    type="number"
                    min={120}
                    max={240}
                    step="0.5"
                    value={heightCm}
                    onChange={(e) => setHeightCm(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#103D32]/20 text-sm tabular-nums focus:outline-2 focus:outline-[#008C76]"
                  />
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-ui font-medium text-[#52665D] mb-1.5">
                      {lang === 'hi' ? 'फ़ीट (ft)' : 'Feet (ft)'}
                    </label>
                    <input
                      type="number"
                      min={4}
                      max={7}
                      value={heightFt}
                      onChange={(e) => setHeightFt(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#103D32]/20 text-sm tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-ui font-medium text-[#52665D] mb-1.5">
                      {lang === 'hi' ? 'इंच (in)' : 'Inches (in)'}
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={11}
                      value={heightIn}
                      onChange={(e) => setHeightIn(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#103D32]/20 text-sm tabular-nums"
                    />
                  </div>
                </div>
              )}

              {/* Weight */}
              {unitSystem === 'metric' ? (
                <div>
                  <label className="block text-xs font-ui font-medium text-[#52665D] mb-1.5">
                    {lang === 'hi' ? 'वजन (किग्रा / kg)' : 'Weight (kg)'}
                  </label>
                  <input
                    type="number"
                    min={30}
                    max={250}
                    step="0.1"
                    value={weightKg}
                    onChange={(e) => setWeightKg(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#103D32]/20 text-sm tabular-nums focus:outline-2 focus:outline-[#008C76]"
                  />
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-ui font-medium text-[#52665D] mb-1.5">
                    {lang === 'hi' ? 'वजन (पाउंड / lbs)' : 'Weight (lbs)'}
                  </label>
                  <input
                    type="number"
                    min={66}
                    max={550}
                    value={weightLbs}
                    onChange={(e) => setWeightLbs(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#103D32]/20 text-sm tabular-nums"
                  />
                </div>
              )}

              {/* Activity Level */}
              {(activeTool === 'calorie' ||
                activeTool === 'protein' ||
                activeTool === 'water') && (
                <div>
                  <label className="block text-xs font-ui font-medium text-[#52665D] mb-1.5">
                    {lang === 'hi' ? 'दैनिक गतिविधि स्तर' : 'Activity Level'}
                  </label>
                  <select
                    value={activityFactor}
                    onChange={(e) => setActivityFactor(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#103D32]/20 text-sm text-[#172B25]"
                  >
                    <option value="1.2">
                      {lang === 'hi' ? 'कम सक्रिय (डेस्क कार्य)' : 'Sedentary (Desk routine)'}
                    </option>
                    <option value="1.375">
                      {lang === 'hi' ? 'हल्का सक्रिय (1–3 दिन)' : 'Lightly active (1–3 days/wk)'}
                    </option>
                    <option value="1.55">
                      {lang === 'hi' ? 'मध्यम सक्रिय (3–5 दिन)' : 'Moderately active (3–5 days/wk)'}
                    </option>
                    <option value="1.725">
                      {lang === 'hi' ? 'अधिक सक्रिय (6–7 दिन)' : 'Very active (6–7 days/wk)'}
                    </option>
                  </select>
                </div>
              )}

              {/* Calorie Goal */}
              {activeTool === 'calorie' && (
                <div>
                  <label className="block text-xs font-ui font-medium text-[#52665D] mb-1.5">
                    {lang === 'hi' ? 'वेलनेस लक्ष्य' : 'Goal'}
                  </label>
                  <select
                    value={goalType}
                    onChange={(e) =>
                      setGoalType(e.target.value as 'maintain' | 'mild-loss' | 'mild-gain')
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#103D32]/20 text-sm text-[#172B25]"
                  >
                    <option value="maintain">
                      {lang === 'hi' ? 'वर्तमान वजन बनाए रखें' : 'Maintain Weight'}
                    </option>
                    <option value="mild-loss">
                      {lang === 'hi' ? 'सौम्य वजन कमी' : 'Moderate Weight Loss'}
                    </option>
                    <option value="mild-gain">
                      {lang === 'hi' ? 'स्वस्थ वजन वृद्धि' : 'Steady Weight Gain'}
                    </option>
                  </select>
                </div>
              )}

              {/* Body Fat Tape Inputs */}
              {activeTool === 'body-fat' && (
                <>
                  <div>
                    <label className="block text-xs font-ui font-medium text-[#52665D] mb-1.5">
                      {lang === 'hi' ? 'गर्दन का माप (cm)' : 'Neck Circumference (cm)'}
                    </label>
                    <input
                      type="number"
                      min={20}
                      max={70}
                      step="0.5"
                      value={neckCm}
                      onChange={(e) => setNeckCm(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#103D32]/20 text-sm tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-ui font-medium text-[#52665D] mb-1.5">
                      {lang === 'hi' ? 'कमर का माप (cm)' : 'Waist Circumference (cm)'}
                    </label>
                    <input
                      type="number"
                      min={45}
                      max={180}
                      step="0.5"
                      value={waistCm}
                      onChange={(e) => setWaistCm(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#103D32]/20 text-sm tabular-nums"
                    />
                  </div>
                  {gender === 'female' && (
                    <div>
                      <label className="block text-xs font-ui font-medium text-[#52665D] mb-1.5">
                        {lang === 'hi' ? 'कूल्हे का माप (cm)' : 'Hip Circumference (cm)'}
                      </label>
                      <input
                        type="number"
                        min={55}
                        max={190}
                        step="0.5"
                        value={hipCm}
                        onChange={(e) => setHipCm(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#103D32]/20 text-sm tabular-nums"
                      />
                    </div>
                  )}
                </>
              )}
            </div>

            {error && (
              <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-2.5">
                {error}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="submit"
                className="px-6 py-3 rounded-xl bg-[#008C76] hover:bg-[#075B60] text-white btn-type text-sm transition-colors cursor-pointer"
              >
                {t.actions.calculate}
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 px-4 py-3 rounded-xl border border-[#103D32]/20 text-sm font-ui font-medium text-[#172B25] hover:bg-white cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>{t.actions.reset}</span>
              </button>
            </div>
          </form>

          {/* Animated Result & Disclaimer Column */}
          <div className="lg:col-span-5 space-y-4">
            <motion.div
              key={result ? `${activeTool}-${result.primaryValue}` : `empty-${activeTool}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="rounded-2xl bg-[#103D32] text-white p-6 sm:p-8 space-y-4"
            >
              {result ? (
                <>
                  <p className="text-xs font-ui text-[#B4DB65]">{result.categoryLabel}</p>
                  <div className="flex items-baseline gap-2">
                    <span className="font-display font-extrabold text-4xl sm:text-5xl tabular-nums">
                      {result.primaryValue}
                    </span>
                    <span className="text-base text-white/80 font-ui">{result.unit}</span>
                  </div>
                  <p className="text-sm leading-relaxed text-white/85">{result.explanation}</p>
                  <div className="pt-3 border-t border-white/15">
                    <Link
                      to="/book?service=Health%20Checkup%20(BMI%2C%20Fat%25%2C%20BP)"
                      className="inline-flex items-center justify-center w-full py-3 rounded-xl bg-[#65B946] hover:bg-[#57a53b] text-[#103D32] btn-type text-sm transition-colors"
                    >
                      {t.nav.bookConsultation}
                    </Link>
                  </div>
                </>
              ) : (
                <div className="space-y-3 py-4">
                  <p className="text-xs font-ui text-[#B4DB65]">
                    {lang === 'hi' ? 'परिणाम पैनल' : 'Estimate Result Panel'}
                  </p>
                  <p className="font-display font-bold text-xl">
                    {lang === 'hi'
                      ? 'अपने मापदंड दर्ज करें और गणना करें'
                      : 'Enter your details and click Calculate'}
                  </p>
                  <p className="text-sm text-white/75">
                    {lang === 'hi'
                      ? 'सभी गणनाएं केवल आपके ब्राउज़र में चलती हैं और सेव नहीं होतीं।'
                      : 'All calculations run locally in your browser. No personal inputs are stored.'}
                  </p>
                </div>
              )}
            </motion.div>

            {/* Mandatory Health Disclaimer */}
            <div className="p-4 rounded-xl bg-[#F0F8F3] border border-[#103D32]/10 flex items-start gap-3 text-xs leading-relaxed text-[#52665D]">
              <Info className="w-4 h-4 text-[#075B60] shrink-0 mt-0.5" />
              <p>
                {lang === 'hi'
                  ? 'अस्वीकरण: ये टूल्स केवल वयस्कों (18+ वर्ष) के लिए सामान्य शैक्षिक अनुमान प्रदान करते हैं। गर्भवती महिलाओं, बच्चों या किसी चिकित्सीय स्थिति के लिए लागू नहीं हैं। चिकित्सा सलाह के लिए डॉक्टर से संपर्क करें।'
                  : 'Health Disclaimer: These calculators provide general educational estimates for adults (18+) only—not medical diagnoses. Do not apply adult formulas to children or during pregnancy. Consult a qualified doctor for medical advice.'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
