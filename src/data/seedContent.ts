import type { SiteData } from '../types/wellness';

export const UPLOADED_ASSETS = {
  logo: '/assets/aistudio/Symmetrical_Leaf_Wellness_Emblem_819f7e1b.png',
  heroCommunity: '/assets/aistudio/265_c54d3a65.jpeg',
  coachSpeaking: '/assets/aistudio/WhatsApp_Image_2026-11-26_at_07.41.46012566_1e543864.jpeg',
  beverageStation: '/assets/aistudio/WhatsApp_Image_2026-11-26_at_07.41.46012_bf084c15.jpeg',
  teaPosterDesk: '/assets/aistudio/WhatsApp_Image_2026-11-26_at_07.48.1112_8609d1ff.jpeg',
  femaleCoachPortrait: '/assets/aistudio/WhatsApp_Image_2026-11-26_at_07.48.020_5ddb7064.jpeg',
  femaleCoachWriting: '/assets/aistudio/WhatsApp_Image_2026-11-26_at_07.48.025996_31d549cf.jpeg',
  maleCoachPortrait: '/assets/aistudio/WhatsApp_Image_2026-11-26_at_07.41.450_521f4021.jpeg',
  maleCoachWriting: '/assets/aistudio/WhatsApp_Image_2026-11-26_at_07.41.45_c387a6f6.jpeg',
  deskRuleChart: '/assets/aistudio/WhatsApp_Image_2026-11-26_at_07.52.12125_d956b793.jpeg',
} as const;

export const INITIAL_SITE_DATA: SiteData = {
  settings: {
    businessName: 'BHAWNA WELLNESS CENTER',
    hindiName: 'भावना वेलनेस सेंटर',
    logoUrl: UPLOADED_ASSETS.logo,
    taglineEn: 'Good Nutrition Changes Lives',
    taglineHi: 'अच्छा पोषण जीवन बदल देता है',
    secondaryTaglineEn: 'Your Health, Our Priority',
    secondaryTaglineHi: 'आपका स्वास्थ्य, हमारी प्राथमिकता',
    address: 'Shivpuri Dhala, Saharsa, Bihar – 852201, India',
    addressHi: 'शिवपुरी ढाला, सहरसा, बिहार – 852201, भारत',
    primaryPhone: '+91 8084630340',
    secondaryPhone: '+91 9955177407',
    whatsappNumber: '918084630340',
    morningHours: '6:30 AM – 9:00 AM',
    eveningHours: '4:00 PM – 7:00 PM',
    allAgeNoteEn: 'All Age Groups – Men, Women & Kids',
    allAgeNoteHi: 'सभी आयु वर्ग – पुरुष, महिलाएं एवं बच्चे',
    googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Shivpuri+Dhala+Saharsa+Bihar+852201',
    googleBusinessProfileUrl: '',
    instagramUrl: '',
    facebookUrl: '',
    youtubeUrl: '',
    heroHeadlineEn: 'Your Journey to a Healthier, Happier You Begins Here.',
    heroHeadlineHi: 'एक स्वस्थ और खुशहाल जीवन की आपकी यात्रा यहीं से शुरू होती है।',
    heroSubtextEn:
      'Discover personalized wellness guidance, healthy nutrition, fitness support, and weight management at Bhawna Wellness Center, Saharsa.',
    heroSubtextHi:
      'भावना वेलनेस सेंटर, सहरसा में व्यक्तिगत वेलनेस मार्गदर्शन, संतुलित पोषण, फिटनेस सपोर्ट और वजन प्रबंधन का अनुभव करें।',
    heroImage: UPLOADED_ASSETS.heroCommunity,
    aboutImage: UPLOADED_ASSETS.coachSpeaking,
    breakfastImage: UPLOADED_ASSETS.beverageStation,
    teaImage: UPLOADED_ASSETS.teaPosterDesk,
    independentAssociateNoticeEn:
      'Independent Wellness Coaches & Authorized Nutrition Club Support in Saharsa.',
    independentAssociateNoticeHi:
      'सहरसा में स्वतंत्र वेलनेस कोच एवं अधिकृत न्यूट्रिशन क्लब सपोर्ट।',
  },
  services: [
    {
      id: 'srv-weight-loss',
      slug: 'weight-loss',
      titleEn: 'Weight Loss Support',
      titleHi: 'वजन घटाने में सहायता (Weight Loss)',
      shortDescEn:
        'Balanced calorie awareness, portion guidance, and healthy breakfast routines tailored for gradual, sustainable fat loss.',
      shortDescHi:
        'संतुलित कैलोरी, सही पोषण और नियमित हेल्दी ब्रेकफास्ट के साथ सुरक्षित तरीके से वजन घटाने में मार्गदर्शन।',
      fullDescEn:
        'Our Weight Loss Support program focuses on practical everyday nutrition rather than crash dieting. Coaches review your current eating patterns, daily hydration, and activity level during morning or evening club sessions at Shivpuri Dhala, helping you follow the 80% Nutrition + 20% Exercise philosophy steadily.',
      fullDescHi:
        'हमारा वजन घटाने का मार्गदर्शन बिना भूखे रहे संतुलित भोजन और नियमित दिनचर्या पर आधारित है। शिवपुरी ढाला स्थित सेंटर पर कोच आपकी खाने-पीने की आदतों, पानी की मात्रा और शारीरिक गतिविधि को समझकर आसान योजना बनाने में मदद करते हैं।',
      objectivesEn: [
        'Daily portion-balanced nutrition education',
        'High-protein, nutrient-dense morning breakfast routine',
        'Regular BMI and wellness progress check-ins',
        'Consistent coach encouragement in morning & evening sessions',
      ],
      objectivesHi: [
        'संतुलित भोजन और सही मात्रा की रोज़ाना समझ',
        'पोषक तत्वों से भरपूर सुबह का हेल्दी ब्रेकफास्ट',
        'नियमित BMI और बॉडी वेलनेस चेक-इन',
        'सुबह और शाम के सत्र में कोच का निरंतर सहयोग',
      ],
      suitableForEn: 'Adults looking for healthy, lifestyle-based weight reduction without extreme diets.',
      suitableForHi: 'वे वयस्क जो बिना किसी अत्यधिक डाइट के स्वस्थ जीवनशैली से वजन कम करना चाहते हैं।',
      faqs: [
        {
          qEn: 'Do you prescribe weight-loss medicines?',
          qHi: 'क्या आप वजन घटाने की दवाइयां देते हैं?',
          aEn: 'No. We provide everyday nutrition education, portion guidance, balanced shakes/tea, and fitness habits—not medical prescriptions.',
          aHi: 'नहीं। हम दवाइयां नहीं देते, बल्कि सही पोषण, संतुलित नाश्ता, पेय और सक्रिय जीवनशैली का मार्गदर्शन देते हैं।',
        },
        {
          qEn: 'How often can I meet my coach?',
          qHi: 'मैं कोच से कितनी बार मिल सकता/सकती हूँ?',
          aEn: 'You can attend morning (6:30 AM – 9:00 AM) or evening (4:00 PM – 7:00 PM) sessions at our Saharsa center.',
          aHi: 'आप हमारे सहरसा सेंटर पर सुबह (6:30 AM – 9:00 AM) या शाम (4:00 PM – 7:00 PM) के सत्र में आ सकते हैं।',
        },
      ],
      image: UPLOADED_ASSETS.coachSpeaking,
      iconName: 'Scale',
      published: true,
      featured: true,
    },
    {
      id: 'srv-weight-gain',
      slug: 'weight-gain',
      titleEn: 'Weight Gain Support',
      titleHi: 'वजन बढ़ाने में सहायता (Weight Gain)',
      shortDescEn:
        'Nutrient-rich diet planning and protein-focused meal timing to help underweight individuals build healthy strength.',
      shortDescHi:
        'कम वजन वाले लोगों के लिए सही डाइट प्लान, प्रोटीन सपोर्ट और पोषक भोजन समय के साथ स्वस्थ वजन वृद्धि।',
      fullDescEn:
        'Healthy weight gain requires nourishing calories, proper protein intake, good digestion habits, and strength-oriented movement rather than sugary or oily junk foods. We guide students, working adults, and families in Saharsa with practical everyday nutrition routines.',
      fullDescHi:
        'स्वस्थ तरीके से वजन बढ़ाने के लिए तले-भुने खाने के बजाय पौष्टिक कैलोरी, पर्याप्त प्रोटीन, बेहतर पाचन और हल्के व्यायाम की आवश्यकता होती है। हमारे कोच आपकी दिनचर्या के अनुसार सही मार्गदर्शन देते हैं।',
      objectivesEn: [
        'Balanced nutrient surplus with protein support',
        'Digestive hydration and regular meal timing habits',
        'Strength & stamina routine encouragement',
      ],
      objectivesHi: [
        'प्रोटीन सपोर्ट के साथ पौष्टिक भोजन की योजना',
        'नियमित भोजन समय और पानी पीने की सही आदत',
        'ताकत और स्टैमिना बढ़ाने के लिए सरल फिटनेस गाइडेंस',
      ],
      suitableForEn: 'Underweight teens, students, and adults aiming to improve healthy body mass and energy.',
      suitableForHi: 'वे विद्यार्थी और वयस्क जो स्वस्थ रूप से वजन, ऊर्जा और शारीरिक ताकत बढ़ाना चाहते हैं।',
      faqs: [
        {
          qEn: 'Is this suitable for young adults with fast metabolism?',
          qHi: 'क्या यह तेज़ मेटाबॉलिज़्म वाले युवाओं के लिए उपयुक्त है?',
          aEn: 'Yes, coaches help structure consistent post-meal nutrition shakes and balanced home meals.',
          aHi: 'हाँ, कोच नियमित घर के भोजन के साथ पोषक शेक और समयबद्ध डाइट प्लान बनाने में मदद करते हैं।',
        },
      ],
      image: UPLOADED_ASSETS.deskRuleChart,
      iconName: 'TrendingUp',
      published: true,
      featured: true,
    },
    {
      id: 'srv-weight-management',
      slug: 'weight-management',
      titleEn: 'Weight Management',
      titleHi: 'वजन प्रबंधन (Weight Management)',
      shortDescEn:
        'Long-term lifestyle coaching to maintain an ideal weight range with steady energy and everyday nutrition balance.',
      shortDescHi:
        'संतुलित ऊर्जा और सही पोषण आदतों के साथ अपने आदर्श वजन को लंबे समय तक बनाए रखने का मार्गदर्शन।',
      fullDescEn:
        'Maintaining your healthy weight after reaching a milestone is just as important as getting there. Our Weight Management program combines morning healthy breakfast habits, community accountability, and periodic wellness tracking.',
      fullDescHi:
        'सही वजन प्राप्त करने के बाद उसे बनाए रखना सबसे महत्वपूर्ण है। वजन प्रबंधन सेवा में सुबह का संतुलित नाश्ता, सामुदायिक सहयोग और नियमित प्रगति जांच शामिल है।',
      objectivesEn: [
        'Sustain balanced weight without yo-yo dieting',
        '80% Nutrition + 20% Exercise everyday discipline',
        'Supportive community sessions in Saharsa',
      ],
      objectivesHi: [
        'बिना उतार-चढ़ाव के संतुलित वजन बनाए रखना',
        '80% पोषण + 20% व्यायाम की नियमित आदत',
        'सहरसा समुदाय में प्रेरणादायक वातावरण',
      ],
      suitableForEn: 'Men and women seeking steady weight balance, stamina, and consistent nutrition habits.',
      suitableForHi: 'वे सभी पुरुष और महिलाएं जो अपने वजन और दैनिक ऊर्जा को स्थिर बनाए रखना चाहते हैं।',
      faqs: [
        {
          qEn: 'Can I join just to keep my current weight healthy?',
          qHi: 'क्या मैं अपने वर्तमान वजन को स्वस्थ रखने के लिए जुड़ सकता/सकती हूँ?',
          aEn: 'Yes, many members visit primarily for balanced morning nutrition and sustained energy.',
          aHi: 'जी हाँ, कई सदस्य केवल सुबह के संतुलित पोषण और नियमित दिनचर्या के लिए आते हैं।',
        },
      ],
      image: UPLOADED_ASSETS.heroCommunity,
      iconName: 'Activity',
      published: true,
      featured: true,
    },
    {
      id: 'srv-fitness-guidance',
      slug: 'fitness-guidance',
      titleEn: 'Fitness & Body Building Support',
      titleHi: 'फिटनेस एवं बॉडी बिल्डिंग गाइडेंस',
      shortDescEn:
        'Practical yoga, stretching, stamina routines, and protein-aware nutrition guidance for active everyday fitness.',
      shortDescHi:
        'सक्रिय जीवनशैली और स्टैमिना के लिए योग, सरल एक्सरसाइज और प्रोटीन आधारित पोषण मार्गदर्शन।',
      fullDescEn:
        'Inspired by the 80% Nutritious Meal + 20% Exercise framework displayed at our consultation desk, our Fitness Guidance covers beginner-friendly movement habits, post-activity protein recovery education, and consistent stamina tracking.',
      fullDescHi:
        'हमारे परामर्श डेस्क के 80% पौष्टिक आहार + 20% व्यायाम सिद्धांत के अनुसार, यह सेवा नियमित योग, हल्के व्यायाम, स्टैमिना सुधार और प्रोटीन रिकवरी की सही जानकारी प्रदान करती है।',
      objectivesEn: [
        'Beginner-safe exercise & stretching consistency',
        'Protein awareness for muscle tone and recovery',
        'Hydration and energy routines for busy schedules',
      ],
      objectivesHi: [
        'शुरुआती लोगों के लिए सुरक्षित व्यायाम व स्ट्रेचिंग',
        'मांसपेशियों और फिटनेस के लिए प्रोटीन जागरूकता',
        'व्यस्त दिनचर्या में ऊर्जा और हाइड्रेशन संतुलन',
      ],
      suitableForEn: 'Beginners, youth, and active individuals improving stamina and lean strength.',
      suitableForHi: 'शुरुआती लोग, युवा और सक्रिय सदस्य जो स्टैमिना और फिटनेस बढ़ाना चाहते हैं।',
      faqs: [
        {
          qEn: 'Do I need prior gym experience?',
          qHi: 'क्या इसके लिए पहले से जिम अनुभव होना जरूरी है?',
          aEn: 'Not at all. Movements are tailored to your comfort level and age.',
          aHi: 'बिल्कुल नहीं। सभी गतिविधियां आपकी उम्र और सुविधा के अनुसार बताई जाती हैं।',
        },
      ],
      image: UPLOADED_ASSETS.maleCoachWriting,
      iconName: 'Dumbbell',
      published: true,
      featured: true,
    },
    {
      id: 'srv-wellness-checkup',
      slug: 'full-body-checkup',
      titleEn: 'Full Body Wellness Checkup',
      titleHi: 'फुल बॉडी वेलनेस चेकअप (BMI, फैट%, BP)',
      shortDescEn:
        'Center-level baseline awareness check including BMI, body fat percentage, weight, and blood pressure awareness.',
      shortDescHi:
        'सेंटर पर BMI, बॉडी फैट प्रतिशत, वजन और ब्लड प्रेशर की सामान्य वेलनेस जांच व जागरूकता।',
      fullDescEn:
        'Before starting any nutrition or fitness routine, understanding your current baseline helps set realistic personal goals. During your visit to Bhawna Wellness Center, our team offers a friendly BMI, body fat percentage, and general BP wellness checkup awareness session (non-diagnostic; not a substitute for clinical pathology or physician advice).',
      fullDescHi:
        'किसी भी वेलनेस योजना को शुरू करने से पहले अपने शरीर की वर्तमान स्थिति समझना लाभदायक होता है। भावना वेलनेस सेंटर पर BMI, बॉडी फैट % और सामान्य बीपी वेलनेस जांच द्वारा आपकी जागरूकता बढ़ाई जाती है (यह चिकित्सीय निदान का विकल्प नहीं है)।',
      objectivesEn: [
        'Clear baseline BMI and body composition overview',
        'Blood pressure awareness check',
        'One-on-one review with a wellness coach',
      ],
      objectivesHi: [
        'BMI और शारीरिक संरचना की स्पष्ट शुरुआती जानकारी',
        'ब्लड प्रेशर जागरूकता जांच',
        'वेलनेस कोच के साथ व्यक्तिगत चर्चा',
      ],
      suitableForEn: 'Men, women, and senior family members wanting a baseline wellness overview.',
      suitableForHi: 'पुरुष, महिलाएं और वरिष्ठ सदस्य जो अपनी सामान्य वेलनेस स्थिति समझना चाहते हैं।',
      faqs: [
        {
          qEn: 'Is this a medical hospital diagnostic test?',
          qHi: 'क्या यह अस्पताल की पैथोलॉजी जांच है?',
          aEn: 'No, it is a non-medical wellness awareness screening for general fitness tracking. Always consult a doctor for medical diagnosis.',
          aHi: 'नहीं, यह सामान्य वेलनेस और फिटनेस जागरूकता जांच है। चिकित्सीय सलाह के लिए हमेशा डॉक्टर से परामर्श लें।',
        },
      ],
      image: UPLOADED_ASSETS.femaleCoachPortrait,
      iconName: 'HeartPulse',
      published: true,
      featured: true,
    },
    {
      id: 'srv-breakfast-tea',
      slug: 'healthy-breakfast-american-tea',
      titleEn: 'Healthy Breakfast & American Tea',
      titleHi: 'हेल्दी ब्रेकफास्ट और अमेरिकन टी',
      shortDescEn:
        'Hygienically prepared morning nutrition shakes and warm energizing American Tea served at our Shivpuri Dhala center.',
      shortDescHi:
        'शिवपुरी ढाला सेंटर पर स्वच्छ वातावरण में तैयार पोषक ब्रेकफास्ट शेक और ताज़गी भरी अमेरिकन टी।',
      fullDescEn:
        'Many busy mornings begin with skipped meals or heavy fried snacks. At Bhawna Wellness Center, members enjoy portion-controlled Healthy Breakfast shakes and warm American Tea prepared hygienically during morning (6:30 AM – 9:00 AM) and evening (4:00 PM – 7:00 PM) sessions.',
      fullDescHi:
        'भागदौड़ भरी सुबह में अक्सर नाश्ता छूट जाता है या तला-भुना खा लिया जाता है। हमारे सेंटर पर सुबह और शाम स्वच्छ तरीके से तैयार हेल्दी ब्रेकफास्ट शेक और गर्म अमेरिकन टी उपलब्ध है।',
      objectivesEn: [
        'Light, nutrient-dense morning breakfast habit',
        'Refreshing herbal American Tea option',
        'Hygienic preparation at our Shivpuri Dhala club',
      ],
      objectivesHi: [
        'सुबह के हल्के और पोषक नाश्ते की अच्छी आदत',
        'ताज़गी भरा अमेरिकन टी विकल्प',
        'शिवपुरी ढाला क्लब में स्वच्छ तैयारी',
      ],
      suitableForEn: 'Anyone seeking a wholesome morning routine or a 3-Day ₹899 Wellness Trial experience.',
      suitableForHi: 'वे सभी जो सुबह का पौष्टिक नाश्ता या ₹899 वेलनेस ट्रायल पैक आज़माना चाहते हैं।',
      faqs: [
        {
          qEn: 'What are the timings for Healthy Breakfast and American Tea?',
          qHi: 'हेल्दी ब्रेकफास्ट और अमेरिकन टी का समय क्या है?',
          aEn: 'Morning: 6:30 AM – 9:00 AM and Evening: 4:00 PM – 7:00 PM daily.',
          aHi: 'सुबह 6:30 AM – 9:00 AM और शाम 4:00 PM – 7:00 PM तक।',
        },
      ],
      image: UPLOADED_ASSETS.teaPosterDesk,
      iconName: 'Coffee',
      published: true,
      featured: true,
    },
    {
      id: 'srv-nutrition-guidance',
      slug: 'nutrition-guidance',
      titleEn: 'Personalized Nutrition Guidance',
      titleHi: 'व्यक्तिगत न्यूट्रिशन और लाइफस्टाइल मार्गदर्शन',
      shortDescEn:
        'One-on-one dietary habit reviews supporting digestion, immunity awareness, skin & hair nourishment, and daily vitality.',
      shortDescHi:
        'पाचन, इम्युनिटी, त्वचा-बाल और दैनिक ऊर्जा को ध्यान में रखकर व्यक्तिगत भोजन व जलपान मार्गदर्शन।',
      fullDescEn:
        'Our coaches sit down with you to review meal timing, water intake, protein adequacy, and vegetable/fiber habits suited to local Bihar home cooking—empowering your whole household with simple nutrition literacy.',
      fullDescHi:
        'हमारे कोच आपके साथ बैठकर भोजन के समय, पानी पीने की मात्रा, प्रोटीन और फाइबर की आदतों पर चर्चा करते हैं ताकि स्थानीय घरेलू भोजन के साथ भी संतुलित पोषण मिल सके।',
      objectivesEn: [
        'Practical Indian home-meal guidance',
        'Hydration and sleep habit awareness',
        'Ongoing progress review logs',
      ],
      objectivesHi: [
        'घरेलू भारतीय भोजन के साथ व्यावहारिक मार्गदर्शन',
        'पानी और नींद की सही आदतों की समझ',
        'नियमित प्रगति समीक्षा लॉग',
      ],
      suitableForEn: 'Families, working professionals, homemakers, and seniors.',
      suitableForHi: 'परिवार के सभी सदस्य, कामकाजी लोग, गृहिणियां और वरिष्ठ नागरिक।',
      faqs: [
        {
          qEn: 'Do I have to give up regular home-cooked food?',
          qHi: 'क्या मुझे घर का सामान्य खाना छोड़ना होगा?',
          aEn: 'No. We help optimize portions and timings alongside healthy home meals.',
          aHi: 'नहीं। हम घर के खाने के सही समय और संतुलित मात्रा पर ध्यान देते हैं।',
        },
      ],
      image: UPLOADED_ASSETS.femaleCoachWriting,
      iconName: 'Apple',
      published: true,
      featured: false,
    },
  ],
  programs: [
    {
      id: 'prg-weight-loss',
      slug: 'weight-loss-program',
      titleEn: 'Structured Weight Loss Program',
      titleHi: 'व्यवस्थित वजन घटाने का कार्यक्रम',
      overviewEn:
        'A guided lifestyle routine combining morning healthy breakfast shakes, hydration goals, moderate movement, and personal coach accountability.',
      overviewHi:
        'सुबह के हेल्दी ब्रेकफास्ट, पर्याप्त पानी, हल्के व्यायाम और कोच के व्यक्तिगत सहयोग पर आधारित कार्यक्रम।',
      objectivesEn: [
        'Build calorie awareness without skipping essential nutrients',
        'Improve morning energy and meal regularity',
        'Track weekly weight and body composition trends',
      ],
      objectivesHi: [
        'जरूरी पोषण छोड़े बिना कैलोरी संतुलन की समझ',
        'सुबह की ऊर्जा और भोजन की नियमितता बढ़ाना',
        'साप्ताहिक वजन और फिटनेस प्रगति की समीक्षा',
      ],
      audienceEn: 'Adults looking to reduce excess body fat safely through daily habits.',
      audienceHi: 'वे वयस्क जो सुरक्षित आदतों से अतिरिक्त वजन कम करना चाहते हैं।',
      processEn: [
        'Initial baseline checkup (BMI, weight, routine review)',
        'Daily morning or evening club breakfast & American Tea support',
        'Regular coach follow-ups in Saharsa',
      ],
      processHi: [
        'प्रारंभिक वेलनेस जांच (BMI, वजन और दिनचर्या समीक्षा)',
        'सुबह या शाम के सत्र में हेल्दी ब्रेकफास्ट और अमेरिकन टी सपोर्ट',
        'सहरसा सेंटर पर नियमित कोच फॉलो-अप',
      ],
      durationLabel: 'Flexible Weekly / Monthly Plans',
      priceLabel: '₹899 3-Day Trial Available',
      image: UPLOADED_ASSETS.coachSpeaking,
      published: true,
    },
    {
      id: 'prg-weight-gain',
      slug: 'weight-gain-program',
      titleEn: 'Healthy Weight Gain Program',
      titleHi: 'स्वस्थ वजन बढ़ाने का कार्यक्रम',
      overviewEn:
        'Designed for lean individuals seeking healthy mass, improved appetite rhythm, and consistent protein intake.',
      overviewHi:
        'दुबले-पतले लोगों के लिए स्वस्थ वजन, बेहतर भूख और पर्याप्त प्रोटीन सेवन बढ़ाने का मार्गदर्शन कार्यक्रम।',
      objectivesEn: [
        'Increase wholesome protein and nutrient density',
        'Pair nourishment with light resistance habits',
        'Support digestion and regular hydration',
      ],
      objectivesHi: [
        'पौष्टिक प्रोटीन और कैलोरी की गुणवत्ता बढ़ाना',
        'संतुलित व्यायाम के साथ पोषण का संयोजन',
        'पाचन और नियमित जलपान का ध्यान रखना',
      ],
      audienceEn: 'Underweight students, professionals, and adults wanting healthy stamina.',
      audienceHi: 'कम वजन वाले छात्र, युवा और वयस्क जो स्वस्थ ताकत चाहते हैं।',
      processEn: [
        'Lifestyle & calorie gap check-in at desk',
        'Balanced nutrition shake additions alongside meals',
        'Bi-weekly progress monitoring',
      ],
      processHi: [
        'डेस्क पर दिनचर्या और कैलोरी अंतर की जांच',
        'भोजन के साथ संतुलित न्यूट्रिशन शेक का समावेश',
        'नियमित प्रगति मूल्यांकन',
      ],
      durationLabel: 'Custom Pace',
      priceLabel: '',
      image: UPLOADED_ASSETS.deskRuleChart,
      published: true,
    },
    {
      id: 'prg-weight-management',
      slug: 'healthy-weight-management',
      titleEn: 'Healthy Weight Management',
      titleHi: 'स्वस्थ वजन प्रबंधन कार्यक्रम',
      overviewEn:
        'Maintain balance year-round with simple meal spacing, active living, and community wellness motivation.',
      overviewHi:
        'साल भर आदर्श वजन बनाए रखने के लिए सरल भोजन समय, सक्रिय जीवनशैली और सामुदायिक प्रेरणा।',
      objectivesEn: [
        'Prevent rebound weight fluctuations',
        'Keep morning nutrition consistent',
        'Maintain healthy BMI and energy levels',
      ],
      objectivesHi: [
        'वजन में बार-बार होने वाले उतार-चढ़ाव से बचाव',
        'सुबह के संतुलित पोषण को नियमित रखना',
        'स्वस्थ BMI और दैनिक ऊर्जा बनाए रखना',
      ],
      audienceEn: 'Individuals maintaining achieved wellness goals and overall vitality.',
      audienceHi: 'अपने वेलनेस लक्ष्य को स्थिर रखने के इच्छुक सभी लोग।',
      processEn: [
        'Periodic checkup & nutrition review',
        'Community breakfast & activity sessions',
        'Ongoing coach guidance',
      ],
      processHi: [
        'नियमित चेकअप और पोषण समीक्षा',
        'सामुदायिक ब्रेकफास्ट और एक्टिविटी सत्र',
        'निरंतर कोच सहयोग',
      ],
      durationLabel: 'Ongoing Membership',
      priceLabel: '',
      image: UPLOADED_ASSETS.heroCommunity,
      published: true,
    },
    {
      id: 'prg-fitness-active',
      slug: 'fitness-active-lifestyle',
      titleEn: 'Fitness & Active Lifestyle',
      titleHi: 'फिटनेस एवं सक्रिय जीवनशैली',
      overviewEn:
        'Follow the 80% Nutritious Meal + 20% Exercise principle with energizing routines suited for all age groups.',
      overviewHi:
        'सभी आयु वर्ग के लिए उपयुक्त सरल व्यायाम और 80% पोषण + 20% एक्सरसाइज सिद्धांत पर आधारित कार्यक्रम।',
      objectivesEn: [
        'Improve daily mobility, flexibility, and stamina',
        'Learn hydration & recovery timing',
        'Encourage joyful group consistency',
      ],
      objectivesHi: [
        'दैनिक लचीलापन, चुस्ती और स्टैमिना बढ़ाना',
        'हाइड्रेशन और रिकवरी के सही समय की समझ',
        'समूह में नियमित व्यायाम की आदत',
      ],
      audienceEn: 'Men, women, and young adults building everyday active habits.',
      audienceHi: 'पुरुष, महिलाएं और युवा जो सक्रिय और ऊर्जावान जीवन चाहते हैं।',
      processEn: [
        'Flexibility & baseline wellness check',
        'Guided morning club activity',
        'Hydration and nutrition pairing',
      ],
      processHi: [
        'प्रारंभिक फिटनेस व लचीलापन जांच',
        'सुबह के सत्र में मार्गदर्शन के साथ अभ्यास',
        'हाइड्रेशन व पोषण का सही संतुलन',
      ],
      durationLabel: 'Daily Sessions',
      priceLabel: '',
      image: UPLOADED_ASSETS.maleCoachPortrait,
      published: true,
    },
    {
      id: 'prg-healthy-nutrition',
      slug: 'healthy-nutrition-habits',
      titleEn: 'Healthy Nutrition & General Wellness',
      titleHi: 'स्वस्थ पोषण और संपूर्ण वेलनेस',
      overviewEn:
        'Practical everyday nutrition guidance focusing on immunity, digestion, skin & hair nourishment, and consistent energy.',
      overviewHi:
        'इम्युनिटी, पाचन, त्वचा-बाल पोषण और दैनिक ऊर्जा पर केंद्रित व्यावहारिक पारिवारिक पोषण कार्यक्रम।',
      objectivesEn: [
        'Strengthen micronutrient and fiber awareness',
        'Improve breakfast quality across the family',
        'Cultivate calm, hydrated daily routines',
      ],
      objectivesHi: [
        'सूक्ष्म पोषक तत्वों और फाइबर के प्रति जागरूकता',
        'पूरे परिवार के सुबह के नाश्ते की गुणवत्ता सुधारना',
        'शांत और हाइड्रेटेड दिनचर्या विकसित करना',
      ],
      audienceEn: 'All age groups – men, women, and families in Saharsa.',
      audienceHi: 'सहरसा के सभी आयु वर्ग – पुरुष, महिलाएं और परिवार।',
      processEn: [
        'One-on-one nutrition lifestyle discussion',
        'Personalized daily hydration & meal checklist',
        'Follow-up reviews at our Shivpuri Dhala desk',
      ],
      processHi: [
        'व्यक्तिगत पोषण व जीवनशैली चर्चा',
        'दैनिक जलपान व भोजन चेकलिस्ट',
        'शिवपुरी ढाला डेस्क पर नियमित समीक्षा',
      ],
      durationLabel: 'Personal Pace',
      priceLabel: '',
      image: UPLOADED_ASSETS.femaleCoachWriting,
      published: true,
    },
  ],
  products: [
    {
      id: 'prd-trial-pack',
      slug: 'wellness-trial-pack-899',
      nameEn: '3-Day Wellness Trial Pack (Healthy Breakfast & American Tea)',
      nameHi: '3-दिवसीय वेलनेस ट्रायल पैक (हेल्दी ब्रेकफास्ट व अमेरिकन टी)',
      category: 'Trial & Starter Packs',
      descriptionEn:
        'Experience Bhawna Wellness Center first-hand with freshly prepared morning Healthy Breakfast shakes, warm American Tea, and a baseline BMI & BP wellness checkup.',
      descriptionHi:
        'हमारे सेंटर पर ताज़ा तैयार हेल्दी ब्रेकफास्ट शेक, गर्म अमेरिकन टी और शुरुआती BMI व बीपी वेलनेस चेकअप का 3-दिवसीय अनुभव पैक।',
      highlightsEn: [
        'Includes Healthy Breakfast Shake & American Tea sessions',
        'Includes baseline BMI, body fat % & BP awareness check',
        'Personal one-on-one coach consultation at Shivpuri Dhala',
      ],
      highlightsHi: [
        'ताज़ा हेल्दी ब्रेकफास्ट शेक और अमेरिकन टी सत्र शामिल',
        'शुरुआती BMI, बॉडी फैट % और बीपी जागरूकता जांच',
        'शिवपुरी ढाला सेंटर पर कोच के साथ व्यक्तिगत परामर्श',
      ],
      servingNoteEn: 'Served freshly at our Shivpuri Dhala, Saharsa wellness center during morning or evening hours.',
      servingNoteHi: 'सहरसा स्थित हमारे सेंटर पर सुबह या शाम के सत्र में ताज़ा परोसा जाता है।',
      price: '₹899',
      image: UPLOADED_ASSETS.teaPosterDesk,
      published: true,
    },
    {
      id: 'prd-breakfast-shake',
      slug: 'healthy-breakfast-shake',
      nameEn: 'Healthy Breakfast Nutrition Shake',
      nameHi: 'हेल्दी ब्रेकफास्ट न्यूट्रिशन शेक',
      category: 'Healthy Breakfast',
      descriptionEn:
        'Portion-controlled, nutrient-balanced breakfast shake designed to start the morning feeling light, nourished, and energized without heavy fried calories.',
      descriptionHi:
        'सुबह के समय हल्का, संतुलित और पोषक तत्वों से भरपूर स्वादिष्ट ब्रेकफास्ट शेक विकल्प।',
      highlightsEn: [
        'Protein and essential micronutrient balance',
        'Hygienically blended fresh at the center',
        'Supports weight loss, gain, or maintenance goals with coach guidance',
      ],
      highlightsHi: [
        'प्रोटीन और आवश्यक पोषक तत्वों का संतुलन',
        'सेंटर पर स्वच्छ वातावरण में ताज़ा तैयार',
        'कोच मार्गदर्शन के साथ विभिन्न वेलनेस लक्ष्यों के लिए उपयुक्त',
      ],
      servingNoteEn: 'Prepared fresh per serving during Morning (6:30 AM – 9:00 AM) and Evening (4:00 PM – 7:00 PM) sessions.',
      servingNoteHi: 'सुबह (6:30 AM – 9:00 AM) और शाम (4:00 PM – 7:00 PM) के सत्र में ताज़ा तैयार।',
      price: '',
      image: UPLOADED_ASSETS.beverageStation,
      published: true,
    },
    {
      id: 'prd-american-tea',
      slug: 'energizing-american-tea',
      nameEn: 'Refreshing American Tea',
      nameHi: 'ताज़गी भरी अमेरिकन टी',
      category: 'American Tea & Beverages',
      descriptionEn:
        'Warm, light herbal beverage served as a refreshing everyday drink during morning and evening wellness community sessions.',
      descriptionHi:
        'सुबह और शाम के वेलनेस सत्र के दौरान परोसा जाने वाला हल्का और ताज़गी भरा गुनगुना पेय।',
      highlightsEn: [
        'Served warm in hygienic disposable/clean cups',
        'Light alternative to overly sweet milky teas',
        'Supports everyday hydration & alertness',
      ],
      highlightsHi: [
        'स्वच्छ तरीके से गर्म परोसा जाने वाला पेय',
        'अधिक मीठी दूध वाली चाय का हल्का विकल्प',
        'दैनिक ताज़गी और हाइड्रेशन में सहायक',
      ],
      servingNoteEn: 'Available daily at Shivpuri Dhala center during club hours.',
      servingNoteHi: 'सेंटर खुलने के समय शिवपुरी ढाला क्लब में प्रतिदिन उपलब्ध।',
      price: '',
      image: UPLOADED_ASSETS.teaPosterDesk,
      published: true,
    },
    {
      id: 'prd-personalized-protein',
      slug: 'personalized-protein-support',
      nameEn: 'Personalized Protein Nutrition Support',
      nameHi: 'व्यक्तिगत प्रोटीन न्यूट्रिशन सपोर्ट',
      category: 'Nutrition Support',
      descriptionEn:
        'Authentic protein nutrition guidance tailored to your daily body requirement, muscle maintenance, or active lifestyle plan.',
      descriptionHi:
        'आपकी दैनिक शारीरिक आवश्यकता, मांसपेशियों के रखरखाव और फिटनेस योजना के अनुरूप प्रमाणित प्रोटीन सपोर्ट।',
      highlightsEn: [
        '100% original nutrition guidance from authorized club coaches',
        'Customized scoop & timing advice based on your weight goals',
        'Pairs seamlessly with Healthy Breakfast shakes',
      ],
      highlightsHi: [
        'अधिकृत क्लब कोच से 100% ओरिजिनल पोषण मार्गदर्शन',
        'लक्ष्य के अनुसार सही मात्रा और समय की सलाह',
        'हेल्दी ब्रेकफास्ट शेक के साथ आसानी से उपयोग योग्य',
      ],
      servingNoteEn: 'Enquire with our coaches on WhatsApp or at the center desk for personalized guidance.',
      servingNoteHi: 'व्यक्तिगत मार्गदर्शन के लिए व्हाट्सऐप या सेंटर डेस्क पर कोच से संपर्क करें।',
      price: '',
      image: UPLOADED_ASSETS.maleCoachWriting,
      published: true,
    },
  ],
  media: [
    {
      id: 'med-hero-community',
      url: UPLOADED_ASSETS.heroCommunity,
      visibility: 'public',
      captionEn: 'Morning community nutrition & wellness education session at Shivpuri Dhala, Saharsa.',
      captionHi: 'शिवपुरी ढाला, सहरसा में सुबह का सामुदायिक पोषण व वेलनेस सत्र।',
      altText: 'Bhawna Wellness Center Saharsa community session with attendees and Hindi center banner',
      category: 'Wellness Center',
      placement: 'Hero & Community Gallery',
      aspectRatio: '4:3',
      published: true,
      order: 1,
    },
    {
      id: 'med-coach-speaking',
      url: UPLOADED_ASSETS.coachSpeaking,
      visibility: 'public',
      captionEn: 'Wellness coach addressing members on daily nutrition & healthy lifestyle habits.',
      captionHi: 'दैनिक पोषण और स्वस्थ जीवनशैली पर सदस्यों को संबोधित करते वेलनेस कोच।',
      altText: 'Wellness coach speaking on microphone beside Bhawna Wellness Center Saharsa banner',
      category: 'Wellness Events',
      placement: 'About Us & Events',
      aspectRatio: '4:3',
      published: true,
      order: 2,
    },
    {
      id: 'med-beverage-station',
      url: UPLOADED_ASSETS.beverageStation,
      visibility: 'public',
      captionEn: 'Hygienic American Tea & beverage preparation station with gloves and clean dispenser.',
      captionHi: 'दस्तानों और स्टील डिस्पेंसर के साथ स्वच्छ पेय तैयारी स्टेशन।',
      altText: 'Hygienic beverage dispenser and wellness coach wearing mask and gloves',
      category: 'Healthy Breakfast',
      placement: 'Breakfast & Tea Station',
      aspectRatio: '4:3',
      published: true,
      order: 3,
    },
    {
      id: 'med-tea-desk',
      url: UPLOADED_ASSETS.teaPosterDesk,
      visibility: 'public',
      captionEn: 'Fresh warm American Tea at the consultation desk with ₹899 Wellness Trial details.',
      captionHi: 'परामर्श डेस्क पर ताज़ा अमेरिकन टी और ₹899 वेलनेस ट्रायल विवरण।',
      altText: 'Wellness coach seated with glass of American Tea and center services poster',
      category: 'American Tea',
      placement: 'American Tea & Trial Highlight',
      aspectRatio: '4:3',
      published: true,
      order: 4,
    },
    {
      id: 'med-female-coach-portrait',
      url: UPLOADED_ASSETS.femaleCoachPortrait,
      visibility: 'public',
      captionEn: 'Senior female wellness coach ready for one-on-one nutrition counseling at our Saharsa desk.',
      captionHi: 'सहरसा सेंटर डेस्क पर व्यक्तिगत पोषण परामर्श के लिए वरिष्ठ महिला वेलनेस कोच।',
      altText: 'Senior female wellness coach seated at Bhawna Wellness Center consultation desk',
      category: 'Team',
      placement: 'Team & Consultation Desk',
      aspectRatio: '4:3',
      published: true,
      order: 5,
    },
    {
      id: 'med-male-coach-portrait',
      url: UPLOADED_ASSETS.maleCoachPortrait,
      visibility: 'public',
      captionEn: 'Wellness & fitness coach welcoming visitors for nutrition and weight management reviews.',
      captionHi: 'पोषण व वजन प्रबंधन समीक्षा के लिए आगंतुकों का स्वागत करते वेलनेस कोच।',
      altText: 'Male wellness coach seated at consultation desk at Bhawna Wellness Center',
      category: 'Team',
      placement: 'Team & Consultation Desk',
      aspectRatio: '4:3',
      published: true,
      order: 6,
    },
    {
      id: 'med-male-coach-writing',
      url: UPLOADED_ASSETS.maleCoachWriting,
      visibility: 'public',
      captionEn: 'Preparing individualized wellness and meal logs alongside the 80% Nutrition + 20% Exercise chart.',
      captionHi: '80% पोषण + 20% व्यायाम चार्ट के साथ व्यक्तिगत वेलनेस योजना तैयार करते हुए।',
      altText: 'Male wellness coach writing in progress notebook at consultation desk',
      category: 'Interior',
      placement: 'Wellness Journey Process',
      aspectRatio: '4:3',
      published: true,
      order: 7,
    },
    {
      id: 'med-female-coach-writing',
      url: UPLOADED_ASSETS.femaleCoachWriting,
      visibility: 'public',
      captionEn: 'Reviewing regular member hydration, attendance, and BMI checkup logs.',
      captionHi: 'सदस्यों की नियमित प्रगति, हाइड्रेशन और परामर्श लॉग की समीक्षा करते हुए।',
      altText: 'Female wellness coach writing notes in wellness register at desk',
      category: 'Interior',
      placement: 'Wellness Journey Process',
      aspectRatio: '4:3',
      published: true,
      order: 8,
    },
    {
      id: 'med-desk-rule-chart',
      url: UPLOADED_ASSETS.deskRuleChart,
      visibility: 'public',
      captionEn: 'Desk consultation featuring the 80% Nutritious Meal + 20% Exercise = 100% Fitness principle.',
      captionHi: '80% पौष्टिक भोजन + 20% व्यायाम = 100% फिटनेस सिद्धांत के साथ डेस्क परामर्श।',
      altText: 'Coach seated at consultation desk with Role in Fitness desk flipchart',
      category: 'Fitness Activities',
      placement: 'Fitness & Programs Gallery',
      aspectRatio: '3:4',
      published: true,
      order: 9,
    },
  ],
  reviews: [],
  transformations: [],
  blogPosts: [
    {
      id: 'blg-80-20-fitness-rule',
      slug: 'understanding-80-nutrition-20-exercise-rule',
      titleEn: 'Understanding the 80% Nutrition + 20% Exercise Principle for Everyday Fitness',
      titleHi: 'दैनिक फिटनेस के लिए 80% पोषण + 20% व्यायाम सिद्धांत को समझें',
      excerptEn:
        'Why balanced daily meals and morning hydration matter just as much as your workout when building sustainable health in Saharsa.',
      excerptHi:
        'संतुलित दैनिक भोजन और सुबह का हाइड्रेशन किसी भी फिटनेस लक्ष्य में व्यायाम जितना ही महत्वपूर्ण क्यों है।',
      contentEn: [
        'At Bhawna Wellness Center in Shivpuri Dhala, Saharsa, visitors often notice a simple flipchart right on our consultation desk: 80% Nutritious Meal + 20% Exercise = 100% Fitness.',
        'While exercise builds stamina, flexibility, and strength, what we eat throughout the day supplies the building blocks for energy, recovery, digestion, and weight balance.',
        'Starting the morning with balanced nutrition rather than skipping breakfast or choosing heavy fried snacks makes staying consistent far easier for students, homemakers, and working adults alike.',
        'Pairing 20–30 minutes of daily walking, stretching, or yoga with adequate water intake and portion awareness creates realistic long-term wellness habits without extreme restrictions.',
      ],
      contentHi: [
        'शिवपुरी ढाला, सहरसा स्थित भावना वेलनेस सेंटर के परामर्श डेस्क पर एक सरल सूत्र लिखा है: 80% पौष्टिक आहार + 20% व्यायाम = 100% फिटनेस।',
        'व्यायाम शरीर में ताकत, स्टैमिना और लचीलापन बढ़ाता है, लेकिन दिन भर का संतुलित भोजन ऊर्जा, पाचन और वजन संतुलन की मुख्य नींव रखता है।',
        'सुबह का नाश्ता छोड़ने या भारी तले-भुने स्नैक्स लेने के बजाय पोषक नाश्ते से दिन शुरू करने से पूरे दिन की ऊर्जा और एकाग्रता बेहतर रहती है।',
        'रोज़ाना 20–30 मिनट पैदल चलने, योग या स्ट्रेचिंग के साथ पर्याप्त पानी और सही मात्रा में भोजन जोड़ने से बिना किसी कठोर डाइट के स्वस्थ आदतें बनती हैं।',
      ],
      category: 'Healthy Lifestyle',
      coverImage: UPLOADED_ASSETS.deskRuleChart,
      publishedAt: '2026-11-28',
      readMinutes: 4,
      featured: true,
      published: true,
    },
    {
      id: 'blg-healthy-breakfast-habits',
      slug: 'why-balanced-morning-breakfast-matters',
      titleEn: 'Why a Balanced Morning Breakfast Sets the Tone for Your Whole Day',
      titleHi: 'सुबह का संतुलित नाश्ता पूरे दिन की ऊर्जा कैसे तय करता है',
      excerptEn:
        'Practical nutrition habits for steady energy, mindful snacking, and better hydration from morning until evening.',
      excerptHi:
        'सुबह से शाम तक स्थिर ऊर्जा, सही जलपान और संतुलित पाचन के लिए आसान दैनिक पोषण आदतें।',
      contentEn: [
        'After an overnight rest, your body needs water, clean protein, and essential micronutrients to gently restart metabolism and focus.',
        'Skipping breakfast altogether often leads to mid-day fatigue and heavy evening overeating. A light, nutrient-dense breakfast paired with warm hydration helps stabilize appetite naturally.',
        'During morning sessions (6:30 AM – 9:00 AM) at our Saharsa center, members learn simple ways to structure morning protein, fiber, and hydration around regular Bihar family meals.',
      ],
      contentHi: [
        'रात भर के आराम के बाद शरीर को सक्रिय होने के लिए पानी, प्रोटीन और आवश्यक सूक्ष्म पोषक तत्वों की जरूरत होती है।',
        'सुबह का नाश्ता छोड़ने से दोपहर में थकान महसूस होती है और शाम को अधिक खाने की प्रवृत्ति बढ़ जाती है। हल्का और पोषक नाश्ता भूख को प्राकृतिक रूप से संतुलित रखने में मदद करता है।',
        'हमारे सहरसा सेंटर के सुबह के सत्र (6:30 AM – 9:00 AM) में सदस्य घर के पारंपरिक भोजन के साथ सुबह के प्रोटीन और पानी की सही आदत सीखते हैं।',
      ],
      category: 'Nutrition',
      coverImage: UPLOADED_ASSETS.teaPosterDesk,
      publishedAt: '2026-12-01',
      readMinutes: 3,
      featured: true,
      published: true,
    },
    {
      id: 'blg-bmi-bp-awareness',
      slug: 'understanding-bmi-and-baseline-wellness-checkups',
      titleEn: 'What BMI, Body Fat %, and Hydration Awareness Tell You About Everyday Wellness',
      titleHi: 'BMI, बॉडी फैट % और हाइड्रेशन जागरूकता से अपने स्वास्थ्य को कैसे समझें',
      excerptEn:
        'Using simple baseline measurements as helpful wellness signposts—without confusion or medical jargon.',
      excerptHi:
        'सरल शुरुआती मापदंडों की मदद से अपने फिटनेस और पोषण लक्ष्यों को सही दिशा देने का तरीका।',
      contentEn: [
        'Body Mass Index (BMI) compares weight relative to height and provides a quick starting reference alongside waist measurements, body fat percentage, and daily energy levels.',
        'No single calculator replaces a qualified physician for medical care, yet keeping track of general wellness trends helps families notice gradual changes early.',
        'You can try our browser-based BMI, BMR, Calorie, and Water Intake estimators anytime on this website or visit our Shivpuri Dhala desk for an in-person check-in.',
      ],
      contentHi: [
        'बॉडी मास इंडेक्स (BMI) आपकी लंबाई के अनुसार वजन का एक शुरुआती संकेत देता है, जिसे कमर के माप, बॉडी फैट % और दैनिक ऊर्जा के साथ समझा जाता है।',
        'कोई भी ऑनलाइन कैलकुलेटर डॉक्टर की चिकित्सा सलाह का स्थान नहीं लेता, लेकिन सामान्य वेलनेस रुझानों पर नज़र रखने से स्वस्थ जीवनशैली अपनाने में मदद मिलती है।',
        'आप हमारी वेबसाइट के हेल्थ टूल्स से तुरंत अपना अनुमान देख सकते हैं या व्यक्तिगत वेलनेस जांच के लिए शिवपुरी ढाला सेंटर आ सकते हैं।',
      ],
      category: 'General Wellness',
      coverImage: UPLOADED_ASSETS.femaleCoachPortrait,
      publishedAt: '2026-12-03',
      readMinutes: 4,
      featured: false,
      published: true,
    },
  ],
  faqs: [
    {
      id: 'faq-location-timings',
      questionEn: 'Where is Bhawna Wellness Center located and what are the opening hours?',
      questionHi: 'भावना वेलनेस सेंटर कहाँ स्थित है और इसके खुलने का समय क्या है?',
      answerEn:
        'We are located at Shivpuri Dhala, Saharsa, Bihar – 852201. We are open daily in Morning (6:30 AM – 9:00 AM) and Evening (4:00 PM – 7:00 PM) sessions.',
      answerHi:
        'हमारा सेंटर शिवपुरी ढाला, सहरसा, बिहार – 852201 में स्थित है। सेंटर सुबह (6:30 AM – 9:00 AM) और शाम (4:00 PM – 7:00 PM) के सत्र में खुला रहता है।',
      category: 'Center & Timings',
      published: true,
    },
    {
      id: 'faq-trial-pack',
      questionEn: 'What is included in the ₹899 Wellness Trial Pack?',
      questionHi: '₹899 वेलनेस ट्रायल पैक में क्या-क्या शामिल है?',
      answerEn:
        'The 3-day wellness trial includes freshly prepared Healthy Breakfast shakes, refreshing American Tea at the center, and a baseline BMI, body fat %, and BP wellness consultation.',
      answerHi:
        'इस 3-दिवसीय ट्रायल पैक में ताज़ा हेल्दी ब्रेकफास्ट शेक, अमेरिकन टी और शुरुआती BMI, बॉडी फैट % व बीपी वेलनेस परामर्श शामिल है।',
      category: 'Breakfast & Trial',
      published: true,
    },
    {
      id: 'faq-booking',
      questionEn: 'How can I book a consultation or ask a question?',
      questionHi: 'परामर्श (Consultation) कैसे बुक करें या जानकारी कैसे प्राप्त करें?',
      answerEn:
        'You can submit the online Book Consultation form on this website, message us directly on WhatsApp (+91 8084630340), or call +91 8084630340 / +91 9955177407.',
      answerHi:
        'आप वेबसाइट पर बुक कंसल्टेशन फॉर्म भर सकते हैं, +91 8084630340 पर व्हाट्सऐप कर सकते हैं या +91 8084630340 / +91 9955177407 पर कॉल कर सकते हैं।',
      category: 'Consultations',
      published: true,
    },
    {
      id: 'faq-all-ages',
      questionEn: 'Who can visit Bhawna Wellness Center?',
      questionHi: 'भावना वेलनेस सेंटर कौन-कौन आ सकते हैं?',
      answerEn:
        'Our wellness guidance and community sessions welcome men, women, and families of all age groups looking to improve daily nutrition and lifestyle habits.',
      answerHi:
        'हमारे वेलनेस सत्र पुरुषों, महिलाओं और सभी आयु वर्ग के परिवारों के लिए खुले हैं जो अपनी दैनिक पोषण और जीवनशैली को बेहतर बनाना चाहते हैं।',
      category: 'Programs',
      published: true,
    },
    {
      id: 'faq-medical-disclaimer',
      questionEn: 'Are your services a substitute for medical treatment?',
      questionHi: 'क्या आपकी सेवाएं डॉक्टरी इलाज का विकल्प हैं?',
      answerEn:
        'No. Our center provides nutrition awareness, healthy breakfast, American Tea, and general fitness guidance—never medical diagnoses, cures, or prescriptions.',
      answerHi:
        'नहीं। हमारा सेंटर केवल सामान्य पोषण जागरूकता, हेल्दी ब्रेकफास्ट, अमेरिकन टी और फिटनेस मार्गदर्शन देता है, यह डॉक्टरी इलाज या दवा का विकल्प नहीं है।',
      category: 'Wellness Policy',
      published: true,
    },
  ],
  offers: [
    {
      id: 'off-trial-899',
      titleEn: '3-Day Wellness Trial Pack',
      titleHi: '3-दिवसीय वेलनेस ट्रायल पैक',
      subtitleEn: 'Experience our Saharsa center first-hand before choosing a longer plan.',
      subtitleHi: 'आगे की योजना चुनने से पहले हमारे सहरसा सेंटर का प्रत्यक्ष अनुभव लें।',
      priceLabel: '₹899',
      detailsEn: [
        '3 Morning or Evening Healthy Breakfast Shake servings',
        '3 Energizing American Tea servings',
        'Baseline BMI, Body Fat % & BP awareness checkup with coach',
      ],
      detailsHi: [
        'सुबह या शाम 3 दिन का ताज़ा हेल्दी ब्रेकफास्ट शेक',
        '3 दिन की ताज़गी भरी अमेरिकन टी सेवा',
        'कोच के साथ शुरुआती BMI, बॉडी फैट % और बीपी जागरूकता जांच',
      ],
      validUntil: '',
      image: UPLOADED_ASSETS.teaPosterDesk,
      published: true,
    },
  ],
};
