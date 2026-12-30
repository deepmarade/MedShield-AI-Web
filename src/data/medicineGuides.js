/**
 * Plain-language educational Medicine Information Guides (~8th-grade reading level).
 *
 * SAFETY & EDITORIAL RULES:
 * - General education only — NOT personalized medical advice, diagnosis, or prescriptions.
 * - Never instruct users to start, stop, or change a dose on their own.
 * - Define medical terms clearly in everyday language.
 * - Always tell users to verify with a doctor, pharmacist, or their exact product leaflet.
 */

export const GUIDE_DISCLAIMER =
  'This information is for general education only and does not replace advice from a doctor or pharmacist. Always talk to a healthcare professional before starting, stopping, or changing any medicine.';

export const GUIDE_CONDITIONS = [
  'All conditions',
  'Pain & Fever',
  'Acidity & Stomach',
  'Allergies',
  'Bacterial Infections',
  'Diabetes',
  'Blood Pressure',
  'Nausea & Vomiting'
];

export const MEDICINE_GUIDES = [
  {
    id: 'paracetamol',
    matchKeywords: ['paracetamol', 'acetaminophen', 'dolo', 'crocin', 'calpol', 'tylenol', 'combiflam', 'zerodol'],
    genericName: 'Paracetamol (also called Acetaminophen in the US)',
    brandNames: ['Dolo-650', 'Crocin Advance', 'Calpol', 'Tylenol'],
    category: 'Pain & Fever',
    prescriptionType: 'Commonly sold over the counter (OTC)',
    dosageForm: 'Tablet, capsule, or liquid syrup/suspension',
    shortSummary: 'Common medicine used to lower fever and ease mild-to-moderate everyday pain.',
    purpose: {
      intro: 'Paracetamol lowers a high temperature (fever) and calms mild-to-moderate pain.',
      bullets: [
        'Headaches and mild migraines',
        'Muscle aches, backache, and joint soreness',
        'Toothache and menstrual (period) cramps',
        'Fever from colds, flu, or mild illness'
      ],
      notFor: 'It does not treat the root cause of an infection or heavy swelling/inflammation.'
    },
    howToUse: {
      form: 'Tablets (often 500 mg or 650 mg) or liquid suspension (for children)',
      typicalDose: 'Follow your package label. For healthy adults, packs commonly list 1–2 standard tablets per dose. Never pass the 24-hour maximum printed on your pack.',
      foodTiming: 'Can be taken with or without food. Taking it after a light snack may feel gentler on an upset stomach.',
      steps: [
        'Check the pack label for the exact strength (for example, 500 mg vs 650 mg) and expiry date.',
        'Drink a full glass of plain water with each tablet.',
        'Swallow standard tablets whole unless your pack says you may chew or dissolve them.',
        'Write down the time you took a dose so you wait at least 4–6 hours before another dose (as listed on the pack).'
      ]
    },
    commonSideEffects: [
      'Usually well tolerated at normal label doses.',
      'Occasional mild stomach upset or nausea (feeling sick).',
      'Rare mild skin rash.'
    ],
    seriousSideEffects: [
      'Severe allergic reaction: swelling of your face, lips, tongue, or throat, hives, or trouble breathing — get emergency help right away.',
      'Possible overdose (taking more than the 24-hour pack limit): seek urgent medical care immediately, even if you feel fine. Liver damage may not show signs at first.',
      'Yellow skin or eyes (jaundice — a sign of liver trouble), dark urine, or severe pain in the upper-right belly.'
    ],
    warnings: [
      { group: 'Liver or kidney disease', note: 'You may need a lower daily limit or a different medicine. Ask your doctor first.' },
      { group: 'Alcohol use', note: 'Regular heavy drinking increases the risk of liver harm with paracetamol.' },
      { group: 'Children', note: 'Do not guess adult doses for kids. Children need a dose based on age and body weight (usually liquid).' },
      { group: 'Pregnancy & breastfeeding', note: 'Check with your doctor or pharmacist before use to confirm the right dose and safety for you.' },
      { group: 'Older adults / low body weight', note: 'Adults under 50 kg or frail older adults may need a lower maximum daily dose.' }
    ],
    interactions: [
      'Other cold, flu, or pain medicines that already contain paracetamol/acetaminophen (taking two together can cause accidental overdose).',
      'Warfarin (a blood thinner that slows clotting): frequent regular use may raise bleeding risk.',
      'Certain seizure or tuberculosis medicines (such as carbamazepine, phenytoin, or rifampicin) — ask a pharmacist to check.'
    ],
    storage: [
      'Keep in a cool, dry place away from heat, sunlight, and bathroom moisture.',
      'Leave tablets inside their original blister strip so you can always see the name and expiry date.',
      'Store safely out of sight and reach of children.'
    ],
    lastReviewed: '2026-12-31'
  },
  {
    id: 'ibuprofen',
    matchKeywords: ['ibuprofen', 'brufen', 'advil', 'motrin', 'combiflam'],
    genericName: 'Ibuprofen',
    brandNames: ['Brufen', 'Advil', 'Motrin'],
    category: 'Pain & Fever',
    prescriptionType: 'Commonly OTC (higher strengths require a prescription)',
    dosageForm: 'Tablet, capsule, liquid suspension, or topical gel',
    shortSummary: 'Pain reliever that also calms swelling (inflammation) and reduces fever.',
    purpose: {
      intro: 'Ibuprofen is an NSAID — a type of medicine that eases pain, fever, and swelling (redness or puffiness).',
      bullets: [
        'Muscle sprains, back pain, and sports aches',
        'Dental (tooth) pain and period cramps',
        'Headaches and minor joint stiffness',
        'Fever relief'
      ],
      notFor: 'It is not right for people with active stomach ulcers or certain kidney/heart conditions unless a doctor says so.'
    },
    howToUse: {
      form: 'Oral tablets/capsules (common strengths: 200 mg, 400 mg) or liquid',
      typicalDose: 'Use the lowest dose needed for the shortest time, following your pack label or doctor’s instructions.',
      foodTiming: 'Take with food, milk, or right after a meal to help protect your stomach lining.',
      steps: [
        'Confirm your exact tablet strength on the strip before taking it.',
        'Eat a small meal or snack first to lower the chance of stomach upset.',
        'Swallow whole with a full glass of water.',
        'Avoid lying flat right after swallowing if you get heartburn easily.'
      ]
    },
    commonSideEffects: [
      'Stomach upset, heartburn, or mild nausea.',
      'Gas or mild dizziness.',
      'Mild headache (less common).'
    ],
    seriousSideEffects: [
      'Signs of stomach bleeding: black/tarry stools, coughing blood, or vomit that looks like coffee grounds — get urgent care.',
      'Severe chest pain, sudden shortness of breath, or weakness on one side of the body.',
      'Severe allergic reaction: swelling of face/throat, wheezing, or widespread rash/blisters.',
      'Very little urination or sudden leg/ankle swelling (possible kidney warning sign).'
    ],
    warnings: [
      { group: 'Stomach ulcers / acidity', note: 'Can irritate the stomach lining; check with a doctor before using.' },
      { group: 'Kidney, liver, or heart disease', note: 'NSAIDs can strain the kidneys and raise blood pressure or heart risks.' },
      { group: 'Asthma', note: 'In some people with asthma, ibuprofen can trigger breathing trouble or wheezing.' },
      { group: 'Pregnancy & breastfeeding', note: 'Especially avoid during later pregnancy unless a doctor directs otherwise. Always ask first.' },
      { group: 'Children & elderly', note: 'Children need weight-based doses. Older adults have a higher risk of stomach or kidney side effects.' }
    ],
    interactions: [
      'Other NSAIDs (like aspirin, diclofenac, naproxen) — combining raises stomach bleeding risk.',
      'Blood thinners (like warfarin) or steroid tablets.',
      'Certain blood pressure medicines and water pills (diuretics).'
    ],
    storage: [
      'Store tightly closed in a cool, dry place below 25°C–30°C.',
      'Keep away from direct sunlight and damp areas.',
      'Keep out of reach of children.'
    ],
    lastReviewed: '2026-12-31'
  },
  {
    id: 'pantoprazole',
    matchKeywords: ['pantoprazole', 'pan-40', 'pan 40', 'pan-d', 'pantocid'],
    genericName: 'Pantoprazole Sodium',
    brandNames: ['Pan-40', 'Pantocid', 'Protonix'],
    category: 'Acidity & Stomach',
    prescriptionType: 'Typically prescription (confirm local rules)',
    dosageForm: 'Gastro-resistant (delayed-release) tablet',
    shortSummary: 'Reduces excess stomach acid to help relieve acid reflux, heartburn, and protect the stomach.',
    purpose: {
      intro: 'Pantoprazole is a proton pump inhibitor (PPI) — a medicine that lowers the amount of acid your stomach makes.',
      bullets: [
        'Acid reflux (GERD — acid rising into the chest or throat)',
        'Frequent heartburn and sour belching',
        'Helping stomach ulcers heal',
        'Protecting the stomach from certain painkillers when prescribed'
      ],
      notFor: 'It is not an instant antacid for quick 5-minute relief; it works steadily over days.'
    },
    howToUse: {
      form: 'Gastro-resistant tablet (commonly 40 mg) — coated to survive stomach acid',
      typicalDose: 'Follow your doctor’s prescription. It is commonly taken once daily (sometimes twice daily when directed).',
      foodTiming: 'Usually taken on an empty stomach, about 30–60 minutes before a meal (often breakfast).',
      steps: [
        'Take it at roughly the same time each morning (or as your doctor instructed).',
        'Swallow the tablet whole with plain water.',
        'Do NOT crush, split, or chew — breaking the special coating stops it from working properly.',
        'Keep taking it for the full course prescribed; do not stop suddenly without checking your doctor.'
      ]
    },
    commonSideEffects: [
      'Mild headache or dizziness.',
      'Mild diarrhea, gas, or stomach discomfort.',
      'Mild nausea.'
    ],
    seriousSideEffects: [
      'Severe, watery diarrhea that does not stop (possible gut infection).',
      'New or worsening rash with joint pain or skin blistering.',
      'Signs of very low magnesium after long use: muscle cramps, shaky feeling, or fast/uneven heartbeat.',
      'Severe allergic reaction: swelling of face/throat or trouble breathing.'
    ],
    warnings: [
      { group: 'Liver disease', note: 'Let your doctor know if you have liver problems; dose checks may be needed.' },
      { group: 'Long-term use', note: 'Taking acid reducers for many months may affect vitamin B12, magnesium, or bone strength — follow up with your doctor.' },
      { group: 'Pregnancy & breastfeeding', note: 'Only use if your doctor advises it.' },
      { group: 'Unexplained warning symptoms', note: 'See a doctor promptly for trouble swallowing, vomiting blood, or sudden weight loss.' }
    ],
    interactions: [
      'Blood thinners (like warfarin) or clopidogrel (a medicine that prevents blood clots) — ask your doctor to review.',
      'Certain HIV medicines (like rilpivirine) and antifungal tablets that need stomach acid to absorb.',
      'High-dose methotrexate.'
    ],
    storage: [
      'Keep in the original moisture-proof blister strip.',
      'Store at room temperature in a cool, dry place away from children.'
    ],
    lastReviewed: '2026-12-31'
  },
  {
    id: 'omeprazole',
    matchKeywords: ['omeprazole', 'omez', 'prilosec'],
    genericName: 'Omeprazole',
    brandNames: ['Omez', 'Prilosec'],
    category: 'Acidity & Stomach',
    prescriptionType: 'Prescription or OTC (depends on strength/region)',
    dosageForm: 'Delayed-release capsule or tablet',
    shortSummary: 'Lowers stomach acid to soothe frequent heartburn, acid reflux, and stomach ulcers.',
    purpose: {
      intro: 'Omeprazole is an acid reducer (proton pump inhibitor / PPI) that dials down acid production in the stomach.',
      bullets: [
        'Frequent heartburn and acid reflux (GERD)',
        'Stomach and upper-gut ulcers',
        'Indigestion linked to excess acid'
      ],
      notFor: 'Does not give instant relief for a single sudden wave of heartburn.'
    },
    howToUse: {
      form: 'Delayed-release capsule (often 20 mg)',
      typicalDose: 'Follow your doctor’s directions or pack label (commonly once daily).',
      foodTiming: 'Take before a meal (typically 30–60 minutes before breakfast).',
      steps: [
        'Swallow the capsule whole with water.',
        'Do NOT chew or crush the tiny beads inside the capsule.',
        'Stick to a steady daily schedule if prescribed for a set course.'
      ]
    },
    commonSideEffects: [
      'Headache or mild stomach pain.',
      'Mild nausea, gas, or constipation/diarrhea.'
    ],
    seriousSideEffects: [
      'Severe, persistent diarrhea or stomach cramps.',
      'Severe allergic reaction: swelling of lips/throat, hives, or difficulty breathing.',
      'Unusual tiredness, yellow skin/eyes, or muscle spasms during long-term use.'
    ],
    warnings: [
      { group: 'Liver concerns', note: 'Ask your doctor before starting.' },
      { group: 'Pregnancy & breastfeeding', note: 'Check with your healthcare provider first.' },
      { group: 'Long-term use & older adults', note: 'Long use should be reviewed regularly by a doctor (bone/vitamin checks).' }
    ],
    interactions: [
      'Clopidogrel (a heart/clot-prevention medicine — omeprazole can make it work less well).',
      'Warfarin, diazepam, phenytoin, and certain HIV or antifungal medicines.'
    ],
    storage: [
      'Store in a cool, dry place away from heat and moisture.',
      'Keep sealed until ready to take and away from children.'
    ],
    lastReviewed: '2026-12-31'
  },
  {
    id: 'cetirizine',
    matchKeywords: ['cetirizine', 'cetzine', 'cetrizet', 'okacet', 'zyrtec', 'levocetirizine', 'montair'],
    genericName: 'Cetirizine Hydrochloride',
    brandNames: ['Cetzine', 'Cetrizet', 'Okacet', 'Zyrtec'],
    category: 'Allergies',
    prescriptionType: 'Commonly OTC (check local guidance)',
    dosageForm: 'Tablet or oral syrup',
    shortSummary: 'Antihistamine that calms sneezing, runny nose, itchy eyes, and allergic skin hives.',
    purpose: {
      intro: 'Cetirizine is an antihistamine — it blocks histamine, a natural chemical your body releases during an allergy.',
      bullets: [
        'Seasonal or dust allergies (sneezing, runny or itchy nose)',
        'Watery, itchy eyes',
        'Itchy skin rashes and hives (raised itchy bumps)'
      ],
      notFor: 'It does NOT treat severe life-threatening allergic reactions (swollen throat or trouble breathing).'
    },
    howToUse: {
      form: 'Tablet (often 10 mg) or liquid syrup',
      typicalDose: 'Follow your pack label or doctor’s directions (adults often take it once daily).',
      foodTiming: 'Can be taken with or without food. Many people take it in the evening if it makes them sleepy.',
      steps: [
        'Swallow the tablet whole with water.',
        'See how it affects your alertness before driving or using machines.',
        'Avoid combining with alcohol, which can increase drowsiness.'
      ]
    },
    commonSideEffects: [
      'Sleepiness or feeling tired (milder than older allergy pills, but still possible).',
      'Dry mouth.',
      'Mild headache or stomach upset.'
    ],
    seriousSideEffects: [
      'Severe allergic reaction: swelling of face, tongue, or throat, or trouble breathing — seek emergency care.',
      'Very fast or pounding heartbeat.',
      'Trouble passing urine or extreme confusion (rare).'
    ],
    warnings: [
      { group: 'Kidney disease', note: 'Kidney problems slow down clearing this medicine — ask your doctor for the right dose.' },
      { group: 'Driving & machinery', note: 'Do not drive if you feel drowsy or slow to react.' },
      { group: 'Children & elderly', note: 'Children need age-appropriate liquid/dose guidance; older adults may feel sleepier.' },
      { group: 'Pregnancy & breastfeeding', note: 'Check with your doctor or pharmacist before using.' }
    ],
    interactions: [
      'Alcohol and sedating medicines (sleeping pills, anxiety medicines, strong painkillers) — can cause heavy drowsiness.',
      'Other antihistamines (avoid doubling up unless directed).'
    ],
    storage: [
      'Keep in a cool, dry place below 25°C–30°C.',
      'Keep away from children.'
    ],
    lastReviewed: '2026-12-31'
  },
  {
    id: 'amoxicillin',
    matchKeywords: ['amoxicillin', 'amoxycillin', 'mox', 'augmentin', 'amoxil'],
    genericName: 'Amoxicillin',
    brandNames: ['Mox', 'Amoxil', 'Augmentin (with clavulanic acid)'],
    category: 'Bacterial Infections',
    prescriptionType: 'Prescription only (requires a doctor)',
    dosageForm: 'Capsule, tablet, or oral suspension',
    shortSummary: 'Antibiotic used to treat infections caused by bacteria — never colds or flu.',
    purpose: {
      intro: 'Amoxicillin is a penicillin-type antibiotic — a medicine that kills certain harmful bacteria.',
      bullets: [
        'Ear, throat, and sinus bacterial infections (when diagnosed)',
        'Certain chest/lung bacterial infections',
        'Some urinary or skin bacterial infections'
      ],
      notFor: 'Does NOT work on viral illnesses like the common cold, flu, or most coughs.'
    },
    howToUse: {
      form: 'Capsule, tablet, or liquid suspension',
      typicalDose: 'Take ONLY the exact dose and schedule prescribed by your doctor.',
      foodTiming: 'Can be taken with or without food. Taking with a snack may reduce mild stomach upset.',
      steps: [
        'Space doses evenly throughout the day as instructed on your prescription label.',
        'If using liquid, shake the bottle well and measure with a proper dosing spoon/syringe (not a kitchen spoon).',
        'Finish the full prescribed course even if you start feeling better — stopping early can let the infection return.'
      ]
    },
    commonSideEffects: [
      'Mild stomach upset, nausea, or loose stools.',
      'Mild skin rash or yeast infection (thrush).'
    ],
    seriousSideEffects: [
      'Severe allergic reaction (especially if allergic to penicillin): hives, swelling of face/throat, or trouble breathing — get emergency care immediately.',
      'Severe watery or bloody diarrhea with stomach cramps.',
      'Yellow skin/eyes or dark urine.'
    ],
    warnings: [
      { group: 'Penicillin allergy', note: 'Never take amoxicillin if you have had an allergic reaction to penicillin or related antibiotics.' },
      { group: 'Kidney disease', note: 'Your doctor may adjust your dose schedule.' },
      { group: 'Pregnancy & breastfeeding', note: 'Confirm safety and dosing directly with your prescribing doctor.' },
      { group: 'Antibiotic safety', note: 'Never share leftover antibiotics or save them for a future illness.' }
    ],
    interactions: [
      'Warfarin (blood thinner) — may increase bleeding risk.',
      'Methotrexate and probenecid.',
      'Tell your pharmacist about every medicine or supplement you take.'
    ],
    storage: [
      'Keep capsules/tablets in a cool, dry place away from moisture.',
      'Mixed liquid suspensions often need refrigeration and have a short discard window — check the pharmacy label.'
    ],
    lastReviewed: '2026-12-31'
  },
  {
    id: 'azithromycin',
    matchKeywords: ['azithromycin', 'azithral', 'azee', 'z-pak'],
    genericName: 'Azithromycin',
    brandNames: ['Azithral', 'Azee', 'Zithromax'],
    category: 'Bacterial Infections',
    prescriptionType: 'Prescription only (requires a doctor)',
    dosageForm: 'Tablet, capsule, or liquid suspension',
    shortSummary: 'Antibiotic prescribed for specific bacterial infections, often as a short course.',
    purpose: {
      intro: 'Azithromycin is a macrolide antibiotic used when a doctor diagnoses a bacterial infection.',
      bullets: [
        'Certain respiratory (throat, sinus, chest) bacterial infections',
        'Specific ear or skin bacterial infections',
        'Other targeted infections confirmed by a doctor'
      ],
      notFor: 'Does NOT treat viruses such as common colds or flu.'
    },
    howToUse: {
      form: 'Tablet (commonly 250 mg or 500 mg) or liquid suspension',
      typicalDose: 'Follow your doctor’s exact prescribed dose and number of days.',
      foodTiming: 'Standard tablets can usually be taken with or without food. Check your specific pack label.',
      steps: [
        'Take at the same time each day during your prescribed course.',
        'Swallow tablets whole with water.',
        'Complete the full prescribed course unless a doctor tells you to stop.'
      ]
    },
    commonSideEffects: [
      'Mild stomach cramps, nausea, or loose stools.',
      'Mild headache.'
    ],
    seriousSideEffects: [
      'Fast, pounding, or irregular heartbeat, or sudden fainting/dizziness — get urgent medical care.',
      'Severe allergic reaction: swelling of face/throat or trouble breathing.',
      'Severe watery diarrhea or yellow skin/eyes.'
    ],
    warnings: [
      { group: 'Heart rhythm problems', note: 'Tell your doctor if you have irregular heartbeat history (QT prolongation) or low potassium/magnesium.' },
      { group: 'Liver disease', note: 'Use only with medical supervision.' },
      { group: 'Pregnancy & breastfeeding', note: 'Always check with your doctor before taking.' }
    ],
    interactions: [
      'Antacids containing aluminum or magnesium (can lower absorption if taken at the exact same time).',
      'Certain heart rhythm medicines and blood thinners (warfarin).'
    ],
    storage: [
      'Store tablets in a cool, dry place below 30°C.',
      'Keep out of reach of children.'
    ],
    lastReviewed: '2026-12-31'
  },
  {
    id: 'metformin',
    matchKeywords: ['metformin', 'glycomet', 'glucophage'],
    genericName: 'Metformin Hydrochloride',
    brandNames: ['Glycomet', 'Glucophage'],
    category: 'Diabetes',
    prescriptionType: 'Prescription only (long-term care)',
    dosageForm: 'Tablet or extended-release (ER/SR) tablet',
    shortSummary: 'Helps lower blood sugar levels in people with type 2 diabetes.',
    purpose: {
      intro: 'Metformin helps your body respond better to insulin (the hormone that moves sugar from your blood into your cells) and lowers how much sugar your liver releases.',
      bullets: [
        'Managing blood sugar in type 2 diabetes (alongside healthy diet and activity)',
        'Sometimes prescribed by doctors for related hormone conditions'
      ],
      notFor: 'Does not replace regular blood-sugar monitoring or medical check-ups.'
    },
    howToUse: {
      form: 'Immediate-release or extended-release (SR/ER) tablet',
      typicalDose: 'Follow your doctor’s exact prescription. Never change your dose on your own.',
      foodTiming: 'Usually taken with meals to reduce stomach upset.',
      steps: [
        'Take with a meal and a full glass of water.',
        'If taking extended-release (ER/SR) tablets, swallow them whole — do NOT crush or chew.',
        'Keep a regular schedule and attend follow-up lab checks with your doctor.'
      ]
    },
    commonSideEffects: [
      'Stomach upset, nausea, gas, or loose stools (often improves after the first few weeks).',
      'Metallic taste in the mouth.'
    ],
    seriousSideEffects: [
      'Rare but serious lactic acidosis (acid buildup in blood): extreme tiredness, unusual muscle pain, cold hands/feet, trouble breathing, or severe stomach pain — get emergency care immediately.',
      'Severe low blood sugar symptoms (mainly if combined with other diabetes drugs): sweating, shaking, confusion.'
    ],
    warnings: [
      { group: 'Kidney disease', note: 'Your doctor checks kidney function regularly before and during metformin use.' },
      { group: 'Medical scans with dye (contrast)', note: 'Always tell radiology staff you take metformin before CT scans or surgery.' },
      { group: 'Alcohol use', note: 'Avoid heavy drinking, which increases rare lactic-acidosis risk.' },
      { group: 'Pregnancy & elderly', note: 'Requires ongoing doctor supervision.' }
    ],
    interactions: [
      'Heavy alcohol use.',
      'Certain IV contrast dyes used during imaging scans.',
      'Other diabetes medicines or steroids can shift blood-sugar levels.'
    ],
    storage: [
      'Store tightly closed at room temperature away from moisture and heat.',
      'Keep out of reach of children.'
    ],
    lastReviewed: '2026-12-31'
  },
  {
    id: 'amlodipine',
    matchKeywords: ['amlodipine', 'amlokind', 'amlopres', 'norvasc'],
    genericName: 'Amlodipine Besylate',
    brandNames: ['Amlokind', 'Amlopres', 'Norvasc'],
    category: 'Blood Pressure',
    prescriptionType: 'Prescription only',
    dosageForm: 'Tablet',
    shortSummary: 'Relaxes blood vessels to lower high blood pressure and ease chest pain (angina).',
    purpose: {
      intro: 'Amlodipine is a calcium-channel blocker — it relaxes and widens blood vessels so blood flows more easily and your heart does not have to pump as hard.',
      bullets: [
        'Lowering high blood pressure (hypertension)',
        'Preventing certain types of chest pain (angina)'
      ],
      notFor: 'It is not a quick-relief rescue pill for sudden severe chest pain.'
    },
    howToUse: {
      form: 'Oral tablet (commonly 2.5 mg, 5 mg, or 10 mg)',
      typicalDose: 'Follow your doctor’s exact prescription (commonly once daily).',
      foodTiming: 'Can be taken with or without food.',
      steps: [
        'Take at the same time every day to keep blood pressure steady.',
        'Swallow whole with water.',
        'Do NOT stop taking it suddenly even if you feel well — high blood pressure often has no symptoms.'
      ]
    },
    commonSideEffects: [
      'Mild swelling of ankles or feet.',
      'Feeling flushed (warm face), mild headache, or dizziness.',
      'Mild tiredness.'
    ],
    seriousSideEffects: [
      'Worsening chest pain, fainting, or very fast/irregular heartbeat — seek urgent care.',
      'Severe dizziness when standing up.',
      'Severe allergic reaction: swelling of face/throat or trouble breathing.'
    ],
    warnings: [
      { group: 'Heart or liver disease', note: 'Tell your doctor so your dose can be carefully chosen.' },
      { group: 'Standing up slowly', note: 'Rise slowly from sitting or lying down if you feel lightheaded.' },
      { group: 'Pregnancy, children & elderly', note: 'Only use under direct doctor supervision.' }
    ],
    interactions: [
      'High-dose simvastatin (a cholesterol medicine) — ask your doctor/pharmacist to review doses.',
      'Other blood-pressure-lowering drugs (can lower blood pressure further).',
      'Large amounts of grapefruit or grapefruit juice.'
    ],
    storage: [
      'Store in a cool, dry place away from direct light and moisture.',
      'Keep away from children.'
    ],
    lastReviewed: '2026-12-31'
  },
  {
    id: 'ondansetron',
    matchKeywords: ['ondansetron', 'ondem', 'emeset', 'zofran', 'vomikind'],
    genericName: 'Ondansetron',
    brandNames: ['Ondem', 'Emeset', 'Zofran'],
    category: 'Nausea & Vomiting',
    prescriptionType: 'Prescription only (confirm local rules)',
    dosageForm: 'Tablet, melting (orally disintegrating) tablet, syrup, or injection',
    shortSummary: 'Helps prevent and ease nausea (feeling sick) and vomiting.',
    purpose: {
      intro: 'Ondansetron blocks natural signals in the gut and brain that trigger the urge to vomit.',
      bullets: [
        'Nausea and vomiting from certain illnesses, surgery, or medical treatments (when prescribed)'
      ],
      notFor: 'Does not treat the underlying cause of stomach illness or replace drinking fluids to prevent dehydration.'
    },
    howToUse: {
      form: 'Standard tablet, melt-in-mouth tablet, or liquid',
      typicalDose: 'Follow your doctor’s exact prescription carefully.',
      foodTiming: 'Can be taken with or without food.',
      steps: [
        'Swallow standard tablets whole with water.',
        'If using a melt-in-mouth tablet, handle with dry hands, place on your tongue, and let it dissolve without chewing.',
        'Sip small amounts of water or oral rehydration fluids if you have been vomiting.'
      ]
    },
    commonSideEffects: [
      'Headache.',
      'Constipation (hard or fewer stools).',
      'Mild tiredness or flushing.'
    ],
    seriousSideEffects: [
      'Chest pain, fast/irregular heartbeat, severe dizziness, or fainting — get urgent care.',
      'Severe allergic reaction: swelling of face/throat or trouble breathing.',
      'Severe agitation, fever, shivering, or stiff muscles (rare).'
    ],
    warnings: [
      { group: 'Heart rhythm history', note: 'Tell your doctor if you have heart rhythm issues (QT prolongation) or electrolyte imbalances.' },
      { group: 'Liver disease', note: 'Your doctor may set a lower daily maximum.' },
      { group: 'Pregnancy & children', note: 'Use only when prescribed by a doctor who has weighed the benefits and risks.' }
    ],
    interactions: [
      'Certain heart rhythm medicines, antidepressants (SSRIs), or tramadol.',
      'Always share your full medication list with your doctor or pharmacist.'
    ],
    storage: [
      'Store at room temperature in a cool, dry place.',
      'Keep melt-in-mouth tablets sealed in their foil until the moment you take one.',
      'Keep out of reach of children.'
    ],
    lastReviewed: '2026-12-31'
  },
  {
    id: 'saridon',
    matchKeywords: ['saridon', 'propyphenazone'],
    genericName: 'Propyphenazone + Paracetamol + Caffeine',
    brandNames: ['Saridon'],
    category: 'Pain & Fever',
    prescriptionType: 'Commonly sold OTC in India (check local rules)',
    dosageForm: 'Tablet',
    shortSummary: 'Three-ingredient headache and mild pain reliever combining two pain/fever medicines with caffeine.',
    purpose: {
      intro: 'Saridon combines paracetamol and propyphenazone (pain/fever relievers) with caffeine (which helps speed relief for certain headaches).',
      bullets: [
        'Mild-to-moderate headaches and tension headaches',
        'Toothache or minor body aches'
      ],
      notFor: 'It is not for long-term daily use, children under the pack’s stated age, or people allergic to its ingredients.'
    },
    howToUse: {
      form: 'Oral tablet (commonly 150 mg propyphenazone + 250 mg paracetamol + 50 mg caffeine)',
      typicalDose: 'Follow your exact package label. Never exceed the maximum daily limit stated on the strip.',
      foodTiming: 'Take with a glass of water, with or after a light snack if your stomach is sensitive.',
      steps: [
        'Check the strip carefully to make sure it contains the exact ingredients you expect and is not expired.',
        'Swallow whole with water.',
        'Check other cold, flu, or fever medicines you take — many already contain paracetamol or caffeine.'
      ]
    },
    commonSideEffects: [
      'Mild stomach upset or acidity.',
      'Restlessness, jitteriness, or trouble sleeping (from caffeine, especially at night).',
      'Mild dizziness or nausea.'
    ],
    seriousSideEffects: [
      'Severe allergic reaction: swelling of face, lips, tongue, or throat, rash/hives, or trouble breathing — seek emergency care immediately.',
      'Possible overdose (taking too much paracetamol or too many tablets in 24 hours): seek urgent medical care even if you feel fine.',
      'Yellow skin or eyes, dark urine, or severe stomach pain.'
    ],
    warnings: [
      { group: 'Liver or kidney disease', note: 'Ask a doctor before using; paracetamol and propyphenazone can affect these organs.' },
      { group: 'Pregnancy & breastfeeding', note: 'Check with your doctor or pharmacist first — caffeine and combination painkillers may not be suitable.' },
      { group: 'Children', note: 'Do not give adult Saridon tablets to young children without a doctor’s guidance.' },
      { group: 'Heart palpitations / high blood pressure / insomnia', note: 'The caffeine inside can trigger fast heartbeat or worsen sleep issues.' }
    ],
    interactions: [
      'Other paracetamol/acetaminophen medicines (like Dolo, Crocin, or cold/flu pills) — risk of accidental paracetamol overdose.',
      'High caffeine intake (coffee, energy drinks, tea) — may cause jitteriness or fast heartbeat.',
      'Warfarin (blood thinner) or regular heavy alcohol use.'
    ],
    storage: [
      'Keep in the original blister strip in a cool, dry place below 25°C–30°C.',
      'Store away from moisture, heat, and out of reach of children.'
    ],
    lastReviewed: '2026-12-31'
  }
];
