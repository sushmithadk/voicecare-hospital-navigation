import type { LanguageCode } from './hospitalMap.ts';

export interface UIStrings {
  appName: string;
  demonstrationTag: string;
  sampleDisclaimerTitle: string;
  sampleDisclaimerText: string;
  welcomeTitle: string;
  welcomeSubtitle: string;
  chooseLanguagePrompt: string;
  continueBtn: string;
  languageLabel: string;
  changeLanguage: string;
  largeText: string;
  highContrast: string;
  autoSpeak: string;
  replayVoice: string;
  stopVoice: string;
  visitorSessionsTitle: string;
  visitorPrefix: string;
  sessionIdLabel: string;
  addVisitor: string;
  removeVisitor: string;
  independentNotice: string;
  tabAssistant: string;
  tabMap: string;
  tabDepartments: string;
  currentLocationLabel: string;
  selectLocationPlaceholder: string;
  changeLocationBtn: string;
  destinationLabel: string;
  selectDestinationPlaceholder: string;
  locationPromptTitle: string;
  locationPromptBody: string;
  quickLandmarksTitle: string;
  quickDepartmentsTitle: string;
  floorGround: string;
  floorFirst: string;
  mapTitle: string;
  mapHint: string;
  startMarker: string;
  destMarker: string;
  routeSummaryTitle: string;
  distanceLabel: string;
  timeLabel: string;
  minutesShort: string;
  metersShort: string;
  wheelchairBadge: string;
  elevatorUsed: string;
  stepLabel: string;
  listenStep: string;
  clearRoute: string;
  chatTitle: string;
  chatPlaceholder: string;
  sendBtn: string;
  micTapToSpeak: string;
  micListening: string;
  micTranscribing: string;
  micStopAndSend: string;
  liveTranscriptLabel: string;
  noSpeechDetected: string;
  micPermissionError: string;
  welcomeChatGreeting: string;
  followUpSuggestions: string[];
  switchToFloor: string;
  setAsStart: string;
  navigateHere: string;
  hoursLabel: string;
  roomLabel: string;
  thinkingLabel: string;
  errorPrefix: string;
}

export const UI_TRANSLATIONS: Record<LanguageCode, UIStrings> = {
  en: {
    appName: 'VoiceCare',
    demonstrationTag: 'DEMONSTRATION DATA',
    sampleDisclaimerTitle: 'Sample Hospital Map (DEMONSTRATION DATA)',
    sampleDisclaimerText:
      'All routes, corridors, distances, and room numbers use sample demonstration data and not a real hospital.',
    welcomeTitle: 'Welcome to VoiceCare Hospital Guide',
    welcomeSubtitle:
      'Get step-by-step voice and visual directions to hospital departments in your preferred language.',
    chooseLanguagePrompt: 'Please select your preferred language to begin',
    continueBtn: 'Start Navigation',
    languageLabel: 'Language',
    changeLanguage: 'Language',
    largeText: 'Large Text',
    highContrast: 'High Contrast',
    autoSpeak: 'Voice Replies',
    replayVoice: 'Speak Route',
    stopVoice: 'Stop Audio',
    visitorSessionsTitle: 'Active Visitor Sessions',
    visitorPrefix: 'Visitor',
    sessionIdLabel: 'Session',
    addVisitor: 'New Visitor',
    removeVisitor: 'Close',
    independentNotice: 'Each visitor has an independent session ID, language, route, and chat',
    tabAssistant: 'Voice & Chat',
    tabMap: 'Hospital Map',
    tabDepartments: 'Departments',
    currentLocationLabel: 'Your Current Location',
    selectLocationPlaceholder: 'Tap to choose nearest landmark...',
    changeLocationBtn: 'Change',
    destinationLabel: 'Destination Department',
    selectDestinationPlaceholder: 'Where would you like to go?',
    locationPromptTitle: 'Where are you right now?',
    locationPromptBody:
      'Please tell me or tap your nearest landmark first so I can give accurate step-by-step directions.',
    quickLandmarksTitle: 'Tap your nearest landmark',
    quickDepartmentsTitle: 'Departments & Facilities',
    floorGround: 'Ground Floor',
    floorFirst: 'First Floor',
    mapTitle: 'Sample Hospital Floor Plan',
    mapHint: 'Tap any room or landmark to set your start point or destination.',
    startMarker: 'You Are Here',
    destMarker: 'Destination',
    routeSummaryTitle: 'Step-by-Step Directions',
    distanceLabel: 'Distance',
    timeLabel: 'Walk Time',
    minutesShort: 'min',
    metersShort: 'm',
    wheelchairBadge: 'Wheelchair accessible route',
    elevatorUsed: 'Uses Central Elevator',
    stepLabel: 'Step',
    listenStep: 'Listen',
    clearRoute: 'Reset Route',
    chatTitle: 'Voice & Chat Assistant',
    chatPlaceholder: 'Type a question or your nearest landmark (text fallback)...',
    sendBtn: 'Send',
    micTapToSpeak: 'Tap Microphone to Speak',
    micListening: 'Listening... Tap to stop',
    micTranscribing: 'Processing your voice...',
    micStopAndSend: 'Stop & Send',
    liveTranscriptLabel: 'Hearing:',
    noSpeechDetected: 'No speech was detected. Please tap the microphone again or type your question below.',
    micPermissionError:
      'Microphone access is unavailable. Please allow microphone permission or use the text input below.',
    welcomeChatGreeting:
      'Hello! I am VoiceCare. Please tell me where you are right now (for example, Main Entrance or Reception) and which department you need to visit.',
    followUpSuggestions: [
      'I am at the Main Entrance. How do I reach Cardiology?',
      'Where is the Pharmacy?',
      'Is there a wheelchair elevator near Reception?',
    ],
    switchToFloor: 'View Floor',
    setAsStart: 'I am here',
    navigateHere: 'Go here',
    hoursLabel: 'Hours',
    roomLabel: 'Room',
    thinkingLabel: 'Finding the clearest route...',
    errorPrefix: 'Unable to complete request:',
  },
  hi: {
    appName: 'VoiceCare',
    demonstrationTag: 'प्रदर्शन डेटा (DEMONSTRATION DATA)',
    sampleDisclaimerTitle: 'नमूना अस्पताल मानचित्र (DEMONSTRATION DATA)',
    sampleDisclaimerText:
      'सभी मार्ग, गलियारे, दूरी और कक्ष संख्या केवल प्रदर्शन डेटा (DEMONSTRATION DATA) हैं, किसी वास्तविक अस्पताल के नहीं।',
    welcomeTitle: 'VoiceCare अस्पताल गाइड में आपका स्वागत है',
    welcomeSubtitle:
      'अपनी पसंदीदा भाषा में अस्पताल के विभागों तक पहुंचने के लिए चरण-दर-चरण आवाज़ और मानचित्र मार्गदर्शन प्राप्त करें।',
    chooseLanguagePrompt: 'शुरू करने के लिए कृपया अपनी पसंदीदा भाषा चुनें',
    continueBtn: 'नेविगेशन शुरू करें',
    languageLabel: 'भाषा',
    changeLanguage: 'भाषा',
    largeText: 'बड़ा टेक्स्ट',
    highContrast: 'उच्च कंट्रास्ट',
    autoSpeak: 'आवाज़ उत्तर',
    replayVoice: 'रास्ता सुनें',
    stopVoice: 'आवाज़ रोकें',
    visitorSessionsTitle: 'सक्रिय आगंतुक सत्र',
    visitorPrefix: 'आगंतुक',
    sessionIdLabel: 'सत्र',
    addVisitor: 'नया आगंतुक',
    removeVisitor: 'हटाएं',
    independentNotice: 'प्रत्येक आगंतुक का सत्र ID, भाषा, मार्ग और चैट पूरी तरह स्वतंत्र है',
    tabAssistant: 'आवाज़ और चैट',
    tabMap: 'अस्पताल मानचित्र',
    tabDepartments: 'विभाग',
    currentLocationLabel: 'आपका वर्तमान स्थान',
    selectLocationPlaceholder: 'नज़दीकी स्थान चुनने के लिए टैप करें...',
    changeLocationBtn: 'बदलें',
    destinationLabel: 'गंतव्य विभाग',
    selectDestinationPlaceholder: 'आप कहाँ जाना चाहते हैं?',
    locationPromptTitle: 'आप अभी कहाँ खड़े हैं?',
    locationPromptBody:
      'सही चरण-दर-चरण रास्ता बताने के लिए कृपया पहले अपना वर्तमान स्थान या नज़दीकी लैंडमार्क बताएं।',
    quickLandmarksTitle: 'अपना नज़दीकी स्थान चुनें',
    quickDepartmentsTitle: 'विभाग और सुविधाएं',
    floorGround: 'भूतल (Ground)',
    floorFirst: 'पहली मंजिल (1st)',
    mapTitle: 'नमूना अस्पताल मानचित्र',
    mapHint: 'शुरुआती बिंदु या गंतव्य चुनने के लिए किसी भी विभाग या स्थान पर टैप करें।',
    startMarker: 'आप यहाँ हैं',
    destMarker: 'गंतव्य',
    routeSummaryTitle: 'चरण-दर-चरण दिशा-निर्देश',
    distanceLabel: 'दूरी',
    timeLabel: 'पैदल समय',
    minutesShort: 'मिनट',
    metersShort: 'मी',
    wheelchairBadge: 'व्हीलचेयर सुलभ मार्ग',
    elevatorUsed: 'केंद्रीय लिफ्ट का उपयोग',
    stepLabel: 'चरण',
    listenStep: 'सुनें',
    clearRoute: 'रीसेट करें',
    chatTitle: 'आवाज़ और चैट सहायक',
    chatPlaceholder: 'अपना प्रश्न लिखें या नज़दीकी स्थान बताएं (टेक्स्ट विकल्प)...',
    sendBtn: 'भेजें',
    micTapToSpeak: 'बोलने के लिए माइक दबाएं',
    micListening: 'सुन रहे हैं... रोकने के लिए दबाएं',
    micTranscribing: 'आपकी आवाज़ समझी जा रही है...',
    micStopAndSend: 'रोकें और भेजें',
    liveTranscriptLabel: 'सुना जा रहा है:',
    noSpeechDetected: 'कोई आवाज़ सुनाई नहीं दी। कृपया माइक फिर से दबाएं या नीचे टाइप करें।',
    micPermissionError:
      'माइक्रोफ़ोन उपलब्ध नहीं है। कृपया अनुमति दें या नीचे टेक्स्ट बॉक्स में लिखें।',
    welcomeChatGreeting:
      'नमस्ते! मैं VoiceCare हूँ। कृपया मुझे बताएं कि आप अभी कहाँ हैं (जैसे मुख्य प्रवेश द्वार या स्वागत डेस्क) और किस विभाग में जाना चाहते हैं।',
    followUpSuggestions: [
      'मैं मुख्य प्रवेश द्वार पर हूँ। कार्डियोलॉजी कैसे जाऊं?',
      'फार्मेसी कहाँ है?',
      'क्या स्वागत डेस्क के पास व्हीलचेयर लिफ्ट है?',
    ],
    switchToFloor: 'मंजिल देखें',
    setAsStart: 'मैं यहाँ हूँ',
    navigateHere: 'यहाँ जाएं',
    hoursLabel: 'समय',
    roomLabel: 'कक्ष',
    thinkingLabel: 'सबसे आसान रास्ता खोजा जा रहा है...',
    errorPrefix: 'अनुरोध पूरा नहीं हो सका:',
  },
  kn: {
    appName: 'VoiceCare',
    demonstrationTag: 'ಪ್ರದರ್ಶನ ಡೇಟಾ (DEMONSTRATION DATA)',
    sampleDisclaimerTitle: 'ಮಾದರಿ ಆಸ್ಪತ್ರೆ ನಕ್ಷೆ (DEMONSTRATION DATA)',
    sampleDisclaimerText:
      'ಎಲ್ಲಾ ಮಾರ್ಗಗಳು, ಕಾರಿಡಾರ್‌ಗಳು, ದೂರ ಮತ್ತು ಕೊಠಡಿ ಸಂಖ್ಯೆಗಳು ಪ್ರದರ್ಶನ ಡೇಟಾ (DEMONSTRATION DATA) ಮಾತ್ರ, ನಿಜವಾದ ಆಸ್ಪತ್ರೆಯಲ್ಲ.',
    welcomeTitle: 'VoiceCare ಆಸ್ಪತ್ರೆ ಮಾರ್ಗದರ್ಶಿಗೆ ಸ್ವಾಗತ',
    welcomeSubtitle:
      'ನಿಮ್ಮ ಆಯ್ಕೆಯ ಭಾಷೆಯಲ್ಲಿ ಆಸ್ಪತ್ರೆಯ ವಿಭಾಗಗಳಿಗೆ ಹಂತ-ಹಂತದ ಧ್ವನಿ ಮತ್ತು ನಕ್ಷೆ ಮಾರ್ಗದರ್ಶನ ಪಡೆಯಿರಿ.',
    chooseLanguagePrompt: 'ಪ್ರಾರಂಭಿಸಲು ದಯವಿಟ್ಟು ನಿಮ್ಮ ಆದ್ಯತೆಯ ಭಾಷೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ',
    continueBtn: 'ಮಾರ್ಗದರ್ಶನ ಪ್ರಾರಂಭಿಸಿ',
    languageLabel: 'ಭಾಷೆ',
    changeLanguage: 'ಭಾಷೆ',
    largeText: 'ದೊಡ್ಡ ಅಕ್ಷರ',
    highContrast: 'ಹೆಚ್ಚಿನ ಕಾಂಟ್ರಾಸ್ಟ್',
    autoSpeak: 'ಧ್ವನಿ ಉತ್ತರ',
    replayVoice: 'ಮಾರ್ಗ ಕೇಳಿ',
    stopVoice: 'ಧ್ವನಿ ನಿಲ್ಲಿಸಿ',
    visitorSessionsTitle: 'ಸಕ್ರಿಯ ಸಂದರ್ಶಕರ ಸೆಷನ್‌ಗಳು',
    visitorPrefix: 'ಸಂದರ್ಶಕ',
    sessionIdLabel: 'ಸೆಷನ್',
    addVisitor: 'ಹೊಸ ಸಂದರ್ಶಕ',
    removeVisitor: 'ಮುಚ್ಚಿ',
    independentNotice: 'ಪ್ರತಿಯೊಬ್ಬ ಸಂದರ್ಶಕರಿಗೂ ಪ್ರತ್ಯೇಕ ಸೆಷನ್ ID, ಭಾಷೆ, ಮಾರ್ಗ ಮತ್ತು ಚಾಟ್ ಇರುತ್ತದೆ',
    tabAssistant: 'ಧ್ವನಿ ಮತ್ತು ಚಾಟ್',
    tabMap: 'ಆಸ್ಪತ್ರೆ ನಕ್ಷೆ',
    tabDepartments: 'ವಿಭಾಗಗಳು',
    currentLocationLabel: 'ನಿಮ್ಮ ಪ್ರಸ್ತುತ ಸ್ಥಳ',
    selectLocationPlaceholder: 'ಹತ್ತಿರದ ಸ್ಥಳವನ್ನು ಆಯ್ಕೆಮಾಡಲು ಟ್ಯಾಪ್ ಮಾಡಿ...',
    changeLocationBtn: 'ಬದಲಾಯಿಸಿ',
    destinationLabel: 'ತಲುಪಬೇಕಾದ ವಿಭಾಗ',
    selectDestinationPlaceholder: 'ನೀವು ಎಲ್ಲಿಗೆ ಹೋಗಬೇಕು?',
    locationPromptTitle: 'ನೀವು ಈಗ ಎಲ್ಲಿದ್ದೀರಿ?',
    locationPromptBody:
      'ನಿಖರವಾದ ಹಂತ-ಹಂತದ ಮಾರ್ಗವನ್ನು ನೀಡಲು ದಯವಿಟ್ಟು ಮೊದಲು ನಿಮ್ಮ ಪ್ರಸ್ತುತ ಸ್ಥಳ ಅಥವಾ ಹತ್ತಿರದ ಗುರುತನ್ನು ತಿಳಿಸಿ.',
    quickLandmarksTitle: 'ನಿಮ್ಮ ಹತ್ತಿರದ ಸ್ಥಳವನ್ನು ಟ್ಯಾಪ್ ಮಾಡಿ',
    quickDepartmentsTitle: 'ವಿಭಾಗಗಳು ಮತ್ತು ಸೌಲಭ್ಯಗಳು',
    floorGround: 'ನೆಲ ಮಹಡಿ (Ground)',
    floorFirst: 'ಮೊದಲ ಮಹಡಿ (1st)',
    mapTitle: 'ಮಾದರಿ ಆಸ್ಪತ್ರೆ ನಕ್ಷೆ',
    mapHint: 'ಪ್ರಾರಂಭದ ಸ್ಥಳ ಅಥವಾ ತಲುಪಬೇಕಾದ ವಿಭಾಗವನ್ನು ಆಯ್ಕೆಮಾಡಲು ನಕ್ಷೆಯ ಮೇಲೆ ಟ್ಯಾಪ್ ಮಾಡಿ.',
    startMarker: 'ನೀವು ಇಲ್ಲಿದ್ದೀರಿ',
    destMarker: 'ತಲುಪುವ ಸ್ಥಳ',
    routeSummaryTitle: 'ಹಂತ-ಹಂತದ ಮಾರ್ಗಸೂಚಿ',
    distanceLabel: 'ದೂರ',
    timeLabel: 'ನಡಿಗೆ ಸಮಯ',
    minutesShort: 'ನಿಮಿಷ',
    metersShort: 'ಮೀ',
    wheelchairBadge: 'ವೀಲ್‌ಚೇರ್ ಸ್ನೇಹಿ ಮಾರ್ಗ',
    elevatorUsed: 'ಕೇಂದ್ರ ಲಿಫ್ಟ್ ಬಳಸುತ್ತದೆ',
    stepLabel: 'ಹಂತ',
    listenStep: 'ಕೇಳಿ',
    clearRoute: 'ಮರುಹೊಂದಿಸಿ',
    chatTitle: 'ಧ್ವನಿ ಮತ್ತು ಚಾಟ್ ಸಹಾಯಕ',
    chatPlaceholder: 'ಪ್ರಶ್ನೆ ಟೈಪ್ ಮಾಡಿ ಅಥವಾ ನಿಮ್ಮ ಹತ್ತಿರದ ಸ್ಥಳವನ್ನು ತಿಳಿಸಿ...',
    sendBtn: 'ಕಳುಹಿಸಿ',
    micTapToSpeak: 'ಮಾತನಾಡಲು ಮೈಕ್ ಒತ್ತಿ',
    micListening: 'ಕೇಳಿಸಿಕೊಳ್ಳುತ್ತಿದೆ... ನಿಲ್ಲಿಸಲು ಒತ್ತಿ',
    micTranscribing: 'ನಿಮ್ಮ ಧ್ವನಿಯನ್ನು ಗುರುತಿಸಲಾಗುತ್ತಿದೆ...',
    micStopAndSend: 'ನಿಲ್ಲಿಸಿ ಮತ್ತು ಕಳುಹಿಸಿ',
    liveTranscriptLabel: 'ಕೇಳುತ್ತಿದೆ:',
    noSpeechDetected: 'ಯಾವುದೇ ಧ್ವನಿ ಕೇಳಿಸಿಲ್ಲ. ದಯವಿಟ್ಟು ಮೈಕ್ ಮತ್ತೆ ಒತ್ತಿ ಅಥವಾ ಕೆಳಗೆ ಟೈಪ್ ಮಾಡಿ.',
    micPermissionError:
      'ಮೈಕ್ರೋಫೋನ್ ಲಭ್ಯವಿಲ್ಲ. ದಯವಿಟ್ಟು ಅನುಮತಿ ನೀಡಿ ಅಥವಾ ಕೆಳಗಿನ ಟೈಪ್ ಬಾಕ್ಸ್ ಬಳಸಿ.',
    welcomeChatGreeting:
      'ನಮಸ್ಕಾರ! ನಾನು VoiceCare. ದಯವಿಟ್ಟು ನೀವು ಈಗ ಎಲ್ಲಿದ್ದೀರಿ (ಉದಾಹರಣೆಗೆ ಮುಖ್ಯ ಪ್ರವೇಶದ್ವಾರ ಅಥವಾ ಸ್ವಾಗತ ಕೇಂದ್ರ) ಮತ್ತು ಯಾವ ವಿಭಾಗಕ್ಕೆ ಹೋಗಬೇಕು ಎಂದು ತಿಳಿಸಿ.',
    followUpSuggestions: [
      'ನಾನು ಮುಖ್ಯ ಪ್ರವೇಶದ್ವಾರದಲ್ಲಿದ್ದೇನೆ. ಕಾರ್ಡಿಯಾಲಜಿಗೆ ಹೇಗೆ ಹೋಗುವುದು?',
      'ಫಾರ್ಮಸಿ ಎಲ್ಲಿದೆ?',
      'ಸ್ವಾಗತ ಕೇಂದ್ರದ ಬಳಿ ವೀಲ್‌ಚೇರ್ ಲಿಫ್ಟ್ ಇದೆಯೇ?',
    ],
    switchToFloor: 'ಮಹಡಿ ನೋಡಿ',
    setAsStart: 'ನಾನು ಇಲ್ಲಿದ್ದೇನೆ',
    navigateHere: 'ಇಲ್ಲಿಗೆ ಹೋಗಿ',
    hoursLabel: 'ಸಮಯ',
    roomLabel: 'ಕೊಠಡಿ',
    thinkingLabel: 'ಸ್ಪಷ್ಟವಾದ ಮಾರ್ಗವನ್ನು ಹುಡುಕಲಾಗುತ್ತಿದೆ...',
    errorPrefix: 'ವಿನಂತಿಯನ್ನು ಪೂರ್ಣಗೊಳಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ:',
  },
};

export const LANGUAGE_OPTIONS: Array<{
  code: LanguageCode;
  nativeName: string;
  englishName: string;
  speechLocale: string;
  samplePhrase: string;
}> = [
  {
    code: 'en',
    nativeName: 'English',
    englishName: 'English',
    speechLocale: 'en-IN',
    samplePhrase: 'Voice & text navigation in English',
  },
  {
    code: 'hi',
    nativeName: 'हिन्दी',
    englishName: 'Hindi',
    speechLocale: 'hi-IN',
    samplePhrase: 'हिन्दी में आवाज़ और चैट सहायता',
  },
  {
    code: 'kn',
    nativeName: 'ಕನ್ನಡ',
    englishName: 'Kannada',
    speechLocale: 'kn-IN',
    samplePhrase: 'ಕನ್ನಡದಲ್ಲಿ ಧ್ವನಿ ಮತ್ತು ಚಾಟ್ ಮಾರ್ಗದರ್ಶನ',
  },
];
