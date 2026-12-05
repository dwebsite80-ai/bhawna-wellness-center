import type { Language } from '../types/wellness';

export interface TranslationDict {
  nav: {
    home: string;
    about: string;
    services: string;
    programs: string;
    tools: string;
    gallery: string;
    contact: string;
    bookConsultation: string;
    allServices: string;
    breakfastTea: string;
    products: string;
    assessment: string;
    blog: string;
    faq: string;
  };
  topbar: {
    morning: string;
    evening: string;
    whatsapp: string;
    call: string;
  };
  hero: {
    startJourney: string;
    exploreServices: string;
    chatWhatsApp: string;
    morningLabel: string;
    eveningLabel: string;
    allAgesLabel: string;
  };
  sections: {
    focusHeading: string;
    focusSub: string;
    servicesHeading: string;
    servicesSub: string;
    aboutHeading: string;
    aboutSub: string;
    programsHeading: string;
    programsSub: string;
    toolsHeading: string;
    toolsSub: string;
    assessmentHeading: string;
    assessmentSub: string;
    breakfastHeading: string;
    breakfastSub: string;
    productsHeading: string;
    productsSub: string;
    journeyHeading: string;
    journeySub: string;
    galleryHeading: string;
    gallerySub: string;
    blogHeading: string;
    blogSub: string;
    faqHeading: string;
    faqSub: string;
    contactHeading: string;
    contactSub: string;
    finalCtaHeading: string;
    finalCtaSub: string;
  };
  actions: {
    exploreService: string;
    enquireWhatsApp: string;
    bookNow: string;
    callNow: string;
    getDirections: string;
    visitCenter: string;
    checkBmi: string;
    explorePrograms: string;
    learnMore: string;
    viewAll: string;
    reset: string;
    calculate: string;
    submit: string;
    copyMessage: string;
    copyNumber: string;
    copied: string;
    openWhatsApp: string;
    previous: string;
    next: string;
  };
  focusAreas: Array<{
    key: string;
    title: string;
    desc: string;
  }>;
  whyChooseUs: Array<{
    title: string;
    desc: string;
  }>;
  journeySteps: Array<{
    step: string;
    title: string;
    desc: string;
  }>;
  booking: {
    title: string;
    subtitle: string;
    fullName: string;
    mobileNumber: string;
    preferredService: string;
    preferredDate: string;
    preferredTime: string;
    message: string;
    consent: string;
    submitBtn: string;
    submitting: string;
    storedSuccessTitle: string;
    storedSuccessDesc: string;
    whatsappPreviewTitle: string;
    whatsappPreviewHint: string;
    errorInvalidPhone: string;
    errorRequired: string;
    errorDate: string;
  };
  footer: {
    quickLinks: string;
    servicesLinks: string;
    toolsLinks: string;
    visitUs: string;
    privacy: string;
    terms: string;
    disclaimer: string;
    adminPortal: string;
    copyright: string;
  };
}

export const TRANSLATIONS: Record<Language, TranslationDict> = {
  en: {
    nav: {
      home: 'Home',
      about: 'About Us',
      services: 'Services',
      programs: 'Wellness Programs',
      tools: 'Health Tools',
      gallery: 'Gallery',
      contact: 'Contact Us',
      bookConsultation: 'Book Consultation',
      allServices: 'All Wellness Services',
      breakfastTea: 'Healthy Breakfast & American Tea',
      products: 'Nutrition Products',
      assessment: 'Wellness Assessment',
      blog: 'Wellness Blog',
      faq: 'FAQs',
    },
    topbar: {
      morning: 'Morning: 6:30 AM – 9:00 AM',
      evening: 'Evening: 4:00 PM – 7:00 PM',
      whatsapp: 'WhatsApp',
      call: 'Call',
    },
    hero: {
      startJourney: 'Start Your Wellness Journey',
      exploreServices: 'Explore Our Services',
      chatWhatsApp: 'Chat on WhatsApp',
      morningLabel: 'Morning Session',
      eveningLabel: 'Evening Session',
      allAgesLabel: 'All Age Groups',
    },
    sections: {
      focusHeading: 'Wellness Focus Areas',
      focusSub: 'Supportive nutrition and daily habits tailored around key areas of everyday well-being—without exaggerated claims.',
      servicesHeading: 'Complete Wellness for Every Lifestyle',
      servicesSub: 'Structured nutrition guidance, health checkup awareness, fitness support, and community wellness sessions in Saharsa.',
      aboutHeading: 'Your Partner in a Healthier Lifestyle',
      aboutSub: 'Rooted in Shivpuri Dhala, Saharsa with a simple rule displayed on our desk: 80% Nutritious Meal + 20% Exercise = 100% Fitness.',
      programsHeading: 'Guided Wellness Programs',
      programsSub: 'Choose a focus area and meet our coaches for a personalized routine suited to your age, schedule, and dietary preferences.',
      toolsHeading: 'Interactive Health & Fitness Tools',
      toolsSub: 'Run accurate wellness estimates locally in your browser. Calculator inputs are never stored by default.',
      assessmentHeading: 'Personalized Wellness Assessment',
      assessmentSub: 'Answer a quick 6-step lifestyle questionnaire to receive a general wellness summary and suggested next steps.',
      breakfastHeading: 'Refresh Your Body. Energize Your Day.',
      breakfastSub: 'Enjoy hygienically prepared Healthy Breakfast shakes and warm American Tea at our Shivpuri Dhala wellness club.',
      productsHeading: 'Nutrition & Club Offerings',
      productsSub: 'Authentic wellness offerings available at our center with personalized coach guidance.',
      journeyHeading: 'How Your Wellness Journey Works',
      journeySub: 'A clear, supportive process from your first center check-in to steady everyday habits.',
      galleryHeading: 'Inside Bhawna Wellness Center',
      gallerySub: 'Authentic moments from our Saharsa wellness community, consultation desk, and beverage station.',
      blogHeading: 'Evidence-Based Wellness Articles',
      blogSub: 'Practical reading on balanced nutrition, hydration, BMI awareness, and daily healthy habits.',
      faqHeading: 'Frequently Asked Questions',
      faqSub: 'Clear answers about our Saharsa center timings, wellness checkups, and consultation process.',
      contactHeading: 'Visit Bhawna Wellness Center, Saharsa',
      contactSub: 'Reach us by phone, WhatsApp, or walk in during morning and evening sessions at Shivpuri Dhala.',
      finalCtaHeading: 'Healthy Today, Better Tomorrow.',
      finalCtaSub: 'Book a friendly consultation or message us directly on WhatsApp to plan your first visit to Shivpuri Dhala, Saharsa.',
    },
    actions: {
      exploreService: 'Explore Service',
      enquireWhatsApp: 'Enquire on WhatsApp',
      bookNow: 'Book Consultation',
      callNow: 'Call Now',
      getDirections: 'Get Directions',
      visitCenter: 'Visit Our Center',
      checkBmi: 'Check Your BMI',
      explorePrograms: 'Explore Wellness Programs',
      learnMore: 'Learn More',
      viewAll: 'View All',
      reset: 'Reset',
      calculate: 'Calculate',
      submit: 'Submit Request',
      copyMessage: 'Copy Message',
      copyNumber: 'Copy Number',
      copied: 'Copied',
      openWhatsApp: 'Open in WhatsApp',
      previous: 'Previous',
      next: 'Next',
    },
    focusAreas: [
      {
        key: 'weight-management',
        title: 'Weight Management',
        desc: 'Balanced nutrition habits for healthy weight loss, gain, or maintenance.',
      },
      {
        key: 'body-building',
        title: 'Body Building',
        desc: 'Protein awareness and strength-oriented lifestyle support.',
      },
      {
        key: 'immunity',
        title: 'Immunity',
        desc: 'Daily micronutrient focus and consistent sleep & hydration routines.',
      },
      {
        key: 'digestion',
        title: 'Digestion',
        desc: 'Fiber-conscious meal timing and lighter breakfast habits.',
      },
      {
        key: 'skin-hair',
        title: 'Skin & Hair',
        desc: 'Inner nourishment through balanced hydration and essential nutrients.',
      },
      {
        key: 'energy',
        title: 'Energy',
        desc: 'Sustained everyday vitality through proper meals and active movement.',
      },
    ],
    whyChooseUs: [
      {
        title: 'Certified Nutrition & Wellness Support',
        desc: 'Structured, responsible guidance focused on everyday nutrition education.',
      },
      {
        title: 'Personal Attention & Guidance',
        desc: 'One-on-one consultations and consistent follow-up at our Saharsa center.',
      },
      {
        title: '100% Original Nutrition Products',
        desc: 'Authentic products sourced only through authorized Independent Associate channels.',
      },
      {
        title: 'Safe, Practical & Balanced Approach',
        desc: '80% Nutritious Meal + 20% Exercise without crash diets or extreme shortcuts.',
      },
      {
        title: 'Better Health, Better Lifestyle',
        desc: 'A welcoming community in Shivpuri Dhala for men, women, and families.',
      },
    ],
    journeySteps: [
      {
        step: '01',
        title: 'Visit or Book Consultation',
        desc: 'Schedule via our booking form or WhatsApp for Morning (6–9 AM) or Evening (4–7 PM) sessions.',
      },
      {
        step: '02',
        title: 'Wellness Checkup & Goal Review',
        desc: 'Get baseline BMI, body fat %, and BP readings while discussing your lifestyle and food habits.',
      },
      {
        step: '03',
        title: 'Personalized Nutrition Plan',
        desc: 'Receive practical guidance on Healthy Breakfast, American Tea, hydration, and home meals.',
      },
      {
        step: '04',
        title: 'Community Follow-Up',
        desc: 'Stay consistent with regular coach check-ins and supportive group sessions in Saharsa.',
      },
    ],
    booking: {
      title: 'Book Your Wellness Consultation',
      subtitle: 'Request a slot at our Shivpuri Dhala center or review your details to send directly via WhatsApp.',
      fullName: 'Full Name',
      mobileNumber: 'Mobile Number (10-digit Indian)',
      preferredService: 'Preferred Service',
      preferredDate: 'Preferred Date',
      preferredTime: 'Preferred Session / Time',
      message: 'Optional Message or Goal',
      consent: 'I consent to Bhawna Wellness Center using my contact details solely to coordinate my consultation request.',
      submitBtn: 'Submit Consultation Request',
      submitting: 'Submitting Request...',
      storedSuccessTitle: 'Appointment Request Received',
      storedSuccessDesc: 'Your consultation request has been saved with status Pending. You can also send a WhatsApp confirmation message below.',
      whatsappPreviewTitle: 'Review Your WhatsApp Enquiry Message',
      whatsappPreviewHint: 'Clicking below opens WhatsApp in a new tab with your message pre-filled. Please tap Send in WhatsApp.',
      errorInvalidPhone: 'Please enter a valid 10-digit Indian mobile number.',
      errorRequired: 'Please complete all required fields and accept the privacy consent.',
      errorDate: 'Please choose today or a future date.',
    },
    footer: {
      quickLinks: 'Quick Links',
      servicesLinks: 'Wellness Services',
      toolsLinks: 'Health Tools',
      visitUs: 'Visit Our Center',
      privacy: 'Privacy Policy',
      terms: 'Terms & Conditions',
      disclaimer: 'Health Disclaimer',
      adminPortal: 'Admin Dashboard',
      copyright: 'All rights reserved.',
    },
  },
  hi: {
    nav: {
      home: 'होम',
      about: 'हमारे बारे में',
      services: 'सेवाएं',
      programs: 'वेलनेस प्रोग्राम',
      tools: 'हेल्थ टूल्स',
      gallery: 'गैलरी',
      contact: 'संपर्क करें',
      bookConsultation: 'परामर्श बुक करें',
      allServices: 'सभी वेलनेस सेवाएं',
      breakfastTea: 'हेल्दी ब्रेकफास्ट और अमेरिकन टी',
      products: 'न्यूट्रिशन प्रोडक्ट्स',
      assessment: 'वेलनेस मूल्यांकन',
      blog: 'वेलनेस ब्लॉग',
      faq: 'सामान्य प्रश्न',
    },
    topbar: {
      morning: 'सुबह: 6:30 AM – 9:00 AM',
      evening: 'शाम: 4:00 PM – 7:00 PM',
      whatsapp: 'व्हाट्सएप',
      call: 'कॉल करें',
    },
    hero: {
      startJourney: 'स्वस्थ जीवन की शुरुआत करें',
      exploreServices: 'हमारी सेवाएं देखें',
      chatWhatsApp: 'व्हाट्सएप पर बात करें',
      morningLabel: 'सुबह का सत्र',
      eveningLabel: 'शाम का सत्र',
      allAgesLabel: 'सभी आयु वर्ग',
    },
    sections: {
      focusHeading: 'वेलनेस फोकस क्षेत्र',
      focusSub: 'दैनिक स्वास्थ्य और संतुलित आदतों के प्रमुख क्षेत्र — बिना किसी अतिरंजित या चिकित्सीय दावे के।',
      servicesHeading: 'हर जीवनशैली के लिए संपूर्ण वेलनेस',
      servicesSub: 'सहरसा में व्यक्तिगत पोषण मार्गदर्शन, हेल्थ चेकअप जागरूकता, फिटनेस सपोर्ट और सामुदायिक सत्र।',
      aboutHeading: 'स्वस्थ जीवनशैली में आपका विश्वसनीय साथी',
      aboutSub: 'शिवपुरी ढाला, सहरसा में हमारे सरल सिद्धांत पर आधारित: 80% पौष्टिक आहार + 20% व्यायाम = 100% फिटनेस।',
      programsHeading: 'निर्देशित वेलनेस कार्यक्रम',
      programsSub: 'अपना लक्ष्य चुनें और अपनी उम्र, दिनचर्या व खान-पान के अनुसार कोच से व्यक्तिगत मार्गदर्शन प्राप्त करें।',
      toolsHeading: 'इंटरैक्टिव हेल्थ और फिटनेस टूल्स',
      toolsSub: 'अपने ब्राउज़र में सटीक वेलनेस अनुमान जांचें। आपकी गणना की जानकारी कहीं सेव नहीं की जाती है।',
      assessmentHeading: 'व्यक्तिगत वेलनेस मूल्यांकन',
      assessmentSub: 'सामान्य वेलनेस सारांश और अगले सुझाव जानने के लिए 6 आसान प्रश्नों का उत्तर दें।',
      breakfastHeading: 'शरीर को तरोताजा करें, दिन को ऊर्जावान बनाएं।',
      breakfastSub: 'शिवपुरी ढाला स्थित हमारे केंद्र में स्वच्छता से तैयार हेल्दी ब्रेकफास्ट शेक और अमेरिकन टी का आनंद लें।',
      productsHeading: 'न्यूट्रिशन और केंद्र विकल्प',
      productsSub: 'व्यक्तिगत कोच मार्गदर्शन के साथ हमारे केंद्र पर उपलब्ध प्रामाणिक वेलनेस विकल्प।',
      journeyHeading: 'आपकी वेलनेस यात्रा कैसे शुरू होती है',
      journeySub: 'पहले चेक-इन से लेकर नियमित स्वस्थ आदतों तक एक सरल और सहयोगी प्रक्रिया।',
      galleryHeading: 'भावना वेलनेस सेंटर की झलकियाँ',
      gallerySub: 'हमारे सहरसा वेलनेस समुदाय, परामर्श डेस्क और बेवरेज स्टेशन के वास्तविक दृश्य।',
      blogHeading: 'प्रमाण-आधारित वेलनेस लेख',
      blogSub: 'संतुलित पोषण, हाइड्रेशन, BMI की समझ और स्वस्थ दैनिक आदतों पर उपयोगी जानकारी।',
      faqHeading: 'अक्सर पूछे जाने वाले प्रश्न',
      faqSub: 'सहरसा केंद्र के समय, वेलनेस चेकअप और परामर्श प्रक्रिया से जुड़े स्पष्ट उत्तर।',
      contactHeading: 'भावना वेलनेस सेंटर, सहरसा आएं',
      contactSub: 'सुबह और शाम के सत्रों में शिवपुरी ढाला केंद्र पर पधारें या फोन व व्हाट्सएप से जुड़ें।',
      finalCtaHeading: 'आज स्वस्थ जीवन अपनाएं, बेहतर कल पाएं।',
      finalCtaSub: 'परामर्श बुक करें या शिवपुरी ढाला, सहरसा केंद्र पर आने के लिए सीधे व्हाट्सएप पर संदेश भेजें।',
    },
    actions: {
      exploreService: 'सेवा देखें',
      enquireWhatsApp: 'व्हाट्सएप पर पूछें',
      bookNow: 'परामर्श बुक करें',
      callNow: 'अभी कॉल करें',
      getDirections: 'दिशा देखें (Maps)',
      visitCenter: 'केंद्र पर पधारें',
      checkBmi: 'अपना BMI जांचें',
      explorePrograms: 'कार्यक्रम देखें',
      learnMore: 'विस्तार से जानें',
      viewAll: 'सभी देखें',
      reset: 'रीसेट करें',
      calculate: 'गणना करें',
      submit: 'अनुरोध भेजें',
      copyMessage: 'संदेश कॉपी करें',
      copyNumber: 'नंबर कॉपी करें',
      copied: 'कॉपी हो गया',
      openWhatsApp: 'व्हाट्सएप खोलें',
      previous: 'पिछला',
      next: 'अगला',
    },
    focusAreas: [
      {
        key: 'weight-management',
        title: 'वजन प्रबंधन',
        desc: 'वजन घटाने, बढ़ाने या संतुलित रखने के लिए सही पोषण मार्गदर्शन।',
      },
      {
        key: 'body-building',
        title: 'बॉडी बिल्डिंग सपोर्ट',
        desc: 'प्रोटीन की समझ और शारीरिक मजबूती के लिए सक्रिय जीवनशैली सपोर्ट।',
      },
      {
        key: 'immunity',
        title: 'इम्यूनिटी',
        desc: 'दैनिक सूक्ष्म पोषक तत्वों, अच्छी नींद और हाइड्रेशन पर ध्यान।',
      },
      {
        key: 'digestion',
        title: 'पाचन स्वास्थ्य',
        desc: 'फाइबर युक्त भोजन और हल्के, संतुलित नाश्ते की आदतें।',
      },
      {
        key: 'skin-hair',
        title: 'त्वचा और बाल',
        desc: 'पर्याप्त पानी और संतुलित पोषण के माध्यम से आंतरिक देखभाल।',
      },
      {
        key: 'energy',
        title: 'दैनिक ऊर्जा',
        desc: 'नियमित भोजन और सक्रिय दिनचर्या से दिनभर स्फूर्ति।',
      },
    ],
    whyChooseUs: [
      {
        title: 'प्रमाणित न्यूट्रिशन और वेलनेस सपोर्ट',
        desc: 'दैनिक पोषण शिक्षा पर केंद्रित सुरक्षित और जिम्मेदार मार्गदर्शन।',
      },
      {
        title: 'व्यक्तिगत ध्यान और मार्गदर्शन',
        desc: 'सहरसा केंद्र पर एक-पर-एक परामर्श और नियमित फॉलो-अप।',
      },
      {
        title: '100% ओरिजिनल न्यूट्रिशन प्रोडक्ट्स',
        desc: 'अधिकृत इंडिपेंडेंट एसोसिएट चैनल के माध्यम से प्रामाणिक उत्पाद।',
      },
      {
        title: 'सुरक्षित, प्रभावी और वैज्ञानिक तरीका',
        desc: 'बिना क्रैश डाइट के 80% पौष्टिक आहार + 20% व्यायाम का संतुलन।',
      },
      {
        title: 'बेहतर हेल्थ, बेहतर लाइफस्टाइल',
        desc: 'शिवपुरी ढाला में पुरुषों, महिलाओं और परिवारों के लिए मिलनसार समुदाय।',
      },
    ],
    journeySteps: [
      {
        step: '01',
        title: 'केंद्र आएं या परामर्श बुक करें',
        desc: 'वेबसाइट फॉर्म या व्हाट्सएप द्वारा सुबह (6–9 AM) या शाम (4–7 PM) के लिए समय तय करें।',
      },
      {
        step: '02',
        title: 'वेलनेस चेकअप और लक्ष्य चर्चा',
        desc: 'BMI, बॉडी फैट% और BP की सामान्य जांच के साथ अपनी जीवनशैली और भोजन पर चर्चा करें।',
      },
      {
        step: '03',
        title: 'व्यक्तिगत पोषण योजना',
        desc: 'हेल्दी ब्रेकफास्ट, अमेरिकन टी, पानी और घरेलू भोजन का व्यावहारिक मार्गदर्शन प्राप्त करें।',
      },
      {
        step: '04',
        title: 'नियमित सामुदायिक फॉलो-अप',
        desc: 'कोच की नियमित समीक्षा और सहरसा समुदाय के साथ अपनी आदतें मजबूत रखें।',
      },
    ],
    booking: {
      title: 'वेलनेस परामर्श बुक करें',
      subtitle: 'शिवपुरी ढाला केंद्र पर परामर्श के लिए अनुरोध भेजें या विवरण जांचकर सीधे व्हाट्सएप करें।',
      fullName: 'पूरा नाम',
      mobileNumber: 'मोबाइल नंबर (10 अंकों का भारतीय नंबर)',
      preferredService: 'पसंदीदा सेवा',
      preferredDate: 'पसंदीदा तारीख',
      preferredTime: 'पसंदीदा सत्र / समय',
      message: 'संदेश या स्वास्थ्य लक्ष्य (वैकल्पिक)',
      consent: 'मैं सहमत हूँ कि भावना वेलनेस सेंटर केवल मेरे परामर्श अनुरोध के समन्वय के लिए मेरे संपर्क विवरण का उपयोग करे।',
      submitBtn: 'परामर्श अनुरोध भेजें',
      submitting: 'अनुरोध भेजा जा रहा है...',
      storedSuccessTitle: 'परामर्श अनुरोध प्राप्त हुआ',
      storedSuccessDesc: 'आपका अनुरोध Pending स्थिति के साथ दर्ज हो गया है। आप नीचे दिए बटन से व्हाट्सएप पर भी संदेश भेज सकते हैं।',
      whatsappPreviewTitle: 'व्हाट्सएप संदेश की समीक्षा करें',
      whatsappPreviewHint: 'नीचे क्लिक करने पर आपका संदेश तैयार होकर नए टैब में व्हाट्सएप खुलेगा। कृपया व्हाट्सएप में Send दबाएं।',
      errorInvalidPhone: 'कृपया एक मान्य 10 अंकों का भारतीय मोबाइल नंबर दर्ज करें।',
      errorRequired: 'कृपया सभी आवश्यक फ़ील्ड भरें और सहमति स्वीकार करें।',
      errorDate: 'कृपया आज या आने वाली कोई तारीख चुनें।',
    },
    footer: {
      quickLinks: 'त्वरित लिंक',
      servicesLinks: 'वेलनेस सेवाएं',
      toolsLinks: 'हेल्थ टूल्स',
      visitUs: 'हमारा केंद्र',
      privacy: 'गोपनीयता नीति',
      terms: 'नियम एवं शर्तें',
      disclaimer: 'स्वास्थ्य अस्वीकरण',
      adminPortal: 'एडमिन डैशबोर्ड',
      copyright: 'सर्वाधिकार सुरक्षित।',
    },
  },
};
