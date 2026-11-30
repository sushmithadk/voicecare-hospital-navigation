export type LanguageCode = 'en' | 'hi' | 'kn';

export type FloorId = 'ground' | 'first';

export type NodeKind = 'department' | 'landmark' | 'corridor';

export type TurnType =
  | 'start'
  | 'straight'
  | 'left'
  | 'right'
  | 'elevator-up'
  | 'elevator-down'
  | 'arrive';

export interface LocalizedText {
  en: string;
  hi: string;
  kn: string;
}

export interface HospitalNode {
  id: string;
  floor: FloorId;
  kind: NodeKind;
  code: string;
  x: number;
  y: number;
  width?: number;
  height?: number;
  accent?: 'teal' | 'crimson' | 'emerald' | 'indigo' | 'rose' | 'amber' | 'slate';
  wheelchairAccessible: boolean;
  name: LocalizedText;
  shortDesc: LocalizedText;
  hours: LocalizedText;
  landmarkHint: LocalizedText;
}

export interface HospitalEdge {
  from: string;
  to: string;
  distanceMeters: number;
  isElevator?: boolean;
  instructionFromTo: LocalizedText;
  instructionToFrom: LocalizedText;
  turnFromTo: TurnType;
  turnToFrom: TurnType;
}

export interface RouteStep {
  stepNumber: number;
  fromNodeId: string;
  toNodeId: string;
  floor: FloorId;
  turn: TurnType;
  distanceMeters: number;
  instruction: string;
}

export interface ComputedRoute {
  originId: string;
  destinationId: string;
  originName: string;
  destinationName: string;
  totalDistanceMeters: number;
  estimatedMinutes: number;
  floorsInvolved: FloorId[];
  usesElevator: boolean;
  wheelchairAccessible: boolean;
  nodePath: string[];
  groundPathPoints: Array<{ x: number; y: number }>;
  firstPathPoints: Array<{ x: number; y: number }>;
  steps: RouteStep[];
  spokenSummary: string;
}

export const HOSPITAL_NODES: HospitalNode[] = [
  // ================= GROUND FLOOR (FLOOR 1) =================
  {
    id: 'main_entrance',
    floor: 'ground',
    kind: 'landmark',
    code: 'G-ENT',
    x: 450,
    y: 455,
    width: 150,
    height: 46,
    accent: 'slate',
    wheelchairAccessible: true,
    name: {
      en: 'Main Entrance',
      hi: 'मुख्य प्रवेश द्वार',
      kn: 'ಮುಖ್ಯ ಪ್ರವೇಶದ್ವಾರ',
    },
    shortDesc: {
      en: 'Front glass entrance with wheelchair ramp and drop-off bay.',
      hi: 'व्हीलचेयर रैंप और ड्रॉप-ऑफ बे के साथ मुख्य कांच का प्रवेश द्वार।',
      kn: 'ವೀಲ್‌ಚೇರ್ ರ‍್ಯಾಂಪ್ ಮತ್ತು ಡ್ರಾಪ್-ಆಫ್ ಬೇ ಹೊಂದಿರುವ ಮುಖ್ಯ ಗಾಜಿನ ಪ್ರವೇಶದ್ವಾರ.',
    },
    hours: {
      en: 'Open 24 hours',
      hi: '24 घंटे खुला',
      kn: '24 ಗಂಟೆಗಳು ತೆರೆದಿರುತ್ತದೆ',
    },
    landmarkHint: {
      en: 'Glass revolving doors & security desk',
      hi: 'कांच के दरवाजे और सुरक्षा डेस्क',
      kn: 'ಗಾಜಿನ ಬಾಗಿಲುಗಳು ಮತ್ತು ಭದ್ರತಾ ಕೌಂಟರ್',
    },
  },
  {
    id: 'reception',
    floor: 'ground',
    kind: 'landmark',
    code: 'G-REC',
    x: 450,
    y: 350,
    width: 156,
    height: 52,
    accent: 'teal',
    wheelchairAccessible: true,
    name: {
      en: 'Reception & Help Desk',
      hi: 'स्वागत और सहायता डेस्क',
      kn: 'ಸ್ವಾಗತ ಮತ್ತು ಸಹಾಯ ಕೇಂದ್ರ',
    },
    shortDesc: {
      en: 'Central lobby desk for visitor passes, wheelchairs, and registration.',
      hi: 'विज़िटर पास, व्हीलचेयर और पंजीकरण के लिए केंद्रीय लॉबी डेस्क।',
      kn: 'ಸಂದರ್ಶಕರ ಪಾಸ್, ವೀಲ್‌ಚೇರ್ ಮತ್ತು ನೋಂದಣಿಗಾಗಿ ಕೇಂದ್ರ ಲಾಬಿ ಡೆಸ್ಕ್.',
    },
    hours: {
      en: 'Open 24 hours',
      hi: '24 घंटे खुला',
      kn: '24 ಗಂಟೆಗಳು ತೆರೆದಿರುತ್ತದೆ',
    },
    landmarkHint: {
      en: 'Large curved teal counter in central atrium',
      hi: 'केंद्रीय एट्रियम में बड़ा टील काउंटर',
      kn: 'ಕೇಂದ್ರ ಆವರಣದಲ್ಲಿರುವ ದೊಡ್ಡ ಟೀಲ್ ಕೌಂಟರ್',
    },
  },
  {
    id: 'billing_desk',
    floor: 'ground',
    kind: 'landmark',
    code: 'G-BIL',
    x: 245,
    y: 350,
    width: 132,
    height: 50,
    accent: 'slate',
    wheelchairAccessible: true,
    name: {
      en: 'Billing & Registration',
      hi: 'बिलिंग और पंजीकरण',
      kn: 'ಬಿಲ್ಲಿಂಗ್ ಮತ್ತು ನೋಂದಣಿ',
    },
    shortDesc: {
      en: 'OPD tokens, insurance desk, and payment counters.',
      hi: 'ओपीडी टोकन, बीमा डेस्क और भुगतान काउंटर।',
      kn: 'ಓಪಿಡಿ ಟೋಕನ್‌ಗಳು, ವಿಮಾ ಡೆಸ್ಕ್ ಮತ್ತು ಪಾವತಿ ಕೌಂಟರ್‌ಗಳು.',
    },
    hours: {
      en: '7:00 AM – 9:00 PM',
      hi: 'सुबह 7:00 – रात 9:00',
      kn: 'ಬೆಳಿಗ್ಗೆ 7:00 – ರಾತ್ರಿ 9:00',
    },
    landmarkHint: {
      en: 'Token display screen near West corridor',
      hi: 'पश्चिम गलियारे के पास टोकन डिस्प्ले स्क्रीन',
      kn: 'ಪಶ್ಚಿಮ ಕಾರಿಡಾರ್ ಬಳಿ ಟೋಕನ್ ಡಿಸ್ಪ್ಲೇ ಪರದೆ',
    },
  },
  {
    id: 'opd',
    floor: 'ground',
    kind: 'department',
    code: 'G-104',
    x: 115,
    y: 265,
    width: 150,
    height: 82,
    accent: 'teal',
    wheelchairAccessible: true,
    name: {
      en: 'OPD (Outpatient Dept)',
      hi: 'ओपीडी (बाह्य रोगी विभाग)',
      kn: 'ಓಪಿಡಿ (ಹೊರರೋಗಿ ವಿಭಾಗ)',
    },
    shortDesc: {
      en: 'General physician consultations, follow-up visits, and vitals check.',
      hi: 'सामान्य चिकित्सक परामर्श, फॉलो-अप विज़िट और स्वास्थ्य जांच।',
      kn: 'ಸಾಮಾನ್ಯ ವೈದ್ಯರ ಸಮಾಲೋಚನೆ, ಫಾಲೋ-ಅಪ್ ಭೇಟಿಗಳು ಮತ್ತು ಪ್ರಾಥಮಿಕ ತಪಾಸಣೆ.',
    },
    hours: {
      en: '8:00 AM – 8:00 PM (Mon–Sat)',
      hi: 'सुबह 8:00 – रात 8:00 (सोम–शनि)',
      kn: 'ಬೆಳಿಗ್ಗೆ 8:00 – ರಾತ್ರಿ 8:00 (ಸೋಮ–ಶನಿ)',
    },
    landmarkHint: {
      en: 'West Wing blue-teal waiting chairs',
      hi: 'पश्चिम विंग में नीली-टील प्रतीक्षा कुर्सियाँ',
      kn: 'ಪಶ್ಚಿಮ ವಿಭಾಗದ ನೀಲಿ-ಟೀಲ್ ಕಾಯುವ ಕುರ್ಚಿಗಳು',
    },
  },
  {
    id: 'pharmacy',
    floor: 'ground',
    kind: 'department',
    code: 'G-108',
    x: 155,
    y: 110,
    width: 164,
    height: 76,
    accent: 'emerald',
    wheelchairAccessible: true,
    name: {
      en: 'Pharmacy',
      hi: 'फार्मेसी (दवाखाना)',
      kn: 'ಔಷಧಾಲಯ (ಫಾರ್ಮಸಿ)',
    },
    shortDesc: {
      en: '24/7 prescription medicines, surgical supplies, and pharmacist desk.',
      hi: '24/7 प्रिस्क्रिप्शन दवाइयाँ, सर्जिकल सामग्री और फार्मासिस्ट डेस्क।',
      kn: '24/7 ಔಷಧಿಗಳು, ಶಸ್ತ್ರಚಿಕಿತ್ಸಾ ಸಾಮಗ್ರಿಗಳು ಮತ್ತು ಔಷಧಿಕಾರರ ಸೇವೆ.',
    },
    hours: {
      en: 'Open 24 hours',
      hi: '24 घंटे खुला',
      kn: '24 ಗಂಟೆಗಳು ತೆರೆದಿರುತ್ತದೆ',
    },
    landmarkHint: {
      en: 'Green cross sign in North-West wing',
      hi: 'उत्तर-पश्चिम विंग में हरा क्रॉस चिन्ह',
      kn: 'ವಾಯುವ್ಯ ವಿಭಾಗದಲ್ಲಿ ಹಸಿರು ಕ್ರಾಸ್ ಚಿಹ್ನೆ',
    },
  },
  {
    id: 'central_elevator_g',
    floor: 'ground',
    kind: 'landmark',
    code: 'G-ELV',
    x: 450,
    y: 215,
    width: 146,
    height: 54,
    accent: 'indigo',
    wheelchairAccessible: true,
    name: {
      en: 'Central Elevator (Ground)',
      hi: 'केंद्रीय लिफ्ट (भूतल)',
      kn: 'ಕೇಂದ್ರ ಲಿಫ್ಟ್ (ನೆಲ ಮಹಡಿ)',
    },
    shortDesc: {
      en: 'Spacious bed & wheelchair elevators connecting Ground and 1st Floor.',
      hi: 'भूतल और पहली मंजिल को जोड़ने वाली बड़ी बेड व व्हीलचेयर लिफ्ट।',
      kn: 'ನೆಲ ಮಹಡಿ ಮತ್ತು ಮೊದಲ ಮಹಡಿಯನ್ನು ಸಂಪರ್ಕಿಸುವ ವಿಶಾಲ ವೀಲ್‌ಚೇರ್ ಲಿಫ್ಟ್.',
    },
    hours: {
      en: 'Open 24 hours',
      hi: '24 घंटे उपलब्ध',
      kn: '24 ಗಂಟೆಗಳು ಲಭ್ಯ',
    },
    landmarkHint: {
      en: 'Silver double elevator doors straight behind Reception',
      hi: 'स्वागत डेस्क के ठीक पीछे सिल्वर डबल लिफ्ट दरवाजे',
      kn: 'ಸ್ವಾಗತ ಕೇಂದ್ರದ ನೇರ ಹಿಂಭಾಗದಲ್ಲಿರುವ ಬೆಳ್ಳಿ ಲಿಫ್ಟ್ ಬಾಗಿಲುಗಳು',
    },
  },
  {
    id: 'laboratory',
    floor: 'ground',
    kind: 'department',
    code: 'G-112',
    x: 745,
    y: 110,
    width: 164,
    height: 76,
    accent: 'indigo',
    wheelchairAccessible: true,
    name: {
      en: 'Laboratory',
      hi: 'प्रयोगशाला (लैब)',
      kn: 'ಪ್ರಯೋಗಾಲಯ (ಲ್ಯಾಬ್)',
    },
    shortDesc: {
      en: 'Blood sample collection, pathology tests, and diagnostic reports.',
      hi: 'रक्त नमूना संग्रह, पैथोलॉजी जांच और डायग्नोस्टिक रिपोर्ट।',
      kn: 'ರಕ್ತದ ಮಾದರಿ ಸಂಗ್ರಹ, ಪ್ಯಾಥಾಲಜಿ ಪರೀಕ್ಷೆಗಳು ಮತ್ತು ವರದಿಗಳು.',
    },
    hours: {
      en: '6:30 AM – 10:00 PM',
      hi: 'सुबह 6:30 – रात 10:00',
      kn: 'ಬೆಳಿಗ್ಗೆ 6:30 – ರಾತ್ರಿ 10:00',
    },
    landmarkHint: {
      en: 'Sample collection counter in North-East wing',
      hi: 'उत्तर-पूर्व विंग में सैंपल कलेक्शन काउंटर',
      kn: 'ಈಶಾನ್ಯ ವಿಭಾಗದಲ್ಲಿ ಮಾದರಿ ಸಂಗ್ರಹ ಕೌಂಟರ್',
    },
  },
  {
    id: 'emergency',
    floor: 'ground',
    kind: 'department',
    code: 'G-101',
    x: 760,
    y: 280,
    width: 166,
    height: 86,
    accent: 'crimson',
    wheelchairAccessible: true,
    name: {
      en: 'Emergency',
      hi: 'आपातकालीन विभाग',
      kn: 'ತುರ್ತು ಚಿಕಿತ್ಸಾ ವಿಭಾಗ',
    },
    shortDesc: {
      en: '24/7 trauma care, triage desk, ambulance bay, and urgent care.',
      hi: '24/7 ट्रॉमा केयर, ट्राइएज डेस्क, एम्बुलेंस बे और तत्काल उपचार।',
      kn: '24/7 ತುರ್ತು ಚಿಕಿತ್ಸೆ, ಆಂಬ್ಯುಲೆನ್ಸ್ ಬೇ ಮತ್ತು ತಕ್ಷಣದ ಆರೈಕೆ.',
    },
    hours: {
      en: 'Open 24/7 (Priority)',
      hi: '24/7 खुला (प्राथमिकता)',
      kn: '24/7 ತೆರೆದಿರುತ್ತದೆ (ತುರ್ತು)',
    },
    landmarkHint: {
      en: 'Red Emergency signage in East Wing',
      hi: 'पूर्व विंग में लाल आपातकालीन साइनबोर्ड',
      kn: 'ಪೂರ್ವ ವಿಭಾಗದಲ್ಲಿ ಕೆಂಪು ತುರ್ತು ಚಿಕಿತ್ಸಾ ಫಲಕ',
    },
  },
  {
    id: 'emergency_gate',
    floor: 'ground',
    kind: 'landmark',
    code: 'G-AMB',
    x: 760,
    y: 440,
    width: 150,
    height: 48,
    accent: 'crimson',
    wheelchairAccessible: true,
    name: {
      en: 'Emergency Gate',
      hi: 'आपातकालीन प्रवेश द्वार',
      kn: 'ತುರ್ತು ಚಿಕಿತ್ಸಾ ದ್ವಾರ',
    },
    shortDesc: {
      en: 'Ambulance & urgent patient drop-off entrance on the East side.',
      hi: 'पूर्व की ओर एम्बुलेंस और तत्काल मरीज प्रवेश द्वार।',
      kn: 'ಪೂರ್ವ ಭಾಗದಲ್ಲಿರುವ ಆಂಬ್ಯುಲೆನ್ಸ್ ಮತ್ತು ತುರ್ತು ರೋಗಿಗಳ ಪ್ರವೇಶದ್ವಾರ.',
    },
    hours: {
      en: 'Open 24 hours',
      hi: '24 घंटे खुला',
      kn: '24 ಗಂಟೆಗಳು ತೆರೆದಿರುತ್ತದೆ',
    },
    landmarkHint: {
      en: 'Red ambulance canopy on East side',
      hi: 'पूर्व दिशा में लाल एम्बुलेंस छतरी',
      kn: 'ಪೂರ್ವ ಭಾಗದಲ್ಲಿ ಕೆಂಪು ಆಂಬ್ಯುಲೆನ್ಸ್ ಪ್ರವೇಶ',
    },
  },

  // Ground corridor intersections (invisible routing waypoints)
  {
    id: 'g_corridor_west',
    floor: 'ground',
    kind: 'corridor',
    code: 'C-GW',
    x: 245,
    y: 215,
    wheelchairAccessible: true,
    name: { en: 'West Corridor Junction', hi: 'पश्चिम गलियारा जंक्शन', kn: 'ಪಶ್ಚಿಮ ಕಾರಿಡಾರ್ ಜಂಕ್ಷನ್' },
    shortDesc: { en: 'Main West wing corridor', hi: 'मुख्य पश्चिम विंग गलियारा', kn: 'ಮುಖ್ಯ ಪಶ್ಚಿಮ ಕಾರಿಡಾರ್' },
    hours: { en: '24h', hi: '24h', kn: '24h' },
    landmarkHint: { en: 'Corridor junction', hi: 'गलियारा जंक्शन', kn: 'ಕಾರಿಡಾರ್ ಜಂಕ್ಷನ್' },
  },
  {
    id: 'g_corridor_east',
    floor: 'ground',
    kind: 'corridor',
    code: 'C-GE',
    x: 655,
    y: 215,
    wheelchairAccessible: true,
    name: { en: 'East Corridor Junction', hi: 'पूर्व गलियारा जंक्शन', kn: 'ಪೂರ್ವ ಕಾರಿಡಾರ್ ಜಂಕ್ಷನ್' },
    shortDesc: { en: 'Main East wing corridor', hi: 'मुख्य पूर्व विंग गलियारा', kn: 'ಮುಖ್ಯ ಪೂರ್ವ ಕಾರಿಡಾರ್' },
    hours: { en: '24h', hi: '24h', kn: '24h' },
    landmarkHint: { en: 'Corridor junction', hi: 'गलियारा जंक्शन', kn: 'ಕಾರಿಡಾರ್ ಜಂಕ್ಷನ್' },
  },

  // ================= FIRST FLOOR (FLOOR 2) =================
  {
    id: 'central_elevator_1',
    floor: 'first',
    kind: 'landmark',
    code: 'F-ELV',
    x: 450,
    y: 215,
    width: 148,
    height: 54,
    accent: 'indigo',
    wheelchairAccessible: true,
    name: {
      en: 'Central Elevator (1st Floor)',
      hi: 'केंद्रीय लिफ्ट (पहली मंजिल)',
      kn: 'ಕೇಂದ್ರ ಲಿಫ್ಟ್ (ಮೊದಲ ಮಹಡಿ)',
    },
    shortDesc: {
      en: '1st Floor elevator landing leading to Cardiology and Radiology.',
      hi: 'पहली मंजिल की लिफ्ट लैंडिंग, जो कार्डियोलॉजी और रेडियोलॉजी जाती है।',
      kn: 'ಕಾರ್ಡಿಯಾಲಜಿ ಮತ್ತು ರೇಡಿಯಾಲಜಿಗೆ ಸಂಪರ್ಕಿಸುವ ಮೊದಲ ಮಹಡಿಯ ಲಿಫ್ಟ್.',
    },
    hours: {
      en: 'Open 24 hours',
      hi: '24 घंटे उपलब्ध',
      kn: '24 ಗಂಟೆಗಳು ಲಭ್ಯ',
    },
    landmarkHint: {
      en: '1st Floor signboards for Cardiology & Radiology',
      hi: 'पहली मंजिल पर कार्डियोलॉजी और रेडियोलॉजी के बोर्ड',
      kn: 'ಕಾರ್ಡಿಯಾಲಜಿ ಮತ್ತು ರೇಡಿಯಾಲಜಿ ಸೂಚನಾ ಫಲಕಗಳು',
    },
  },
  {
    id: 'waiting_lounge_1',
    floor: 'first',
    kind: 'landmark',
    code: 'F-LNG',
    x: 450,
    y: 350,
    width: 164,
    height: 54,
    accent: 'slate',
    wheelchairAccessible: true,
    name: {
      en: '1st Floor Waiting Lounge',
      hi: 'पहली मंजिल प्रतीक्षा कक्ष',
      kn: 'ಮೊದಲ ಮಹಡಿ ವಿಶ್ರಾಂತಿ ಕೊಠಡಿ',
    },
    shortDesc: {
      en: 'Quiet seating area with drinking water, restrooms, and nurse station.',
      hi: 'पीने के पानी, शौचालय और नर्स स्टेशन के साथ शांत प्रतीक्षा क्षेत्र।',
      kn: 'ಕುಡಿಯುವ ನೀರು, ಶೌಚಾಲಯ ಮತ್ತು ನರ್ಸ್ ಕೇಂದ್ರದೊಂದಿಗೆ ಶಾಂತ ವಿಶ್ರಾಂತಿ ಸ್ಥಳ.',
    },
    hours: {
      en: 'Open 24 hours',
      hi: '24 घंटे खुला',
      kn: '24 ಗಂಟೆಗಳು ತೆರೆದಿರುತ್ತದೆ',
    },
    landmarkHint: {
      en: 'Patient lounge opposite the 1st Floor elevator',
      hi: 'पहली मंजिल लिफ्ट के सामने प्रतीक्षा कक्ष',
      kn: 'ಮೊದಲ ಮಹಡಿ ಲಿಫ್ಟ್ ಎದುರು ಇರುವ ವಿಶ್ರಾಂತಿ ಕೊಠಡಿ',
    },
  },
  {
    id: 'radiology',
    floor: 'first',
    kind: 'department',
    code: 'F-206',
    x: 165,
    y: 215,
    width: 176,
    height: 92,
    accent: 'amber',
    wheelchairAccessible: true,
    name: {
      en: 'Radiology (X-Ray & MRI)',
      hi: 'रेडियोलॉजी (एक्स-रे और एमआरआई)',
      kn: 'ರೇಡಿಯಾಲಜಿ (ಎಕ್ಸ್-ರೇ ಮತ್ತು ಎಂಆರ್‌ಐ)',
    },
    shortDesc: {
      en: 'Digital X-Ray, Ultrasound, CT Scan, and MRI imaging suites.',
      hi: 'डिजिटल एक्स-रे, अल्ट्रासाउंड, सीटी स्कैन और एमआरआई इमेजिंग कक्ष।',
      kn: 'ಡಿಜಿಟಲ್ ಎಕ್ಸ್-ರೇ, ಅಲ್ಟ್ರಾಸೌಂಡ್, ಸಿಟಿ ಸ್ಕ್ಯಾನ್ ಮತ್ತು ಎಂಆರ್‌ಐ ಕೇಂದ್ರ.',
    },
    hours: {
      en: '7:00 AM – 10:00 PM',
      hi: 'सुबह 7:00 – रात 10:00',
      kn: 'ಬೆಳಿಗ್ಗೆ 7:00 – ರಾತ್ರಿ 10:00',
    },
    landmarkHint: {
      en: 'Left wing corridor from 1st Floor elevator',
      hi: 'पहली मंजिल लिफ्ट से बायां गलियारा',
      kn: 'ಮೊದಲ ಮಹಡಿ ಲಿಫ್ಟ್‌ನಿಂದ ಎಡಭಾಗದ ಕಾರಿಡಾರ್',
    },
  },
  {
    id: 'cardiology',
    floor: 'first',
    kind: 'department',
    code: 'F-202',
    x: 735,
    y: 215,
    width: 176,
    height: 92,
    accent: 'rose',
    wheelchairAccessible: true,
    name: {
      en: 'Cardiology',
      hi: 'हृदय रोग विभाग (कार्डियोलॉजी)',
      kn: 'ಹೃದ್ರೋಗ ವಿಭಾಗ (ಕಾರ್ಡಿಯಾಲಜಿ)',
    },
    shortDesc: {
      en: 'Heart specialist clinics, ECG, Echocardiogram, and cardiac care.',
      hi: 'हृदय विशेषज्ञ क्लिनिक, ईसीजी, इकोकार्डियोग्राम और कार्डियक केयर।',
      kn: 'ಹೃದಯ ತಜ್ಞರ ಚಿಕಿತ್ಸಾಲಯ, ಇಸಿಜಿ, ಎಕೋಕಾರ್ಡಿಯೋಗ್ರಾಮ್ ಮತ್ತು ಹೃದಯ ಆರೈಕೆ.',
    },
    hours: {
      en: '8:00 AM – 8:00 PM (24/7 Cardiac ICU)',
      hi: 'सुबह 8:00 – रात 8:00 (24/7 कार्डियक आईसीयू)',
      kn: 'ಬೆಳಿಗ್ಗೆ 8:00 – ರಾತ್ರಿ 8:00 (24/7 ಹೃದಯ ಐಸಿಯು)',
    },
    landmarkHint: {
      en: 'Right wing corridor from 1st Floor elevator',
      hi: 'पहली मंजिल लिफ्ट से दायां गलियारा',
      kn: 'ಮೊದಲ ಮಹಡಿ ಲಿಫ್ಟ್‌ನಿಂದ ಬಲಭಾಗದ ಕಾರಿಡಾರ್',
    },
  },
];

export const HOSPITAL_EDGES: HospitalEdge[] = [
  // Main Entrance <-> Reception
  {
    from: 'main_entrance',
    to: 'reception',
    distanceMeters: 18,
    turnFromTo: 'straight',
    turnToFrom: 'straight',
    instructionFromTo: {
      en: 'Walk straight ahead 18 meters into the central lobby to reach the Reception & Help Desk.',
      hi: 'स्वागत और सहायता डेस्क तक पहुंचने के लिए मुख्य लॉबी में 18 मीटर सीधे आगे बढ़ें।',
      kn: 'ಸ್ವಾಗತ ಮತ್ತು ಸಹಾಯ ಕೇಂದ್ರವನ್ನು ತಲುಪಲು ಮುಖ್ಯ ಲಾಬಿಯಲ್ಲಿ 18 ಮೀಟರ್ ನೇರವಾಗಿ ಮುಂದೆ ನಡೆಯಿರಿ.',
    },
    instructionToFrom: {
      en: 'Walk straight 18 meters south from Reception toward the glass doors to reach the Main Entrance.',
      hi: 'मुख्य प्रवेश द्वार तक पहुंचने के लिए स्वागत डेस्क से दक्षिण की ओर कांच के दरवाजों की तरफ 18 मीटर सीधे चलें।',
      kn: 'ಮುಖ್ಯ ಪ್ರವೇಶದ್ವಾರವನ್ನು ತಲುಪಲು ಸ್ವಾಗತ ಕೇಂದ್ರದಿಂದ ದಕ್ಷಿಣದ ಗಾಜಿನ ಬಾಗಿಲುಗಳ ಕಡೆಗೆ 18 ಮೀಟರ್ ನೇರವಾಗಿ ನಡೆಯಿರಿ.',
    },
  },
  // Reception <-> Central Elevator Ground
  {
    from: 'reception',
    to: 'central_elevator_g',
    distanceMeters: 20,
    turnFromTo: 'straight',
    turnToFrom: 'straight',
    instructionFromTo: {
      en: 'Continue straight past the Reception Desk for 20 meters to the Central Elevator lobby.',
      hi: 'स्वागत डेस्क के ठीक आगे 20 मीटर सीधे चलें और केंद्रीय लिफ्ट लॉबी पर पहुंचें।',
      kn: 'ಸ್ವಾಗತ ಕೇಂದ್ರವನ್ನು ದಾಟಿ ನೇರವಾಗಿ 20 ಮೀಟರ್ ನಡೆದು ಕೇಂದ್ರ ಲಿಫ್ಟ್ ಲಾಬಿಗೆ ತಲುಪಿ.',
    },
    instructionToFrom: {
      en: 'Walk 20 meters south from the Central Elevator to reach the Reception & Help Desk.',
      hi: 'स्वागत और सहायता डेस्क तक पहुंचने के लिए केंद्रीय लिफ्ट से दक्षिण की ओर 20 मीटर चलें।',
      kn: 'ಸ್ವಾಗತ ಮತ್ತು ಸಹಾಯ ಕೇಂದ್ರವನ್ನು ತಲುಪಲು ಕೇಂದ್ರ ಲಿಫ್ಟ್‌ನಿಂದ ದಕ್ಷಿಣಕ್ಕೆ 20 ಮೀಟರ್ ನಡೆಯಿರಿ.',
    },
  },
  // Reception <-> Billing Desk
  {
    from: 'reception',
    to: 'billing_desk',
    distanceMeters: 24,
    turnFromTo: 'left',
    turnToFrom: 'right',
    instructionFromTo: {
      en: 'Turn left at the Reception Desk and walk 24 meters to the Billing & Registration counter.',
      hi: 'स्वागत डेस्क से बाएं मुड़ें और बिलिंग व पंजीकरण काउंटर तक 24 मीटर चलें।',
      kn: 'ಸ್ವಾಗತ ಕೇಂದ್ರದಿಂದ ಎಡಕ್ಕೆ ತಿರುಗಿ ಬಿಲ್ಲಿಂಗ್ ಮತ್ತು ನೋಂದಣಿ ಕೌಂಟರ್‌ಗೆ 24 ಮೀಟರ್ ನಡೆಯಿರಿ.',
    },
    instructionToFrom: {
      en: 'Walk 24 meters east from Billing & Registration to reach the Reception & Help Desk.',
      hi: 'स्वागत डेस्क तक पहुंचने के लिए बिलिंग काउंटर से पूर्व की ओर 24 मीटर चलें।',
      kn: 'ಸ್ವಾಗತ ಕೇಂದ್ರವನ್ನು ತಲುಪಲು ಬಿಲ್ಲಿಂಗ್ ಕೌಂಟರ್‌ನಿಂದ ಪೂರ್ವಕ್ಕೆ 24 ಮೀಟರ್ ನಡೆಯಿರಿ.',
    },
  },
  // Billing <-> OPD
  {
    from: 'billing_desk',
    to: 'opd',
    distanceMeters: 20,
    turnFromTo: 'right',
    turnToFrom: 'left',
    instructionFromTo: {
      en: 'From Billing, walk 20 meters into the West Wing to arrive at the OPD (Outpatient Dept).',
      hi: 'बिलिंग काउंटर से पश्चिम विंग में 20 मीटर आगे बढ़ें, आप ओपीडी विभाग पहुंच जाएंगे।',
      kn: 'ಬಿಲ್ಲಿಂಗ್ ಕೌಂಟರ್‌ನಿಂದ ಪಶ್ಚಿಮ ವಿಭಾಗದಲ್ಲಿ 20 ಮೀಟರ್ ಮುಂದೆ ಸಾಗಿ ಓಪಿಡಿ ವಿಭಾಗವನ್ನು ತಲುಪಿ.',
    },
    instructionToFrom: {
      en: 'Exit OPD and walk 20 meters southeast to the Billing & Registration counter.',
      hi: 'ओपीडी से बाहर निकलें और बिलिंग काउंटर तक 20 मीटर दक्षिण-पूर्व की ओर चलें।',
      kn: 'ಓಪಿಡಿಯಿಂದ ಹೊರಬಂದು ಬಿಲ್ಲಿಂಗ್ ಮತ್ತು ನೋಂದಣಿ ಕೌಂಟರ್‌ಗೆ 20 ಮೀಟರ್ ನಡೆಯಿರಿ.',
    },
  },
  // Central Elevator Ground <-> West Corridor Junction
  {
    from: 'central_elevator_g',
    to: 'g_corridor_west',
    distanceMeters: 24,
    turnFromTo: 'left',
    turnToFrom: 'right',
    instructionFromTo: {
      en: 'From the Central Elevator lobby, turn west (left) and follow the wide hallway 24 meters.',
      hi: 'केंद्रीय लिफ्ट लॉबी से पश्चिम (बाएं) मुड़ें और चौड़े गलियारे में 24 मीटर आगे बढ़ें।',
      kn: 'ಕೇಂದ್ರ ಲಿಫ್ಟ್ ಲಾಬಿಯಿಂದ ಪಶ್ಚಿಮಕ್ಕೆ (ಎಡಕ್ಕೆ) ತಿರುಗಿ ವಿಶಾಲವಾದ ಕಾರಿಡಾರ್‌ನಲ್ಲಿ 24 ಮೀಟರ್ ನಡೆಯಿರಿ.',
    },
    instructionToFrom: {
      en: 'From the West corridor junction, walk 24 meters east to reach the Central Elevator.',
      hi: 'पश्चिम गलियारा जंक्शन से केंद्रीय लिफ्ट तक पहुंचने के लिए पूर्व की ओर 24 मीटर चलें।',
      kn: 'ಪಶ್ಚಿಮ ಕಾರಿಡಾರ್ ಜಂಕ್ಷನ್‌ನಿಂದ ಕೇಂದ್ರ ಲಿಫ್ಟ್ ತಲುಪಲು ಪೂರ್ವಕ್ಕೆ 24 ಮೀಟರ್ ನಡೆಯಿರಿ.',
    },
  },
  // West Corridor Junction <-> Billing
  {
    from: 'g_corridor_west',
    to: 'billing_desk',
    distanceMeters: 16,
    turnFromTo: 'left',
    turnToFrom: 'right',
    instructionFromTo: {
      en: 'Walk 16 meters south along the West corridor to Billing & Registration.',
      hi: 'बिलिंग और पंजीकरण तक पहुंचने के लिए पश्चिम गलियारे में दक्षिण की ओर 16 मीटर चलें।',
      kn: 'ಬಿಲ್ಲಿಂಗ್ ಮತ್ತು ನೋಂದಣಿ ಕೌಂಟರ್‌ಗೆ ಪಶ್ಚಿಮ ಕಾರಿಡಾರ್‌ನಲ್ಲಿ ದಕ್ಷಿಣಕ್ಕೆ 16 ಮೀಟರ್ ನಡೆಯಿರಿ.',
    },
    instructionToFrom: {
      en: 'Walk 16 meters north from Billing to the West corridor junction.',
      hi: 'बिलिंग से पश्चिम गलियारा जंक्शन तक उत्तर की ओर 16 मीटर चलें।',
      kn: 'ಬಿಲ್ಲಿಂಗ್‌ನಿಂದ ಪಶ್ಚಿಮ ಕಾರಿಡಾರ್ ಜಂಕ್ಷನ್‌ಗೆ ಉತ್ತರಕ್ಕೆ 16 ಮೀಟರ್ ನಡೆಯಿರಿ.',
    },
  },
  // West Corridor Junction <-> OPD
  {
    from: 'g_corridor_west',
    to: 'opd',
    distanceMeters: 18,
    turnFromTo: 'left',
    turnToFrom: 'right',
    instructionFromTo: {
      en: 'Turn into the West Wing entrance on your left (18 meters) to enter the OPD (Room G-104).',
      hi: 'अपने बाएं ओर पश्चिम विंग के प्रवेश द्वार से 18 मीटर अंदर जाकर ओपीडी (कक्ष G-104) में प्रवेश करें।',
      kn: 'ನಿಮ್ಮ ಎಡಭಾಗದಲ್ಲಿರುವ ಪಶ್ಚಿಮ ವಿಭಾಗದ ಪ್ರವೇಶದ್ವಾರದಲ್ಲಿ 18 ಮೀಟರ್ ನಡೆದು ಓಪಿಡಿ (ಕೊಠಡಿ G-104) ತಲುಪಿ.',
    },
    instructionToFrom: {
      en: 'Step out of OPD into the West corridor junction (18 meters).',
      hi: 'ओपीडी से बाहर निकलकर 18 मीटर दूर पश्चिम गलियारा जंक्शन पर आएं।',
      kn: 'ಓಪಿಡಿಯಿಂದ ಹೊರಬಂದು 18 ಮೀಟರ್ ದೂರದ ಪಶ್ಚಿಮ ಕಾರಿಡಾರ್ ಜಂಕ್ಷನ್ ತಲುಪಿ.',
    },
  },
  // West Corridor Junction <-> Pharmacy
  {
    from: 'g_corridor_west',
    to: 'pharmacy',
    distanceMeters: 22,
    turnFromTo: 'right',
    turnToFrom: 'left',
    instructionFromTo: {
      en: 'Follow the green Pharmacy signs north-west for 22 meters to reach the Pharmacy (Room G-108).',
      hi: 'फार्मेसी (कक्ष G-108) तक पहुंचने के लिए हरे साइनबोर्ड का पालन करते हुए उत्तर-पश्चिम की ओर 22 मीटर चलें।',
      kn: 'ಔಷಧಾಲಯ (ಕೊಠಡಿ G-108) ತಲುಪಲು ಹಸಿರು ಸೂಚನಾ ಫಲಕಗಳನ್ನು ಅನುಸರಿಸಿ ವಾಯುವ್ಯಕ್ಕೆ 22 ಮೀಟರ್ ನಡೆಯಿರಿ.',
    },
    instructionToFrom: {
      en: 'From the Pharmacy counter, walk 22 meters south-east to the West corridor junction.',
      hi: 'फार्मेसी काउंटर से पश्चिम गलियारा जंक्शन तक दक्षिण-पूर्व की ओर 22 मीटर चलें।',
      kn: 'ಫಾರ್ಮಸಿ ಕೌಂಟರ್‌ನಿಂದ ಪಶ್ಚಿಮ ಕಾರಿಡಾರ್ ಜಂಕ್ಷನ್‌ಗೆ ಆಗ್ನೇಯಕ್ಕೆ 22 ಮೀಟರ್ ನಡೆಯಿರಿ.',
    },
  },
  // Central Elevator Ground <-> East Corridor Junction
  {
    from: 'central_elevator_g',
    to: 'g_corridor_east',
    distanceMeters: 24,
    turnFromTo: 'right',
    turnToFrom: 'left',
    instructionFromTo: {
      en: 'From the Central Elevator lobby, turn east (right) and walk 24 meters down the East corridor.',
      hi: 'केंद्रीय लिफ्ट लॉबी से पूर्व (दाएं) मुड़ें और पूर्वी गलियारे में 24 मीटर चलें।',
      kn: 'ಕೇಂದ್ರ ಲಿಫ್ಟ್ ಲಾಬಿಯಿಂದ ಪೂರ್ವಕ್ಕೆ (ಬಲಕ್ಕೆ) ತಿರುಗಿ ಪೂರ್ವ ಕಾರಿಡಾರ್‌ನಲ್ಲಿ 24 ಮೀಟರ್ ನಡೆಯಿರಿ.',
    },
    instructionToFrom: {
      en: 'Walk 24 meters west along the corridor to reach the Central Elevator lobby.',
      hi: 'केंद्रीय लिफ्ट लॉबी तक पहुंचने के लिए गलियारे में पश्चिम की ओर 24 मीटर चलें।',
      kn: 'ಕೇಂದ್ರ ಲಿಫ್ಟ್ ಲಾಬಿ ತಲುಪಲು ಕಾರಿಡಾರ್‌ನಲ್ಲಿ ಪಶ್ಚಿಮಕ್ಕೆ 24 ಮೀಟರ್ ನಡೆಯಿರಿ.',
    },
  },
  // East Corridor Junction <-> Laboratory
  {
    from: 'g_corridor_east',
    to: 'laboratory',
    distanceMeters: 22,
    turnFromTo: 'left',
    turnToFrom: 'right',
    instructionFromTo: {
      en: 'Turn north-east toward the diagnostic wing and walk 22 meters to the Laboratory (Room G-112).',
      hi: 'डायग्नोस्टिक विंग की ओर उत्तर-पूर्व मुड़ें और प्रयोगशाला (कक्ष G-112) तक 22 मीटर चलें।',
      kn: 'ಡಯಾಗ್ನೋಸ್ಟಿಕ್ ವಿಭಾಗದ ಕಡೆಗೆ ಈಶಾನ್ಯಕ್ಕೆ ತಿರುಗಿ 22 ಮೀಟರ್ ನಡೆದು ಪ್ರಯೋಗಾಲಯ (ಕೊಠಡಿ G-112) ತಲುಪಿ.',
    },
    instructionToFrom: {
      en: 'Exit the Laboratory and walk 22 meters south-west to the East corridor junction.',
      hi: 'प्रयोगशाला से बाहर निकलें और पूर्व गलियारा जंक्शन तक दक्षिण-पश्चिम में 22 मीटर चलें।',
      kn: 'ಪ್ರಯೋಗಾಲಯದಿಂದ ಹೊರಬಂದು ಪೂರ್ವ ಕಾರಿಡಾರ್ ಜಂಕ್ಷನ್‌ಗೆ ನೈಋತ್ಯಕ್ಕೆ 22 ಮೀಟರ್ ನಡೆಯಿರಿ.',
    },
  },
  // East Corridor Junction <-> Emergency
  {
    from: 'g_corridor_east',
    to: 'emergency',
    distanceMeters: 20,
    turnFromTo: 'right',
    turnToFrom: 'left',
    instructionFromTo: {
      en: 'Follow the red Emergency signs east for 20 meters straight into the Emergency Department (Room G-101).',
      hi: 'लाल आपातकालीन संकेतों का पालन करते हुए पूर्व की ओर 20 मीटर चलें और आपातकालीन विभाग (कक्ष G-101) पहुंचें।',
      kn: 'ಕೆಂಪು ತುರ್ತು ಸೂಚನಾ ಫಲಕಗಳನ್ನು ಅನುಸರಿಸಿ ಪೂರ್ವಕ್ಕೆ 20 ಮೀಟರ್ ನಡೆದು ತುರ್ತು ಚಿಕಿತ್ಸಾ ವಿಭಾಗ (ಕೊಠಡಿ G-101) ತಲುಪಿ.',
    },
    instructionToFrom: {
      en: 'Exit Emergency toward the main East corridor junction (20 meters west).',
      hi: 'आपातकालीन विभाग से बाहर निकलकर 20 मीटर पश्चिम में मुख्य पूर्वी गलियारा जंक्शन पर आएं।',
      kn: 'ತುರ್ತು ವಿಭಾಗದಿಂದ ಹೊರಬಂದು 20 ಮೀಟರ್ ಪಶ್ಚಿಮದ ಪೂರ್ವ ಕಾರಿಡಾರ್ ಜಂಕ್ಷನ್‌ಗೆ ಬನ್ನಿ.',
    },
  },
  // Emergency <-> Emergency Gate
  {
    from: 'emergency',
    to: 'emergency_gate',
    distanceMeters: 18,
    turnFromTo: 'right',
    turnToFrom: 'straight',
    instructionFromTo: {
      en: 'Walk 18 meters south through the triage doors to the Emergency Gate.',
      hi: 'आपातकालीन प्रवेश द्वार तक ट्राइएज दरवाजों से दक्षिण की ओर 18 मीटर चलें।',
      kn: 'ತುರ್ತು ಚಿಕಿತ್ಸಾ ದ್ವಾರವನ್ನು ತಲುಪಲು ಟ್ರಯಾಜ್ ಬಾಗಿಲುಗಳ ಮೂಲಕ ದಕ್ಷಿಣಕ್ಕೆ 18 ಮೀಟರ್ ನಡೆಯಿರಿ.',
    },
    instructionToFrom: {
      en: 'Enter straight through the red Emergency Gate for 18 meters to reach the Emergency Triage Desk (Room G-101).',
      hi: 'लाल आपातकालीन द्वार से सीधे 18 मीटर अंदर आएं, आप आपातकालीन ट्राइएज डेस्क (कक्ष G-101) पहुंच जाएंगे।',
      kn: 'ಕೆಂಪು ತುರ್ತು ಪ್ರವೇಶದ್ವಾರದ ಮೂಲಕ ನೇರವಾಗಿ 18 ಮೀಟರ್ ಒಳಗೆ ಬಂದು ತುರ್ತು ಚಿಕಿತ್ಸಾ ಡೆಸ್ಕ್ (ಕೊಠಡಿ G-101) ತಲುಪಿ.',
    },
  },
  // Central Elevator Ground <-> Central Elevator 1st Floor
  {
    from: 'central_elevator_g',
    to: 'central_elevator_1',
    distanceMeters: 10,
    isElevator: true,
    turnFromTo: 'elevator-up',
    turnToFrom: 'elevator-down',
    instructionFromTo: {
      en: 'Take the Central Elevator up to the 1st Floor (press button "1"). Exit onto the 1st Floor landing.',
      hi: 'केंद्रीय लिफ्ट से पहली मंजिल पर जाएं (बटन "1" दबाएं)। पहली मंजिल लॉबी में बाहर आएं।',
      kn: 'ಕೇಂದ್ರ ಲಿಫ್ಟ್ ಮೂಲಕ ಮೊದಲ ಮಹಡಿಗೆ ಹೋಗಿ ("1" ಬಟನ್ ಒತ್ತಿ). ಮೊದಲ ಮಹಡಿ ಲಾಬಿಗೆ ಹೊರಬನ್ನಿ.',
    },
    instructionToFrom: {
      en: 'Take the Central Elevator down to the Ground Floor (press button "G"). Exit into the Ground Floor lobby.',
      hi: 'केंद्रीय लिफ्ट से भूतल पर नीचे जाएं (बटन "G" दबाएं)। भूतल लॉबी में बाहर आएं।',
      kn: 'ಕೇಂದ್ರ ಲಿಫ್ಟ್ ಮೂಲಕ ನೆಲ ಮಹಡಿಗೆ ಕೆಳಗೆ ಬನ್ನಿ ("G" ಬಟನ್ ಒತ್ತಿ). ನೆಲ ಮಹಡಿ ಲಾಬಿಗೆ ಹೊರಬನ್ನಿ.',
    },
  },
  // Central Elevator 1st Floor <-> 1st Floor Waiting Lounge
  {
    from: 'central_elevator_1',
    to: 'waiting_lounge_1',
    distanceMeters: 16,
    turnFromTo: 'straight',
    turnToFrom: 'straight',
    instructionFromTo: {
      en: 'Walk 16 meters opposite the 1st Floor elevator to reach the 1st Floor Waiting Lounge.',
      hi: 'पहली मंजिल की लिफ्ट के ठीक सामने 16 मीटर चलकर प्रतीक्षा कक्ष में पहुंचें।',
      kn: 'ಮೊದಲ ಮಹಡಿ ಲಿಫ್ಟ್ ಎದುರು 16 ಮೀಟರ್ ನಡೆದು ವಿಶ್ರಾಂತಿ ಕೊಠಡಿಯನ್ನು ತಲುಪಿ.',
    },
    instructionToFrom: {
      en: 'Walk 16 meters north from the 1st Floor Waiting Lounge to the Central Elevator.',
      hi: 'प्रतीक्षा कक्ष से उत्तर की ओर 16 मीटर चलकर केंद्रीय लिफ्ट पर आएं।',
      kn: 'ವಿಶ್ರಾಂತಿ ಕೊಠಡಿಯಿಂದ ಉತ್ತರಕ್ಕೆ 16 ಮೀಟರ್ ನಡೆದು ಕೇಂದ್ರ ಲಿಫ್ಟ್ ತಲುಪಿ.',
    },
  },
  // Central Elevator 1st Floor <-> Radiology
  {
    from: 'central_elevator_1',
    to: 'radiology',
    distanceMeters: 32,
    turnFromTo: 'left',
    turnToFrom: 'right',
    instructionFromTo: {
      en: 'Turn left from the 1st Floor elevator and walk 32 meters down the West Wing corridor to Radiology (Room F-206).',
      hi: 'पहली मंजिल की लिफ्ट से बाएं मुड़ें और पश्चिम विंग गलियारे में 32 मीटर चलकर रेडियोलॉजी (कक्ष F-206) पहुंचें।',
      kn: 'ಮೊದಲ ಮಹಡಿ ಲಿಫ್ಟ್‌ನಿಂದ ಎಡಕ್ಕೆ ತಿರುಗಿ ಪಶ್ಚಿಮ ಕಾರಿಡಾರ್‌ನಲ್ಲಿ 32 ಮೀಟರ್ ನಡೆದು ರೇಡಿಯಾಲಜಿ (ಕೊಠಡಿ F-206) ತಲುಪಿ.',
    },
    instructionToFrom: {
      en: 'Exit Radiology and walk 32 meters east along the corridor to the 1st Floor Central Elevator.',
      hi: 'रेडियोलॉजी से बाहर निकलें और गलियारे में पूर्व की ओर 32 मीटर चलकर केंद्रीय लिफ्ट पर आएं।',
      kn: 'ರೇಡಿಯಾಲಜಿಯಿಂದ ಹೊರಬಂದು ಕಾರಿಡಾರ್‌ನಲ್ಲಿ ಪೂರ್ವಕ್ಕೆ 32 ಮೀಟರ್ ನಡೆದು ಕೇಂದ್ರ ಲಿಫ್ಟ್ ತಲುಪಿ.',
    },
  },
  // Central Elevator 1st Floor <-> Cardiology
  {
    from: 'central_elevator_1',
    to: 'cardiology',
    distanceMeters: 32,
    turnFromTo: 'right',
    turnToFrom: 'left',
    instructionFromTo: {
      en: 'Turn right from the 1st Floor elevator and walk 32 meters down the East Wing corridor to Cardiology (Room F-202).',
      hi: 'पहली मंजिल की लिफ्ट से दाएं मुड़ें और पूर्वी विंग गलियारे में 32 मीटर चलकर कार्डियोलॉजी (कक्ष F-202) पहुंचें।',
      kn: 'ಮೊದಲ ಮಹಡಿ ಲಿಫ್ಟ್‌ನಿಂದ ಬಲಕ್ಕೆ ತಿರುಗಿ ಪೂರ್ವ ಕಾರಿಡಾರ್‌ನಲ್ಲಿ 32 ಮೀಟರ್ ನಡೆದು ಕಾರ್ಡಿಯಾಲಜಿ (ಕೊಠಡಿ F-202) ತಲುಪಿ.',
    },
    instructionToFrom: {
      en: 'Exit Cardiology and walk 32 meters west along the corridor to the 1st Floor Central Elevator.',
      hi: 'कार्डियोलॉजी से बाहर निकलें और गलियारे में पश्चिम की ओर 32 मीटर चलकर केंद्रीय लिफ्ट पर आएं।',
      kn: 'ಕಾರ್ಡಿಯಾಲಜಿಯಿಂದ ಹೊರಬಂದು ಕಾರಿಡಾರ್‌ನಲ್ಲಿ ಪಶ್ಚಿಮಕ್ಕೆ 32 ಮೀಟರ್ ನಡೆದು ಕೇಂದ್ರ ಲಿಫ್ಟ್ ತಲುಪಿ.',
    },
  },
];

export const DEPARTMENT_IDS = [
  'cardiology',
  'emergency',
  'opd',
  'pharmacy',
  'laboratory',
  'radiology',
] as const;

export const LANDMARK_IDS = [
  'main_entrance',
  'reception',
  'billing_desk',
  'central_elevator_g',
  'emergency_gate',
  'central_elevator_1',
  'waiting_lounge_1',
] as const;

export function getNodeById(id: string): HospitalNode | undefined {
  return HOSPITAL_NODES.find((n) => n.id === id);
}

export function getDepartments(): HospitalNode[] {
  return HOSPITAL_NODES.filter((n) => n.kind === 'department');
}

export function getLandmarks(): HospitalNode[] {
  return HOSPITAL_NODES.filter((n) => n.kind === 'landmark');
}

export function getSelectableLocations(): HospitalNode[] {
  return HOSPITAL_NODES.filter((n) => n.kind !== 'corridor');
}

function getArrivalLine(dest: HospitalNode, lang: LanguageCode): string {
  const name = dest.name[lang];
  if (lang === 'hi') {
    return `आप ${name} (${dest.code}) पहुंच गए हैं। ${dest.landmarkHint.hi} के पास प्रवेश करें।`;
  }
  if (lang === 'kn') {
    return `ನೀವು ${name} (${dest.code}) ತಲುಪಿದ್ದೀರಿ. ${dest.landmarkHint.kn} ಬಳಿ ಒಳಗೆ ಪ್ರವೇಶಿಸಿ.`;
  }
  return `You have arrived at ${name} (${dest.code}). Look for the ${dest.landmarkHint.en}.`;
}

export function computeHospitalRoute(
  originId: string,
  destinationId: string,
  lang: LanguageCode
): ComputedRoute | null {
  const origin = getNodeById(originId);
  const destination = getNodeById(destinationId);
  if (!origin || !destination) return null;

  if (originId === destinationId) {
    const sameStep: RouteStep = {
      stepNumber: 1,
      fromNodeId: originId,
      toNodeId: destinationId,
      floor: origin.floor,
      turn: 'arrive',
      distanceMeters: 0,
      instruction:
        lang === 'hi'
          ? `आप पहले से ही ${origin.name.hi} (${origin.code}) के पास हैं।`
          : lang === 'kn'
            ? `ನೀವು ಈಗಾಗಲೇ ${origin.name.kn} (${origin.code}) ಬಳಿ ಇದ್ದೀರಿ.`
            : `You are already at ${origin.name.en} (${origin.code}).`,
    };
    return {
      originId,
      destinationId,
      originName: origin.name[lang],
      destinationName: destination.name[lang],
      totalDistanceMeters: 0,
      estimatedMinutes: 0,
      floorsInvolved: [origin.floor],
      usesElevator: false,
      wheelchairAccessible: true,
      nodePath: [originId],
      groundPathPoints: origin.floor === 'ground' ? [{ x: origin.x, y: origin.y }] : [],
      firstPathPoints: origin.floor === 'first' ? [{ x: origin.x, y: origin.y }] : [],
      steps: [sameStep],
      spokenSummary: sameStep.instruction,
    };
  }

  // Build adjacency list
  const adj = new Map<
    string,
    Array<{
      nextId: string;
      weight: number;
      edge: HospitalEdge;
      forward: boolean;
    }>
  >();
  for (const node of HOSPITAL_NODES) {
    adj.set(node.id, []);
  }
  for (const edge of HOSPITAL_EDGES) {
    adj.get(edge.from)?.push({
      nextId: edge.to,
      weight: edge.distanceMeters,
      edge,
      forward: true,
    });
    adj.get(edge.to)?.push({
      nextId: edge.from,
      weight: edge.distanceMeters,
      edge,
      forward: false,
    });
  }

  // Dijkstra
  const dist = new Map<string, number>();
  const prev = new Map<string, { nodeId: string; edge: HospitalEdge; forward: boolean } | null>();
  const visited = new Set<string>();

  for (const node of HOSPITAL_NODES) {
    dist.set(node.id, Infinity);
    prev.set(node.id, null);
  }
  dist.set(originId, 0);

  while (true) {
    let closest: string | null = null;
    let closestDist = Infinity;
    for (const [id, d] of dist.entries()) {
      if (!visited.has(id) && d < closestDist) {
        closest = id;
        closestDist = d;
      }
    }
    if (!closest || closest === destinationId) break;
    visited.add(closest);

    for (const neighbor of adj.get(closest) ?? []) {
      if (visited.has(neighbor.nextId)) continue;
      const alt = closestDist + neighbor.weight;
      if (alt < (dist.get(neighbor.nextId) ?? Infinity)) {
        dist.set(neighbor.nextId, alt);
        prev.set(neighbor.nextId, {
          nodeId: closest,
          edge: neighbor.edge,
          forward: neighbor.forward,
        });
      }
    }
  }

  if ((dist.get(destinationId) ?? Infinity) === Infinity) return null;

  const nodePath: string[] = [];
  const edgeTraversal: Array<{ edge: HospitalEdge; forward: boolean; fromId: string; toId: string }> =
    [];
  let cursor: string | null = destinationId;
  while (cursor) {
    nodePath.unshift(cursor);
    const p = prev.get(cursor);
    if (p) {
      edgeTraversal.unshift({
        edge: p.edge,
        forward: p.forward,
        fromId: p.nodeId,
        toId: cursor,
      });
      cursor = p.nodeId;
    } else {
      cursor = null;
    }
  }

  const steps: RouteStep[] = edgeTraversal.map((item, idx) => {
    const toNode = getNodeById(item.toId)!;
    const instruction = item.forward
      ? item.edge.instructionFromTo[lang]
      : item.edge.instructionToFrom[lang];
    const turn = item.forward ? item.edge.turnFromTo : item.edge.turnToFrom;
    return {
      stepNumber: idx + 1,
      fromNodeId: item.fromId,
      toNodeId: item.toId,
      floor: toNode.floor,
      turn,
      distanceMeters: item.edge.distanceMeters,
      instruction,
    };
  });

  // Add arrival confirmation step
  steps.push({
    stepNumber: steps.length + 1,
    fromNodeId: destinationId,
    toNodeId: destinationId,
    floor: destination.floor,
    turn: 'arrive',
    distanceMeters: 0,
    instruction: getArrivalLine(destination, lang),
  });

  const totalDistanceMeters = dist.get(destinationId) ?? 0;
  const usesElevator = edgeTraversal.some((e) => Boolean(e.edge.isElevator));
  const estimatedMinutes = Math.max(
    1,
    Math.ceil(totalDistanceMeters / 40) + (usesElevator ? 1 : 0)
  );

  const groundPathPoints: Array<{ x: number; y: number }> = [];
  const firstPathPoints: Array<{ x: number; y: number }> = [];
  const floorsSet = new Set<FloorId>();

  for (const id of nodePath) {
    const node = getNodeById(id);
    if (!node) continue;
    floorsSet.add(node.floor);
    if (node.floor === 'ground') {
      groundPathPoints.push({ x: node.x, y: node.y });
    } else {
      firstPathPoints.push({ x: node.x, y: node.y });
    }
  }

  const intro =
    lang === 'hi'
      ? `${origin.name.hi} से ${destination.name.hi} तक रास्ता। कुल दूरी लगभग ${totalDistanceMeters} मीटर, समय लगभग ${estimatedMinutes} मिनट।`
      : lang === 'kn'
        ? `${origin.name.kn} ಇಂದ ${destination.name.kn} ಗೆ ಮಾರ್ಗ. ಒಟ್ಟು ದೂರ ಸುಮಾರು ${totalDistanceMeters} ಮೀಟರ್, ಸಮಯ ಸುಮಾರು ${estimatedMinutes} ನಿಮಿಷಗಳು.`
        : `Directions from ${origin.name.en} to ${destination.name.en}. Total distance is about ${totalDistanceMeters} meters, taking around ${estimatedMinutes} minute${estimatedMinutes > 1 ? 's' : ''}.`;

  const spokenSteps = steps
    .map((s) =>
      lang === 'hi'
        ? `चरण ${s.stepNumber}: ${s.instruction}`
        : lang === 'kn'
          ? `ಹಂತ ${s.stepNumber}: ${s.instruction}`
          : `Step ${s.stepNumber}: ${s.instruction}`
    )
    .join(' ');

  return {
    originId,
    destinationId,
    originName: origin.name[lang],
    destinationName: destination.name[lang],
    totalDistanceMeters,
    estimatedMinutes,
    floorsInvolved: Array.from(floorsSet),
    usesElevator,
    wheelchairAccessible: true,
    nodePath,
    groundPathPoints,
    firstPathPoints,
    steps,
    spokenSummary: `${intro} ${spokenSteps}`,
  };
}

export function getHospitalKnowledgeSummary(): string {
  const departments = getDepartments()
    .map(
      (d) =>
        `- ${d.name.en} (id: ${d.id}, code: ${d.code}, floor: ${d.floor === 'ground' ? 'Ground Floor' : 'First Floor'}, hours: ${d.hours.en}, description: ${d.shortDesc.en}, hint: ${d.landmarkHint.en})`
    )
    .join('\n');

  const landmarks = getLandmarks()
    .map(
      (l) =>
        `- ${l.name.en} (id: ${l.id}, code: ${l.code}, floor: ${l.floor === 'ground' ? 'Ground Floor' : 'First Floor'}, description: ${l.shortDesc.en})`
    )
    .join('\n');

  return `SAMPLE HOSPITAL MAP (DEMONSTRATION PROTOTYPE ONLY):
Facility: VoiceCare Sample Medical Center (2 Floors: Ground Floor and First Floor, connected by Central Elevator, 100% wheelchair accessible).

DEPARTMENTS:
${departments}

LANDMARKS & STARTING POINTS:
${landmarks}`;
}
