import type { SiteData } from '../types/wellness';

export const UPLOADED_ASSETS = {
  communityClubBanner: '/assets/aistudio/265_c54d3a65.jpeg',
  speakerSession: '/assets/aistudio/WhatsApp_Image_2026-11-26_at_07.41.46012566_1e543864.jpeg',
  americanTeaPoster: '/assets/aistudio/WhatsApp_Image_2026-11-26_at_07.48.1112_8609d1ff.jpeg',
  beverageStation: '/assets/aistudio/WhatsApp_Image_2026-11-26_at_07.41.46012_bf084c15.jpeg',
  maleCoachWriting: '/assets/aistudio/WhatsApp_Image_2026-11-26_at_07.41.45_c387a6f6.jpeg',
  femaleCoachWriting: '/assets/aistudio/WhatsApp_Image_2026-11-26_at_07.48.025996_31d549cf.jpeg',
  maleCoachPortrait: '/assets/aistudio/WhatsApp_Image_2026-11-26_at_07.41.450_521f4021.jpeg',
  femaleCoachPortrait: '/assets/aistudio/WhatsApp_Image_2026-11-26_at_07.48.020_5ddb7064.jpeg',
  fitnessFlipchartPortrait: '/assets/aistudio/WhatsApp_Image_2026-11-26_at_07.52.12125_d956b793.jpeg',
} as const;

export const INITIAL_SITE_DATA: SiteData = {
  settings: {
    businessName: 'BHAWNA WELLNESS CENTER',
    hindiName: 'भावना वेलनेस सेंटर',
    logoUrl: '/assets/aistudio/Symmetrical_Leaf_Wellness_Emblem_819f7e1b.png',
    taglineEn: 'Good Nutrition Changes Lives',
    taglineHi: 'अच्छा पोषण जीवन बदल देता है',
    secondaryTaglineEn: 'Healthy Today, Better Tomorrow · Healthy Body, Happy Life!',
    secondaryTaglineHi: 'स्वस्थ शरीर, खुशहाल जीवन · आपका स्वास्थ्य, हमारी प्राथमिकता',
    address: 'Shivpuri Dhala, Saharsa, Bihar – 852201, India',
    addressHi: 'शिवपुरी ढाला, सहरसा, बिहार – 852201, भारत',
    primaryPhone: '+91 8084630340',
    secondaryPhone: '+91 9955177407',
    whatsappNumber: '918084630340',
    morningHours: '6:30 AM – 9:00 AM',
    eveningHours: '4:00 PM – 7:00 PM',
    allAgeNoteEn: 'Open for All Age Groups — Men, Women & Kids',
    allAgeNoteHi: 'सभी आयु वर्ग — पुरुष, महिला एवं बच्चों के लिए',
    googleMapsUrl:
      'https://www.google.com/maps/dir/25.6076168,85.1802256/BHAWNA+WELLNESS+CENTER,+SHIVPURI+DHALA,+Saharsa,+Bihar+852201/@25.7435549,85.2204241,9z/data=!3m1!4b1!4m9!4m8!1m1!4e1!1m5!1m1!1s0x39ee3db2ffa4a915:0x5720b031f56d39ca!2m2!1d86.5946297!2d25.8995591?entry=ttu&g_ep=EgoyMDI2MTIwMS4wIKXMDSoASAFQAw%3D%3D',
    googleBusinessProfileUrl:
      'https://www.google.com/maps/search/?api=1&query=Bhawna+Wellness+Center+Shivpuri+Dhala+Saharsa+Bihar',
    instagramUrl: '',
    facebookUrl: '',
    youtubeUrl: '',
    heroHeadlineEn: 'Your Journey to a Healthier, Happier You Begins Here.',
    heroHeadlineHi: 'एक स्वस्थ और खुशहाल जीवन की आपकी यात्रा यहीं से शुरू होती है।',
    heroSubtextEn:
      'Discover personalized wellness guidance, healthy nutrition, fitness support, and weight management at Bhawna Wellness Center, Saharsa.',
    heroSubtextHi:
      'भावना वेलनेस सेंटर, सहरसा में व्यक्तिगत वेलनेस मार्गदर्शन, संतुलित पोषण, फिटनेस सपोर्ट और वजन प्रबंधन का अनुभव करें।',
    heroImage: UPLOADED_ASSETS.communityClubBanner,
    aboutImage: UPLOADED_ASSETS.speakerSession,
    breakfastImage: UPLOADED_ASSETS.beverageStation,
    teaImage: UPLOADED_ASSETS.americanTeaPoster,
    independentAssociateNoticeEn:
      'Bhawna Wellness Center operates as an independent wellness and nutrition guidance center featuring Herbalife Nutrition Independent Associate support. Not an official Herbalife corporate website.',
    independentAssociateNoticeHi:
      'भावना वेलनेस सेंटर एक स्वतंत्र वेलनेस एवं पोषण मार्गदर्शन केंद्र है जो हर्बालाइफ न्यूट्रिशन इंडिपेंडेंट एसोसिएट सपोर्ट प्रदान करता है। यह आधिकारिक हर्बालाइफ कॉर्पोरेट वेबसाइट नहीं है।',
  },
  services: [
    {
      id: 'srv-weight-loss',
      slug: 'weight-loss',
      titleEn: 'Weight Loss',
      titleHi: 'वजन घटाएं (Weight Loss)',
      shortDescEn:
        'Structured nutrition guidance and sustainable habit coaching to support healthy fat reduction without crash dieting.',
      shortDescHi:
        'बिना किसी क्रैश डाइट के, सही पोषण और संतुलित दिनचर्या के साथ स्वस्थ तरीके से वजन कम करने में मार्गदर्शन।',
      fullDescEn:
        'Our Weight Loss support focuses on balanced nutrition, adequate protein intake, hydration, and daily lifestyle accountability following our 80% Nutrition + 20% Exercise approach.',
      fullDescHi:
        'हमारा वजन घटाने का मार्गदर्शन 80% संतुलित पोषण + 20% व्यायाम के सिद्धांत पर आधारित है, जिसमें प्रोटीन, हाइड्रेशन और नियमित फॉलो-अप शामिल है।',
      objectivesEn: [
        'Calorie-aware nutritious meal planning tailored to daily Indian routines',
        'Regular BMI and body composition check-ins at our Saharsa center',
        'Supportive community environment during morning and evening sessions',
      ],
      objectivesHi: [
        'भारतीय दैनिक खान-पान के अनुसार संतुलित कैलोरी और पोषण योजना',
        'सहरसा केंद्र पर नियमित BMI और बॉडी कंपोजीशन जांच',
        'सुबह और शाम के सत्रों में सकारात्मक सामुदायिक सहयोग',
      ],
      suitableForEn: 'Adults seeking structured, non-extreme weight management support.',
      suitableForHi: 'वे वयस्क जो सुरक्षित और व्यावहारिक तरीके से वजन संतुलित करना चाहते हैं।',
      faqs: [
        {
          qEn: 'Do I have to starve or skip regular home food?',
          qHi: 'क्या वजन कम करने के लिए घर का खाना छोड़ना होगा?',
          aEn: 'No. Guidance focuses on balanced nutrition, portion awareness, and sustainable everyday eating habits.',
          aHi: 'नहीं। हमारा मार्गदर्शन संतुलित पोषण, सही मात्रा और टिकाऊ खान-पान की आदतों पर केंद्रित है।',
        },
      ],
      image: UPLOADED_ASSETS.maleCoachWriting,
      iconName: 'Scale',
      published: true,
      featured: true,
    },
    {
      id: 'srv-weight-gain',
      slug: 'weight-gain',
      titleEn: 'Weight Gain',
      titleHi: 'वजन बढ़ाएं (Weight Gain)',
      shortDescEn:
        'Calorie-dense, nutrient-rich meal support designed to help underweight individuals build healthy mass and stamina.',
      shortDescHi:
        'सही डाइट, प्रोटीन और पोषण सपोर्ट के साथ स्वस्थ तरीके से वजन और ताकत बढ़ाने के लिए व्यक्तिगत मार्गदर्शन।',
      fullDescEn:
        'Healthy weight gain is about nourishing the body with quality protein, micronutrients, and structured meal timing rather than relying on fried or sugary foods.',
      fullDescHi:
        'स्वस्थ वजन बढ़ाने का अर्थ केवल कैलोरी बढ़ाना नहीं, बल्कि गुणवत्तापूर्ण प्रोटीन, विटामिन और नियमित आहार के साथ शरीर को मजबूत बनाना है।',
      objectivesEn: [
        'Nutrient-dense meal and shake timing guidance',
        'Protein and digestive wellness support',
        'Progressive activity and strength habits',
      ],
      objectivesHi: [
        'पोषक तत्वों से भरपूर भोजन और शेक टाइमिंग मार्गदर्शन',
        'प्रोटीन और पाचन स्वास्थ्य पर ध्यान',
        'हल्के व्यायाम और ताकत बढ़ाने की दिनचर्या',
      ],
      suitableForEn: 'Men and women looking to improve healthy body mass and daily energy.',
      suitableForHi: 'वे पुरुष और महिलाएं जो स्वस्थ शरीर भार और ऊर्जा बढ़ाना चाहते हैं।',
      faqs: [
        {
          qEn: 'Is this suitable for young adults with fast metabolism?',
          qHi: 'क्या यह कम वजन वाले युवाओं के लिए उपयुक्त है?',
          aEn: 'Yes, we customize calorie and protein guidance after an initial wellness checkup.',
          aHi: 'हां, प्रारंभिक वेलनेस चेकअप के बाद आपकी आवश्यकता के अनुसार योजना बनाई जाती है।',
        },
      ],
      image: UPLOADED_ASSETS.femaleCoachWriting,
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
        'Long-term weight stability through balanced nutrition habits, mindful portions, and regular wellness check-ins.',
      shortDescHi:
        'संतुलित आहार, सही जीवनशैली और नियमित मार्गदर्शन के साथ लंबे समय तक आदर्श वजन बनाए रखने में सहायता।',
      fullDescEn:
        'Maintaining a healthy weight requires consistent daily habits. Our community sessions help you stay accountable with morning nutrition, hydration, and coach check-ins.',
      fullDescHi:
        'आदर्श वजन को बनाए रखने के लिए निरंतर सही आदतें जरूरी हैं। हमारे सुबह और शाम के सत्र आपको नियमित रूप से प्रेरित रखते हैं।',
      objectivesEn: [
        'Sustainable meal rhythm and hydration habits',
        'Routine tracking of body composition metrics',
        'Ongoing community motivation in Saharsa',
      ],
      objectivesHi: [
        'नियमित भोजन और पानी पीने की स्वस्थ आदतें',
        'शरीर के मापदंडों की समय-समय पर समीक्षा',
        'सहरसा केंद्र में सामुदायिक प्रेरणा',
      ],
      suitableForEn: 'Individuals aiming to maintain their wellness progress year-round.',
      suitableForHi: 'वे लोग जो पूरे वर्ष अपना स्वास्थ्य और वजन संतुलित रखना चाहते हैं।',
      faqs: [],
      image: UPLOADED_ASSETS.communityClubBanner,
      iconName: 'Activity',
      published: true,
      featured: true,
    },
    {
      id: 'srv-fitness-guidance',
      slug: 'fitness-guidance',
      titleEn: 'Fitness Guidance & Body Building Support',
      titleHi: 'फिटनेस और बॉडी बिल्डिंग सपोर्ट',
      shortDescEn:
        'Yoga, daily exercise guidance, and protein-focused nutrition support for stamina, active living, and strength.',
      shortDescHi:
        'योगा, एक्सरसाइज और प्रोटीन आधारित पोषण मार्गदर्शन के साथ फिटनेस, स्टेमिना और शारीरिक मजबूती का विकास।',
      fullDescEn:
        'Combining movement with proper recovery nutrition helps build endurance and daily vitality. We guide members on practical yoga, stretching, exercise routines, and post-workout nutrition.',
      fullDescHi:
        'सही व्यायाम और रिकवरी पोषण का संगम शरीर को सक्रिय और मजबूत बनाता है। हम योगा, एक्सरसाइज और वर्कआउट के बाद सही पोषण पर मार्गदर्शन देते हैं।',
      objectivesEn: [
        '80% Nutritious Meal + 20% Exercise lifestyle framework',
        'Guided yoga, mobility, and stamina routines',
        'Protein intake awareness for muscle support',
      ],
      objectivesHi: [
        '80% पौष्टिक आहार + 20% व्यायाम का संतुलित सिद्धांत',
        'योगा, स्ट्रेचिंग और स्टेमिना बढ़ाने का मार्गदर्शन',
        'मांसपेशियों के लिए उचित प्रोटीन की जानकारी',
      ],
      suitableForEn: 'Fitness enthusiasts, youth, and adults building strength and stamina.',
      suitableForHi: 'युवा, फिटनेस प्रेमी और सक्रिय जीवनशैली चाहने वाले सभी व्यक्ति।',
      faqs: [],
      image: UPLOADED_ASSETS.fitnessFlipchartPortrait,
      iconName: 'Dumbbell',
      published: true,
      featured: true,
    },
    {
      id: 'srv-full-body-checkup',
      slug: 'full-body-checkup',
      titleEn: 'Full Body Checkup (BMI, Fat%, BP)',
      titleHi: 'हेल्थ चेकअप (BMI, फैट%, BP आदि)',
      shortDescEn:
        'Center wellness evaluation covering BMI, body fat percentage, blood pressure reading, and lifestyle screening.',
      shortDescHi:
        'हमारे केंद्र पर BMI, बॉडी फैट प्रतिशत, ब्लड प्रेशर (BP) और जीवनशैली आधारित वेलनेस मूल्यांकन।',
      fullDescEn:
        'As featured on our center service board, we offer non-invasive wellness checkups including Body Mass Index (BMI), body fat percentage estimation, blood pressure checks, and body measurement tracking to help personalize your nutrition plan. Note: This is a wellness screening and not a clinical medical diagnosis.',
      fullDescHi:
        'हमारे केंद्र पर BMI, बॉडी फैट%, ब्लड प्रेशर (BP) और शारीरिक माप की जांच की जाती है ताकि आपके लिए सही डाइट और पोषण योजना तैयार की जा सके। (नोट: यह एक सामान्य वेलनेस जांच है, चिकित्सीय निदान नहीं।)',
      objectivesEn: [
        'Baseline BMI and body fat percentage reading',
        'Blood pressure (BP) check for general awareness',
        'One-on-one review of findings with your wellness coach',
      ],
      objectivesHi: [
        'BMI और बॉडी फैट प्रतिशत का मूल्यांकन',
        'सामान्य जागरूकता के लिए ब्लड प्रेशर (BP) जांच',
        'वेलनेस कोच के साथ रिपोर्ट की व्यक्तिगत समीक्षा',
      ],
      suitableForEn: 'Anyone beginning a wellness, nutrition, or weight management journey.',
      suitableForHi: 'कोई भी व्यक्ति जो अपनी सेहत और पोषण की यात्रा शुरू करना चाहता है।',
      faqs: [
        {
          qEn: 'Is this a hospital diagnostic lab test?',
          qHi: 'क्या यह अस्पताल का पैथोलॉजी लैब टेस्ट है?',
          aEn: 'No. We provide general wellness measurements (BMI, body fat %, BP) to guide nutrition habits. For medical diagnoses or conditions, please consult a qualified physician.',
          aHi: 'नहीं। हम पोषण मार्गदर्शन के लिए सामान्य वेलनेस माप (BMI, फैट%, BP) प्रदान करते हैं। किसी भी बीमारी के निदान के लिए कृपया डॉक्टर से परामर्श लें।',
        },
      ],
      image: UPLOADED_ASSETS.americanTeaPoster,
      iconName: 'HeartPulse',
      published: true,
      featured: true,
    },
    {
      id: 'srv-healthy-breakfast-tea',
      slug: 'healthy-breakfast-american-tea',
      titleEn: 'Healthy Breakfast & American Tea',
      titleHi: 'हेल्दी ब्रेकफास्ट और अमेरिकन टी',
      shortDescEn:
        'Freshly prepared nutritious shakes, balanced morning meals, and refreshing American Tea served in our morning & evening sessions.',
      shortDescHi:
        'सुबह और शाम के सत्रों में ताज़ा तैयार पौष्टिक शेक, संतुलित नाश्ता और तरोताजा करने वाली अमेरिकन टी।',
      fullDescEn:
        'Start your morning at Shivpuri Dhala with a refreshing cup of American Tea and a nutrient-rich healthy breakfast shake prepared hygienically at our center.',
      fullDescHi:
        'शिवपुरी ढाला स्थित हमारे केंद्र पर स्वच्छता के साथ तैयार अमेरिकन टी और पौष्टिक हेल्दी ब्रेकफास्ट शेक के साथ अपने दिन की ऊर्जावान शुरुआत करें।',
      objectivesEn: [
        'Morning Session: 6:30 AM – 9:00 AM | Evening Session: 4:00 PM – 7:00 PM',
        'Hygienic preparation and warm community seating',
        'Available as daily club visits or trial wellness passes',
      ],
      objectivesHi: [
        'सुबह का सत्र: 6:30 AM – 9:00 AM | शाम का सत्र: 4:00 PM – 7:00 PM',
        'स्वच्छ तैयारी और मिलनसार सामुदायिक वातावरण',
        'दैनिक विजिट या वेलनेस ट्रायल पैक के रूप में उपलब्ध',
      ],
      suitableForEn: 'Working professionals, homemakers, seniors, and students in Saharsa.',
      suitableForHi: 'सहरसा के कामकाजी लोग, गृहिणियां, वरिष्ठ नागरिक और छात्र।',
      faqs: [],
      image: UPLOADED_ASSETS.beverageStation,
      iconName: 'Coffee',
      published: true,
      featured: true,
    },
    {
      id: 'srv-nutrition-guidance',
      slug: 'nutrition-guidance',
      titleEn: 'Nutrition Guidance & Diet Counseling',
      titleHi: 'डाइट और न्यूट्रिशन काउंसलिंग',
      shortDescEn:
        'One-on-one personalized diet charts, hydration planning, and daily nutrition coaching for men, women, and kids.',
      shortDescHi:
        'पुरुषों, महिलाओं और बच्चों के लिए व्यक्तिगत डाइट चार्ट, हाइड्रेशन प्लान और दैनिक पोषण परामर्श।',
      fullDescEn:
        'Good nutrition changes lives. Our coaches review your daily schedule, meal preferences, and wellness goals to create a practical, easy-to-follow nutrition routine.',
      fullDescHi:
        'अच्छा पोषण जीवन बदल देता है। हमारे कोच आपकी दिनचर्या, भोजन की पसंद और लक्ष्यों को समझकर एक व्यावहारिक पोषण योजना बनाते हैं।',
      objectivesEn: [
        'Personal attention and ongoing coach follow-up',
        'Balanced macro & micronutrient education',
        'Practical Indian home-food alignment',
      ],
      objectivesHi: [
        'व्यक्तिगत ध्यान और नियमित कोच फॉलो-अप',
        'संतुलित प्रोटीन, फाइबर और पोषक तत्वों की समझ',
        'भारतीय घरेलू भोजन के साथ सरल तालमेल',
      ],
      suitableForEn: 'All age groups — men, women, and kids.',
      suitableForHi: 'सभी आयु वर्ग — पुरुष, महिला और बच्चे।',
      faqs: [],
      image: UPLOADED_ASSETS.speakerSession,
      iconName: 'Apple',
      published: true,
      featured: false,
    },
    {
      id: 'srv-healthy-lifestyle',
      slug: 'healthy-lifestyle-support',
      titleEn: 'Healthy Lifestyle Support',
      titleHi: 'स्वस्थ जीवनशैली सपोर्ट',
      shortDescEn:
        'Supportive community sessions focusing on sleep hygiene, daily hydration, immunity habits, digestion, skin & hair nutrition, and energy.',
      shortDescHi:
        'नींद, पानी, इम्यूनिटी, पाचन, त्वचा-बालों के पोषण और दैनिक ऊर्जा के लिए सकारात्मक जीवनशैली मार्गदर्शन।',
      fullDescEn:
        'True wellness is built day by day. Join our Saharsa wellness community to build consistent habits around hydration, restful sleep, movement, and mindful eating.',
      fullDescHi:
        'सच्चा स्वास्थ्य रोजमर्रा की अच्छी आदतों से बनता है। हाइड्रेशन, अच्छी नींद, व्यायाम और सही खान-पान की आदतें अपनाने के लिए हमारे समुदाय से जुड़ें।',
      objectivesEn: [
        'Daily habit check-ins and community wellness talks',
        'Holistic focus across energy, digestion, and immunity habits',
        'Family-friendly morning and evening center timings',
      ],
      objectivesHi: [
        'दैनिक आदतों की समीक्षा और सामुदायिक वेलनेस सत्र',
        'ऊर्जा, पाचन और इम्यूनिटी के लिए समग्र पोषण जागरूकता',
        'परिवार के सभी सदस्यों के लिए अनुकूल सुबह और शाम के सत्र',
      ],
      suitableForEn: 'Families and individuals seeking consistent healthy routines.',
      suitableForHi: 'वे परिवार और व्यक्ति जो नियमित स्वस्थ जीवनशैली अपनाना चाहते हैं।',
      faqs: [],
      image: UPLOADED_ASSETS.femaleCoachPortrait,
      iconName: 'Sparkles',
      published: true,
      featured: false,
    },
  ],
  programs: [
    {
      id: 'prog-weight-loss',
      slug: 'weight-loss-program',
      titleEn: 'Weight Loss Program',
      titleHi: 'वजन घटाने का कार्यक्रम',
      overviewEn:
        'A guided nutrition and lifestyle program focused on steady, healthy weight reduction through balanced meals, daily hydration, and supportive coaching.',
      overviewHi:
        'संतुलित भोजन, सही हाइड्रेशन और नियमित कोचिंग के माध्यम से स्वस्थ तरीके से वजन कम करने का संरचित कार्यक्रम।',
      objectivesEn: [
        'Build calorie-conscious meal habits without skipping nutrition',
        'Track weekly BMI and body composition progress',
        'Stay motivated through morning or evening community sessions',
      ],
      objectivesHi: [
        'बिना पोषण कम किए संतुलित कैलोरी की आदत विकसित करना',
        'साप्ताहिक BMI और बॉडी कंपोजीशन की प्रगति देखना',
        'सुबह या शाम के सत्रों से प्रेरित रहना',
      ],
      audienceEn: 'Adults seeking structured, coach-guided weight loss support.',
      audienceHi: 'वे वयस्क जो कोच के मार्गदर्शन में वजन कम करना चाहते हैं।',
      processEn: [
        'Initial Wellness Checkup (BMI, Fat%, BP)',
        'Personalized Nutrition & Hydration Plan',
        'Regular Follow-Up & Community Support',
      ],
      processHi: [
        'प्रारंभिक वेलनेस चेकअप (BMI, फैट%, BP)',
        'व्यक्तिगत पोषण और हाइड्रेशन योजना',
        'नियमित फॉलो-अप और सामुदायिक सहयोग',
      ],
      image: UPLOADED_ASSETS.maleCoachWriting,
      published: true,
    },
    {
      id: 'prog-weight-gain',
      slug: 'weight-gain-program',
      titleEn: 'Weight Gain Program',
      titleHi: 'वजन बढ़ाने का कार्यक्रम',
      overviewEn:
        'Nourishing calorie-surplus guidance paired with protein-rich nutrition and light strength routines to support healthy weight gain.',
      overviewHi:
        'प्रोटीन युक्त पोषण और हल्के व्यायाम के साथ स्वस्थ तरीके से वजन और शारीरिक शक्ति बढ़ाने का कार्यक्रम।',
      objectivesEn: [
        'Improve daily protein and nutrient absorption',
        'Establish consistent meal timing and healthy snacking',
        'Support healthy stamina and muscle tone',
      ],
      objectivesHi: [
        'दैनिक प्रोटीन और पोषक तत्वों का सेवन बेहतर बनाना',
        'नियमित भोजन और पौष्टिक नाश्ते की आदत डालना',
        'शारीरिक शक्ति और स्टेमिना को बढ़ाना',
      ],
      audienceEn: 'Underweight individuals and young adults looking to build healthy mass.',
      audienceHi: 'कम वजन वाले व्यक्ति जो स्वस्थ रूप से वजन बढ़ाना चाहते हैं।',
      processEn: [
        'Body Composition Assessment',
        'Customized Nutrient-Dense Meal Rhythm',
        'Weekly Coach Progress Check-In',
      ],
      processHi: [
        'बॉडी कंपोजीशन मूल्यांकन',
        'पोषक तत्वों से भरपूर भोजन योजना',
        'साप्ताहिक कोच समीक्षा',
      ],
      image: UPLOADED_ASSETS.femaleCoachWriting,
      published: true,
    },
    {
      id: 'prog-weight-management',
      slug: 'healthy-weight-management',
      titleEn: 'Healthy Weight Management',
      titleHi: 'स्वस्थ वजन प्रबंधन कार्यक्रम',
      overviewEn:
        'Ideal for individuals who want to maintain their fitness balance, prevent weight fluctuations, and keep daily nutrition consistent.',
      overviewHi:
        'उन लोगों के लिए जो अपना आदर्श वजन बनाए रखना चाहते हैं और रोजमर्रा के पोषण को संतुलित रखना चाहते हैं।',
      objectivesEn: [
        'Maintain healthy BMI and energy stability',
        'Adopt our 80% Nutrition + 20% Exercise lifestyle',
        'Participate in regular wellness checkups',
      ],
      objectivesHi: [
        'स्वस्थ BMI और दैनिक ऊर्जा का संतुलन बनाए रखना',
        '80% पोषण + 20% व्यायाम की जीवनशैली अपनाना',
        'नियमित वेलनेस चेकअप में भाग लेना',
      ],
      audienceEn: 'Men and women focused on long-term weight stability.',
      audienceHi: 'लंबे समय तक स्वस्थ वजन बनाए रखने के इच्छुक पुरुष व महिलाएं।',
      processEn: [
        'Lifestyle & Eating Habit Review',
        'Balanced Breakfast & Hydration Routine',
        'Monthly Body Metrics Review',
      ],
      processHi: [
        'जीवनशैली और खान-पान की समीक्षा',
        'संतुलित नाश्ता और हाइड्रेशन दिनचर्या',
        'मासिक शारीरिक मापदंड समीक्षा',
      ],
      image: UPLOADED_ASSETS.communityClubBanner,
      published: true,
    },
    {
      id: 'prog-fitness',
      slug: 'fitness-active-lifestyle',
      titleEn: 'Fitness & Active Lifestyle',
      titleHi: 'फिटनेस और सक्रिय जीवनशैली',
      overviewEn:
        'Designed around yoga, daily movement, stamina building, and proper pre/post-workout nutrition for active men, women, and youth.',
      overviewHi:
        'योगा, दैनिक व्यायाम, स्टेमिना विकास और वर्कआउट के बाद सही पोषण पर आधारित सक्रिय जीवनशैली कार्यक्रम।',
      objectivesEn: [
        'Improve stamina, flexibility, and daily activity levels',
        'Support muscle recovery with balanced protein',
        'Build an enjoyable fitness habit with peers',
      ],
      objectivesHi: [
        'स्टेमिना, लचीलापन और दैनिक सक्रियता बढ़ाना',
        'उचित प्रोटीन के साथ मांसपेशियों की रिकवरी',
        'समुदाय के साथ आनंददायक फिटनेस दिनचर्या',
      ],
      audienceEn: 'Youth, adults, and active seniors aiming for stronger stamina.',
      audienceHi: 'युवा, वयस्क और सक्रिय वरिष्ठ नागरिक।',
      processEn: [
        'Fitness Baseline & Goal Setting',
        '80/20 Nutrition & Activity Routine',
        'Guided Morning/Evening Sessions',
      ],
      processHi: [
        'फिटनेस आधार रेखा और लक्ष्य निर्धारण',
        '80/20 पोषण और गतिविधि योजना',
        'सुबह/शाम निर्देशित सत्र',
      ],
      image: UPLOADED_ASSETS.fitnessFlipchartPortrait,
      published: true,
    },
    {
      id: 'prog-nutrition',
      slug: 'healthy-nutrition',
      titleEn: 'Healthy Nutrition & Morning Club',
      titleHi: 'स्वस्थ पोषण और मॉर्निंग क्लब',
      overviewEn:
        'Start your mornings right with balanced breakfast shakes, American Tea, hydration habits, and practical nutrition education.',
      overviewHi:
        'संतुलित ब्रेकफास्ट शेक, अमेरिकन टी और व्यावहारिक पोषण शिक्षा के साथ अपने दिन की सही शुरुआत।',
      objectivesEn: [
        'Replace skipped or heavy fried breakfasts with balanced nutrition',
        'Learn portion balance and micronutrient importance',
        'Enjoy freshly prepared center beverages',
      ],
      objectivesHi: [
        'असंतुलित नाश्ते की जगह पौष्टिक ब्रेकफास्ट अपनाना',
        'संतुलित मात्रा और पोषक तत्वों का महत्व समझना',
        'केंद्र पर ताज़ा तैयार पेय का आनंद लेना',
      ],
      audienceEn: 'Busy families, professionals, and students in Saharsa.',
      audienceHi: 'सहरसा के व्यस्त परिवार, कामकाजी लोग और छात्र।',
      processEn: [
        'Visit Morning (6–9 AM) or Evening (4–7 PM) Session',
        'Experience Healthy Breakfast & American Tea',
        'Receive Personalized Daily Guidance',
      ],
      processHi: [
        'सुबह (6–9 AM) या शाम (4–7 PM) सत्र में आएं',
        'हेल्दी ब्रेकफास्ट और अमेरिकन टी का अनुभव करें',
        'व्यक्तिगत दैनिक मार्गदर्शन प्राप्त करें',
      ],
      image: UPLOADED_ASSETS.beverageStation,
      published: true,
    },
    {
      id: 'prog-general-wellness',
      slug: 'general-wellness',
      titleEn: 'General Wellness for All Ages',
      titleHi: 'सभी उम्र के लिए समग्र वेलनेस',
      overviewEn:
        'Family-oriented wellness awareness supporting daily energy, digestive comfort, immunity habits, and healthy aging for men, women, and kids.',
      overviewHi:
        'पुरुषों, महिलाओं और बच्चों के लिए ऊर्जा, पाचन, इम्यूनिटी और स्वस्थ जीवनशैली पर केंद्रित पारिवारिक वेलनेस कार्यक्रम।',
      objectivesEn: [
        'Foster mindful eating across the entire family',
        'Support everyday vitality, digestion, and hydration',
        'Periodic wellness screenings at our Saharsa center',
      ],
      objectivesHi: [
        'पूरे परिवार में सही खान-पान की आदतें विकसित करना',
        'दैनिक ऊर्जा, पाचन और हाइड्रेशन में सहयोग',
        'केंद्र पर समय-समय पर वेलनेस जांच',
      ],
      audienceEn: 'Men, women, seniors, and kids (with parent guidance).',
      audienceHi: 'पुरुष, महिलाएं, वरिष्ठ नागरिक और बच्चे।',
      processEn: [
        'Family Wellness Consultation',
        'Simple Daily Nutrition & Hydration Goals',
        'Ongoing Coach Support',
      ],
      processHi: [
        'पारिवारिक वेलनेस परामर्श',
        'सरल दैनिक पोषण और हाइड्रेशन लक्ष्य',
        'निरंतर कोच सहयोग',
      ],
      image: UPLOADED_ASSETS.speakerSession,
      published: true,
    },
  ],
  products: [
    {
      id: 'prod-healthy-shake',
      slug: 'healthy-meal-shake',
      nameEn: 'Balanced Nutrition Meal Shake',
      nameHi: 'संतुलित न्यूट्रिशन मील शेक',
      category: 'Healthy Breakfast',
      descriptionEn:
        'Prepared fresh during our morning and evening wellness club sessions as a nutrient-dense, portion-controlled meal option (seen on our center nutrition posters).',
      descriptionHi:
        'हमारे सुबह और शाम के वेलनेस क्लब सत्रों में ताज़ा तैयार होने वाला संतुलित पोषक मील शेक।',
      highlightsEn: [
        '100% original nutrition products sourced through authorized Independent Associate channels',
        'Served fresh at our Shivpuri Dhala center',
        'Guided portion and flavor options based on your goals',
      ],
      highlightsHi: [
        'अधिकृत चैनल से 100% ओरिजिनल न्यूट्रिशन प्रोडक्ट्स',
        'शिवपुरी ढाला केंद्र पर ताज़ा तैयार',
        'आपके लक्ष्य के अनुसार सही मार्गदर्शन',
      ],
      servingNoteEn: 'Available at the center during Morning (6–9 AM) and Evening (4–7 PM) sessions.',
      servingNoteHi: 'सुबह (6–9 AM) और शाम (4–7 PM) के सत्रों में केंद्र पर उपलब्ध।',
      image: UPLOADED_ASSETS.communityClubBanner,
      published: true,
    },
    {
      id: 'prod-american-tea',
      slug: 'refreshing-american-tea',
      nameEn: 'Refreshing American Tea',
      nameHi: 'ताज़गी भरी अमेरिकन टी',
      category: 'American Tea & Beverages',
      descriptionEn:
        'Our signature warm herbal beverage served at Bhawna Wellness Center to help you feel refreshed and hydrated at the start of your wellness session.',
      descriptionHi:
        'भावना वेलनेस सेंटर पर परोसा जाने वाला विशेष गुनगुना पेय जो सत्र की शुरुआत में ताज़गी और हाइड्रेशन का अनुभव कराता है।',
      highlightsEn: [
        'Prepared hygienically at our center beverage station',
        'Low-calorie warm refreshment alternative to sugary milk tea',
        'Paired with Healthy Breakfast or available individually',
      ],
      highlightsHi: [
        'स्वच्छ बेवरेज स्टेशन पर ताज़ा तैयार',
        'मीठी दूध वाली चाय का हल्का और ताज़गी भरा विकल्प',
        'हेल्दी ब्रेकफास्ट के साथ या अलग से उपलब्ध',
      ],
      servingNoteEn: 'Served hot during Morning & Evening sessions. Enquire on WhatsApp for center pass options.',
      servingNoteHi: 'सुबह और शाम के सत्रों में गरम परोसी जाती है। जानकारी के लिए व्हाट्सएप करें।',
      image: UPLOADED_ASSETS.americanTeaPoster,
      published: true,
    },
    {
      id: 'prod-trial-pack',
      slug: 'wellness-trial-pack-899',
      nameEn: 'Wellness Center Trial Pack',
      nameHi: 'वेलनेस सेंटर ट्रायल पैक',
      category: 'Trial & Starter Packs',
      descriptionEn:
        'Introductory center trial experience as displayed on our center banner ("सिर्फ ₹899/- में"), designed for new visitors in Saharsa to experience our Healthy Breakfast, American Tea, and wellness guidance.',
      descriptionHi:
        'नए आगंतुकों के लिए विशेष ट्रायल पैक (केंद्र बैनर अनुसार सिर्फ ₹899/- में), जिसमें हेल्दी ब्रेकफास्ट, अमेरिकन टी और वेलनेस मार्गदर्शन का अनुभव शामिल है।',
      highlightsEn: [
        'Introductory experience at Shivpuri Dhala center',
        'Includes baseline BMI & wellness checkup orientation',
        'Personalized coach guidance during your trial visits',
      ],
      highlightsHi: [
        'शिवपुरी ढाला केंद्र पर प्रारंभिक वेलनेस अनुभव',
        'BMI और सामान्य वेलनेस चेकअप की जानकारी शामिल',
        'ट्रायल के दौरान कोच का व्यक्तिगत मार्गदर्शन',
      ],
      servingNoteEn: 'Contact us on WhatsApp or visit the center to confirm current trial pass inclusions.',
      servingNoteHi: 'ट्रायल पैक के विवरण और समय के लिए व्हाट्सएप पर संपर्क करें या केंद्र आएं।',
      price: '₹899',
      image: UPLOADED_ASSETS.beverageStation,
      published: true,
    },
  ],
  media: [
    {
      id: 'med-1',
      url: UPLOADED_ASSETS.communityClubBanner,
      captionEn: 'Morning community nutrition club session at Bhawna Wellness Center, Shivpuri Dhala, Saharsa',
      captionHi: 'भावना वेलनेस सेंटर, शिवपुरी ढाला, सहरसा में सामुदायिक पोषण सत्र',
      altText: 'Community members enjoying healthy shakes at Bhawna Wellness Center Saharsa with center banner',
      category: 'Wellness Center',
      placement: 'Hero & Community Section',
      aspectRatio: '4:3',
      published: true,
      order: 1,
    },
    {
      id: 'med-2',
      url: UPLOADED_ASSETS.speakerSession,
      captionEn: 'Interactive wellness & nutrition education session at the center',
      captionHi: 'केंद्र पर संवादात्मक वेलनेस और पोषण जागरूकता सत्र',
      altText: 'Wellness coach speaking on microphone in front of Bhawna Wellness Center Saharsa banner',
      category: 'Wellness Events',
      placement: 'About Us & Wellness Events',
      aspectRatio: '4:3',
      published: true,
      order: 2,
    },
    {
      id: 'med-3',
      url: UPLOADED_ASSETS.americanTeaPoster,
      captionEn: 'American Tea & service timings display at Shivpuri Dhala center',
      captionHi: 'शिवपुरी ढाला केंद्र पर अमेरिकन टी और सेवा समय बोर्ड',
      altText: 'Team member with American Tea cup and Bhawna Wellness Center service poster',
      category: 'American Tea',
      placement: 'Healthy Breakfast & American Tea',
      aspectRatio: '4:3',
      published: true,
      order: 3,
    },
    {
      id: 'med-4',
      url: UPLOADED_ASSETS.beverageStation,
      captionEn: 'Hygienic healthy breakfast & American Tea serving station',
      captionHi: 'स्वच्छ हेल्दी ब्रेकफास्ट और अमेरिकन टी सर्विंग स्टेशन',
      altText: 'Hygienic beverage preparation station with gloves and stainless dispenser at Bhawna Wellness Center',
      category: 'Healthy Breakfast',
      placement: 'Healthy Breakfast & American Tea',
      aspectRatio: '4:3',
      published: true,
      order: 4,
    },
    {
      id: 'med-5',
      url: UPLOADED_ASSETS.maleCoachWriting,
      captionEn: 'Personalized nutrition & diet planning at the consultation desk',
      captionHi: 'परामर्श डेस्क पर व्यक्तिगत पोषण और डाइट प्लानिंग',
      altText: 'Male wellness coach preparing personalized nutrition plan with 80% nutrition 20% exercise chart',
      category: 'Interior',
      placement: 'Services & Consultation Process',
      aspectRatio: '4:3',
      published: true,
      order: 5,
    },
    {
      id: 'med-6',
      url: UPLOADED_ASSETS.femaleCoachWriting,
      captionEn: 'Dedicated progress tracking & member consultation',
      captionHi: 'सदस्यों की प्रगति की समीक्षा और व्यक्तिगत परामर्श',
      altText: 'Senior female wellness coach writing member nutrition records at consultation desk',
      category: 'Interior',
      placement: 'Services & About Us',
      aspectRatio: '4:3',
      published: true,
      order: 6,
    },
    {
      id: 'med-7',
      url: UPLOADED_ASSETS.maleCoachPortrait,
      captionEn: 'Wellness & Nutrition Coach at Bhawna Wellness Center, Saharsa',
      captionHi: 'भावना वेलनेस सेंटर, सहरसा के वेलनेस एवं न्यूट्रिशन कोच',
      altText: 'Male wellness coach seated at consultation desk at Bhawna Wellness Center',
      category: 'Team',
      placement: 'Meet Our Team',
      aspectRatio: '4:3',
      published: true,
      order: 7,
    },
    {
      id: 'med-8',
      url: UPLOADED_ASSETS.femaleCoachPortrait,
      captionEn: 'Senior Wellness Coach at Bhawna Wellness Center, Saharsa',
      captionHi: 'भावना वेलनेस सेंटर, सहरसा की वरिष्ठ वेलनेस कोच',
      altText: 'Female wellness coach seated at consultation desk at Bhawna Wellness Center',
      category: 'Team',
      placement: 'Meet Our Team',
      aspectRatio: '4:3',
      published: true,
      order: 8,
    },
    {
      id: 'med-9',
      url: UPLOADED_ASSETS.fitnessFlipchartPortrait,
      captionEn: 'Our Core Rule: 80% Nutritious Meal + 20% Exercise = 100% Fitness',
      captionHi: 'हमारा मूल मंत्र: 80% पौष्टिक आहार + 20% व्यायाम = 100% फिटनेस',
      altText: 'Team associate beside 80 percent nutritious meal and 20 percent exercise fitness chart',
      category: 'Fitness Activities',
      placement: 'Wellness Programs & Philosophy',
      aspectRatio: '3:4',
      published: true,
      order: 9,
    },
  ],
  reviews: [],
  transformations: [],
  blogPosts: [
    {
      id: 'blog-1',
      slug: '80-percent-nutrition-20-percent-exercise-rule',
      titleEn: 'Understanding the 80% Nutrition + 20% Exercise Wellness Balance',
      titleHi: '80% पोषण + 20% व्यायाम: स्वस्थ जीवनशैली का संतुलन कैसे बनाएं',
      excerptEn:
        'Why daily food quality, adequate protein, and hydration work hand-in-hand with regular physical activity for sustainable weight management.',
      excerptHi:
        'टिकाऊ वजन प्रबंधन और दैनिक ऊर्जा के लिए संतुलित आहार, प्रोटीन और नियमित व्यायाम का सही तालमेल क्यों जरूरी है।',
      contentEn: [
        'Many people start their fitness journey by focusing only on intense workouts while overlooking everyday meals, hydration, and meal timing. At Bhawna Wellness Center in Saharsa, we emphasize a practical balance: 80% nutritious daily eating habits and 20% consistent physical activity.',
        'A balanced Indian day starts with a nourishing breakfast instead of skipping the morning meal or relying on deep-fried snacks and overly sweetened tea. Combining quality protein, fiber-rich foods, and sufficient water helps keep energy steadier throughout the day.',
        'Whether your goal is healthy weight loss, weight gain, or active living, consistent small improvements every week are far safer and more sustainable than short-term extreme diets.',
      ],
      contentHi: [
        'अक्सर लोग फिटनेस की शुरुआत सिर्फ कठिन व्यायाम से करते हैं और रोजमर्रा के पोषण, पानी की मात्रा तथा भोजन के समय को अनदेखा कर देते हैं। भावना वेलनेस सेंटर, सहरसा में हम 80% पौष्टिक आहार और 20% नियमित व्यायाम के संतुलन पर जोर देते हैं।',
        'सुबह का नाश्ता छोड़ने या अत्यधिक तले-भुने और मीठे खाद्य पदार्थों के बजाय प्रोटीन और फाइबर युक्त संतुलित नाश्ता पूरे दिन ऊर्जा बनाए रखने में मदद करता है।',
        'चाहे आपका लक्ष्य वजन घटाना हो, बढ़ाना हो या फिट रहना हो—छोटी-छोटी नियमित अच्छी आदतें ही लंबे समय तक सकारात्मक बदलाव लाती हैं।',
      ],
      category: 'Nutrition',
      coverImage: UPLOADED_ASSETS.fitnessFlipchartPortrait,
      publishedAt: '2026-11-28',
      readMinutes: 4,
      featured: true,
      published: true,
    },
    {
      id: 'blog-2',
      slug: 'healthy-morning-routine-in-saharsa',
      titleEn: 'Building a Consistent Healthy Breakfast & Hydration Routine',
      titleHi: 'सुबह के स्वस्थ नाश्ते और हाइड्रेशन की नियमित आदत कैसे बनाएं',
      excerptEn:
        'Simple morning habits—starting with hydration, warm herbal refreshment, and a protein-balanced breakfast—to support daily focus and digestion.',
      excerptHi:
        'सुबह उठकर पर्याप्त पानी, गुनगुना हर्बल पेय और प्रोटीन युक्त नाश्ते से पाचन और दिनभर की स्फूर्ति कैसे बेहतर रहती है।',
      contentEn: [
        'What you consume in the first two hours after waking up often shapes your energy and cravings for the rest of the day. Starting with plain water helps rehydrate the body after sleep.',
        'Replacing heavy, sugar-laden morning beverages with lighter refreshments like American Tea alongside a balanced protein and micronutrient meal helps avoid mid-morning sluggishness.',
        'Our morning sessions from 6:30 AM to 9:00 AM at Shivpuri Dhala offer a welcoming community space to build this routine consistently.',
      ],
      contentHi: [
        'सुबह जागने के शुरुआती दो घंटों में आप क्या लेते हैं, यह आपके पूरे दिन की ऊर्जा और भूख के पैटर्न को प्रभावित करता है। रात की नींद के बाद सादा पानी शरीर को हाइड्रेट करने में मदद करता है।',
        'अधिक चीनी वाली चाय और भारी नाश्ते के स्थान पर अमेरिकन टी और संतुलित प्रोटीन युक्त नाश्ता दिनभर हल्कापन और स्फूर्ति बनाए रखने में सहायक होता है।',
        'शिवपुरी ढाला स्थित हमारे केंद्र में सुबह 6:30 से 9:00 बजे तक सामुदायिक सत्र आपको इस आदत को नियमित रखने में मदद करते हैं।',
      ],
      category: 'Healthy Habits',
      coverImage: UPLOADED_ASSETS.americanTeaPoster,
      publishedAt: '2026-11-25',
      readMinutes: 3,
      featured: false,
      published: true,
    },
    {
      id: 'blog-3',
      slug: 'understanding-bmi-and-body-composition',
      titleEn: 'Why BMI, Body Fat %, and Regular Wellness Check-Ins Matter',
      titleHi: 'BMI, बॉडी फैट प्रतिशत और नियमित वेलनेस चेकअप क्यों महत्वपूर्ण हैं',
      excerptEn:
        'Looking beyond the weighing scale: how tracking BMI, body fat percentage, and hydration offers a clearer picture of everyday wellness.',
      excerptHi:
        'सिर्फ वजन तौलने से आगे बढ़कर BMI, बॉडी फैट प्रतिशत और हाइड्रेशन को समझना क्यों जरूरी है।',
      contentEn: [
        'A standard weighing scale only shows total body weight—it does not distinguish between muscle, water, and body fat. Tracking Body Mass Index (BMI) alongside body fat percentage and waist measurements gives a much clearer view of wellness trends over time.',
        'At Bhawna Wellness Center, our center wellness checkups include BMI, body fat percentage estimation, and blood pressure checks as supportive awareness tools for your nutrition plan.',
        'Remember that general wellness measurements are educational guides and never replace clinical evaluation by a qualified doctor.',
      ],
      contentHi: [
        'सामान्य तौल मशीन केवल कुल वजन बताती है—यह मांसपेशियों, पानी और फैट के अंतर को नहीं दिखाती। BMI के साथ बॉडी फैट प्रतिशत और कमर की माप पर ध्यान देने से सही दिशा मिलती है।',
        'भावना वेलनेस सेंटर में BMI, बॉडी फैट% और ब्लड प्रेशर की सामान्य जांच आपके पोषण मार्गदर्शन को बेहतर बनाने के लिए की जाती है।',
        'ध्यान रखें कि ये सामान्य वेलनेस माप जागरूकता के लिए हैं और किसी योग्य चिकित्सक की सलाह का स्थान नहीं लेते।',
      ],
      category: 'Weight Management',
      coverImage: UPLOADED_ASSETS.maleCoachWriting,
      publishedAt: '2026-11-20',
      readMinutes: 4,
      featured: false,
      published: true,
    },
  ],
  faqs: [
    {
      id: 'faq-1',
      questionEn: 'Where is Bhawna Wellness Center located in Saharsa?',
      questionHi: 'सहरसा में भावना वेलनेस सेंटर कहाँ स्थित है?',
      answerEn: 'We are located at Shivpuri Dhala, Saharsa, Bihar – 852201, India.',
      answerHi: 'हमारा केंद्र शिवपुरी ढाला, सहरसा, बिहार – 852201 में स्थित है।',
      category: 'Location & Timings',
      published: true,
    },
    {
      id: 'faq-2',
      questionEn: 'What are the center opening hours?',
      questionHi: 'वेलनेस सेंटर खुलने का समय क्या है?',
      answerEn:
        'We operate in two daily sessions: Morning Session from 6:30 AM to 9:00 AM, and Evening Session from 4:00 PM to 7:00 PM.',
      answerHi:
        'हमारा केंद्र दो सत्रों में खुलता है: सुबह का सत्र 6:30 AM से 9:00 AM तक, और शाम का सत्र 4:00 PM से 7:00 PM तक।',
      category: 'Location & Timings',
      published: true,
    },
    {
      id: 'faq-3',
      questionEn: 'Who can join the wellness programs?',
      questionHi: 'वेलनेस कार्यक्रमों में कौन शामिल हो सकता है?',
      answerEn:
        'Our wellness guidance and community sessions welcome all age groups — men, women, and kids (with parent/guardian guidance).',
      answerHi:
        'हमारे केंद्र पर सभी आयु वर्ग — पुरुष, महिलाएं और बच्चे (अभिभावकों के मार्गदर्शन में) शामिल हो सकते हैं।',
      category: 'Programs',
      published: true,
    },
    {
      id: 'faq-4',
      questionEn: 'What is included in the center health checkup?',
      questionHi: 'केंद्र के हेल्थ चेकअप में क्या शामिल होता है?',
      answerEn:
        'As noted on our center service poster, we offer general wellness checks including BMI, body fat percentage, and blood pressure (BP) readings along with lifestyle counseling. These are wellness screenings, not medical diagnoses.',
      answerHi:
        'हमारे सेवा बोर्ड के अनुसार, केंद्र पर BMI, बॉडी फैट प्रतिशत और ब्लड प्रेशर (BP) की सामान्य वेलनेस जांच व डाइट परामर्श शामिल है। यह चिकित्सीय निदान नहीं है।',
      category: 'Services',
      published: true,
    },
    {
      id: 'faq-5',
      questionEn: 'How can I book a consultation or enquire about the ₹899 Trial Pack?',
      questionHi: 'मैं परामर्श कैसे बुक कर सकता हूँ या ₹899 ट्रायल पैक की जानकारी कैसे ले सकता हूँ?',
      answerEn:
        'You can submit the online consultation booking form on our website, message us directly on WhatsApp at +91 8084630340, or call +91 8084630340 / +91 9955177407.',
      answerHi:
        'आप वेबसाइट पर ऑनलाइन बुकिंग फॉर्म भर सकते हैं, +91 8084630340 पर व्हाट्सएप कर सकते हैं, या +91 8084630340 / +91 9955177407 पर कॉल कर सकते हैं।',
      category: 'Booking',
      published: true,
    },
    {
      id: 'faq-6',
      questionEn: 'What are Healthy Breakfast and American Tea sessions?',
      questionHi: 'हेल्दी ब्रेकफास्ट और अमेरिकन टी सत्र क्या हैं?',
      answerEn:
        'During morning and evening club hours, visitors can enjoy hygienically prepared nutritious meal shakes and warm American Tea while connecting with coaches and community members.',
      answerHi:
        'सुबह और शाम के सत्रों में सदस्य स्वच्छता से तैयार पौष्टिक शेक और गुनगुनी अमेरिकन टी का आनंद लेते हुए कोच से मार्गदर्शन प्राप्त करते हैं।',
      category: 'Nutrition',
      published: true,
    },
  ],
  offers: [
    {
      id: 'off-trial-899',
      titleEn: 'Wellness Trial Experience',
      titleHi: 'वेलनेस सेंटर ट्रायल पैक',
      subtitleEn: 'Experience Healthy Breakfast, American Tea & personal wellness checkup guidance',
      subtitleHi: 'हेल्दी ब्रेकफास्ट, अमेरिकन टी और व्यक्तिगत वेलनेस मार्गदर्शन का अनुभव लें',
      priceLabel: '₹899/-',
      detailsEn: [
        'Confirmed promotional trial rate displayed at Shivpuri Dhala center',
        'Includes orientation with BMI & body composition wellness check',
        'Morning (6–9 AM) or Evening (4–7 PM) session flexibility',
      ],
      detailsHi: [
        'शिवपुरी ढाला केंद्र बैनर पर प्रदर्शित ट्रायल पैक ("सिर्फ ₹899/- में")',
        'BMI और सामान्य वेलनेस चेकअप ओरिएंटेशन शामिल',
        'सुबह (6–9 AM) या शाम (4–7 PM) सत्र में सुविधा अनुसार आएं',
      ],
      image: UPLOADED_ASSETS.americanTeaPoster,
      published: true,
    },
  ],
};
