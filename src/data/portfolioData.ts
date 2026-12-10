export type ResearchCategory =
  | 'All'
  | 'Toxicology'
  | 'Trace Evidence'
  | 'Analytical Chemistry'
  | 'Food Forensics'

export type PublicationCategory =
  | 'All'
  | 'Food Forensics'
  | 'Trace Evidence'
  | 'Toxicology'

export type ResearchPlate = {
  id: string
  plateNumber: string
  title: string
  category: Exclude<ResearchCategory, 'All'>
  year: string
  instrument: string
  image: string
  alt: string
  summary: string
  methodology: string
  findings: string
}

export type DisciplineTag = {
  label: string
  targetSection: '#research' | '#publications'
  researchCategory?: ResearchCategory
  publicationCategory?: PublicationCategory
}

export type DisciplineItem = {
  id: string
  code: string
  icon: 'FlaskConical' | 'Microscope' | 'Scale'
  title: string
  coursework: string
  description: string
  focusTags: DisciplineTag[]
}

export type PublicationItem = {
  id: string
  year: string
  category: Exclude<PublicationCategory, 'All'>
  title: string
  journal: string
  coAuthors: string
  modality: string
  keywords: string[]
  abstract: string
}

export type EngagementTrack = {
  id: string
  code: string
  name: string
  headline: string
  duration: string
  deliverable: string
  highlighted?: boolean
  includes: string[]
  ctaLabel: string
}

export type DistinctionCard = {
  id: string
  eyebrow: string
  headline: string
  detail: string
  affiliation: string
}

export const HERO_IMAGE = '/images/hero-portrait.jpg'
export const ABOUT_IMAGE = '/images/about-portrait.jpg'

export const CONTACT_INFO = {
  email: 'poojarana.phd@gmail.com',
  phone: '+91-7042435172',
  phoneHref: 'tel:+917042435172',
  baseLocation: 'Phagwara, Punjab · Bikaner, Rajasthan, India',
  researchGateUrl: 'https://www.researchgate.net/profile/Pooja-Rana-24',
  linkedinUrl: 'https://www.linkedin.com/in/dr-pooja-rana-forensicscience',
  scholarUrl: 'https://scholar.google.com/scholar?q=Pooja+Rana+Forensic+Science+Energy+Drinks',
}

export const RESEARCH_PLATES: ResearchPlate[] = [
  {
    id: 'plate-01',
    plateNumber: 'PLATE 01',
    title: 'Wet-Chemical Extraction & Matrix Digestion',
    category: 'Food Forensics',
    year: '2024',
    instrument: 'Microwave Digestion System · Borosilicate Extraction',
    image: '/images/plate-01.jpg',
    alt: 'High-contrast monochrome laboratory glassware and distillation apparatus arranged in vertical frame',
    summary:
      'Acid-digestion sample preparation protocols isolating macro, micro, and toxic trace elements from commercial beverage and forensic matrices prior to spectroscopic intake.',
    methodology:
      'Closed-vessel microwave digestion paired with reagent-blank standardization calibrated against certified reference standards.',
    findings:
      'Complete matrix mineralization eliminates organic interferents prior to multi-element quantification via ICP-MS.',
  },
  {
    id: 'plate-02',
    plateNumber: 'PLATE 02',
    title: 'Headspace GC-MS & Chromatographic Separation',
    category: 'Analytical Chemistry',
    year: '2024',
    instrument: 'Headspace GC-MS · LC-MS · HPLC',
    image: '/images/plate-02.jpg',
    alt: 'Gas chromatograph with automated liquid autosampler on analytical toxicology workbench',
    summary:
      'Volatile compound, preservative, stimulant, and toxicant profiling across clinical, toxicological, and food-forensic exhibits using Headspace GC-MS and liquid chromatography.',
    methodology:
      'Automated headspace equilibration and chromatographic partitioning cross-referenced with forensic spectral retention libraries.',
    findings:
      'Reproducible volatile and additive fingerprinting strengthens evidentiary adulteration and poisoning investigations.',
  },
  {
    id: 'plate-03',
    plateNumber: 'PLATE 03',
    title: 'Volumetric Calibration & Chemometric Baselines',
    category: 'Analytical Chemistry',
    year: '2023',
    instrument: 'Class-A Volumetry · Digital pH Meter · Chemometrics',
    image: '/images/plate-03.jpg',
    alt: 'Assortment of volumetric flasks and analytical laboratory glassware in monochrome contrast',
    summary:
      'Foundational wet-chemical standardization and multivariate chemometric experimental design supporting Ph.D. research on commercial energy drink formulations.',
    methodology:
      'Gravimetric and volumetric replicate standardization paired with multivariate elemental clustering and ANOVA profiling.',
    findings:
      'Tight baseline control separates formulation-specific elemental signatures across competing Indian beverage brands.',
  },
  {
    id: 'plate-04',
    plateNumber: 'PLATE 04',
    title: 'ICP-MS Trace Heavy-Metal Profiling',
    category: 'Food Forensics',
    year: '2022',
    instrument: 'Inductively Coupled Plasma Mass Spectrometry (ICP-MS)',
    image: '/images/plate-04.jpg',
    alt: 'Inductively coupled plasma ionization mass spectrometer in analytical laboratory',
    summary:
      'Quantitative ICP-MS surveillance of heavy metals and major macronutrients across popular energy drinks marketed in India for forensic and toxicological prospects.',
    methodology:
      'Multi-element ICP-MS determination quantified macro minerals alongside trace toxic metal concentrations across commercial energy beverage samples.',
    findings:
      'Established quantitative elemental signatures for brand differentiation and dietary heavy-metal exposure risk evaluation.',
  },
  {
    id: 'plate-05',
    plateNumber: 'PLATE 05',
    title: 'Comparative Pedological Trace Profiling',
    category: 'Trace Evidence',
    year: '2024',
    instrument: 'Density-Gradient & Physicochemical Soil Characterization',
    image: '/images/plate-05.jpg',
    alt: 'Forensic examiner weighing and cataloging numbered soil evidence packets on an analytical balance',
    summary:
      'Comparative forensic characterization of soil samples collected across distinct crime-prone zones of Kottayam and Kollam districts, Kerala (Kurian, Rana & Kesharwani, 2024).',
    methodology:
      'Multivariate comparison of soil pH, color, density-gradient profiles, moisture, and organic fractions for regional provenance attribution.',
    findings:
      'Distinctive inter-district physicochemical profiles provide reliable associative value for soil trace transfer cases.',
  },
  {
    id: 'plate-06',
    plateNumber: 'PLATE 06',
    title: 'Diatom Frustule Atlas — Saryu River, Ayodhya',
    category: 'Trace Evidence',
    year: '2023',
    instrument: 'Comparison & Compound Diatom Microscopy',
    image: '/images/plate-06.jpg',
    alt: 'Micrograph of siliceous diatom frustules examined for forensic aquatic identification',
    summary:
      'Systematic identification of freshwater diatom genera sampled across different ghats of the Saryu River at Ayodhya, Uttar Pradesh for forensic drowning diagnostics (Shukla, Rana et al., 2023).',
    methodology:
      'Acid digestion recovery and light-microscopic taxonomic cataloging across spatially distributed riparian collection ghats.',
    findings:
      'Localized diatom genus variations act as corroborative biological indicators for putative drowning site correlation.',
  },
  {
    id: 'plate-07',
    plateNumber: 'PLATE 07',
    title: 'High-Magnification Optical & Comparison Optics',
    category: 'Trace Evidence',
    year: '2024',
    instrument: 'Comparison Microscope · Stereo Microscope · UV Cabinet',
    image: '/images/plate-07.jpg',
    alt: 'Close-up of precision optical microscope turret and objective lens assembly',
    summary:
      'Optical trace examination integrating Video Spectral Comparator (VSC), comparison microscopy, and stereo optics across biological and questioned-document exhibits.',
    methodology:
      'Non-destructive reflected, transmitted, and ultraviolet optical inspection prior to destructive micro-sampling.',
    findings:
      'Optical triage preserves questioned document ink traits, micro-particulates, and serological substrates for downstream confirmation.',
  },
  {
    id: 'plate-08',
    plateNumber: 'PLATE 08',
    title: 'LC-MS & HPLC Xenobiotic & Stimulant Assay',
    category: 'Analytical Chemistry',
    year: '2024',
    instrument: 'LC-MS · HPLC · UV-Visible Spectrophotometer',
    image: '/images/plate-08.jpg',
    alt: 'Liquid chromatograph coupled with mass spectrometer in analytical laboratory',
    summary:
      'Chromatographic and spectroscopic quantification of bioactive stimulants, plant poisons, and pharmaceutical xenobiotics trained across RFSL Ahmedabad and FSL Prayagraj.',
    methodology:
      'Reverse-phase HPLC and LC-MS chromatographic elution paired with UV-Visible absorption spectra for rapid screening.',
    findings:
      'Combined chromatographic and UV-Vis workflows accelerate triage of plant toxins and commercial stimulant formulations.',
  },
  {
    id: 'plate-09',
    plateNumber: 'PLATE 09',
    title: 'Plant Poison UV-Vis & Crystalline Screening',
    category: 'Toxicology',
    year: '2017',
    instrument: 'UV-Visible Spectrophotometry · Thin-Layer Chromatography',
    image: '/images/plate-09.jpg',
    alt: 'Polarized light micrograph of crystalline compound radiating against dark background',
    summary:
      'Rapid screening strategies for botanical poisons and toxic alkaloids using UV-Visible spectroscopy, chromatographic separation, and micro-crystal examination.',
    methodology:
      'Solvent extraction paired with UV absorbance maxima screening and thin-layer Rf profiling against botanical reference standards.',
    findings:
      'Enables rapid frontline toxicological confirmation for field laboratories handling suspected plant poisoning exhibits.',
  },
  {
    id: 'plate-10',
    plateNumber: 'PLATE 10',
    title: 'Stereo Microscopy & Postgraduate Supervision',
    category: 'Trace Evidence',
    year: '2025',
    instrument: 'Stereo Microscope · High-Speed Refrigerated Centrifuge',
    image: '/images/plate-10.jpg',
    alt: 'Stereo optical microscope with four objectives in crisp studio contrast',
    summary:
      'Optical evidence examination supporting supervision across 4 Ph.D. scholars and 11 postgraduate dissertations spanning questioned documents, face recognition, diatoms, and heavy metals.',
    methodology:
      'Structured Outcome-Based Education (OBE) laboratory mentorship training scholars on chain-of-custody triage and microscopy.',
    findings:
      'Integrates classical physical comparison with quantitative statistical interpretation across postgraduate research cohorts.',
  },
  {
    id: 'plate-11',
    plateNumber: 'PLATE 11',
    title: 'C. elegans Lead Neurotoxicity Bioassay (GFSU M.Sc.)',
    category: 'Toxicology',
    year: '2019',
    instrument: 'Behavioural Locomotion Assay · Toxicology Model',
    image: '/images/plate-11.jpg',
    alt: 'High-contrast monochrome laboratory mist study symbolizing toxicological neuro-behavioural models',
    summary:
      'M.Sc. Forensic Science dissertation at Gujarat Forensic Sciences University (CPI 8.86/10) investigating the impact of acute lead exposure on the locomotion behaviour of Caenorhabditis elegans.',
    methodology:
      'Graded acute heavy-metal exposure trials quantifying thrashing frequency, body bends, and chemotactic motility deficits.',
    findings:
      'Demonstrated measurable dose-dependent neuromuscular impairment in C. elegans, establishing an accessible invertebrate bio-indicator for lead toxicity.',
  },
  {
    id: 'plate-12',
    plateNumber: 'PLATE 12',
    title: 'Energy Drink Chemometrics — Doctoral Thesis',
    category: 'Food Forensics',
    year: '2025',
    instrument: 'FTIR · UV-Vis · ICP-MS · Multivariate Chemometrics',
    image: '/images/plate-12.jpg',
    alt: 'High-contrast monochrome micrograph showing crystalline chemical structures',
    summary:
      'Ph.D. thesis research at SHUATS, Prayagraj (2020–2025; CGPA 8.33/10) applying a chemometric approach to analyse macro and micro nutrients in energy drinks for forensic perspective.',
    methodology:
      'Integrated elemental ICP-MS and spectroscopic measurements with multivariate chemometric modeling to classify commercial beverage compositions.',
    findings:
      'Demonstrated how nutrient and trace-metal covariance yields forensic provenance and regulatory authentication markers.',
  },
]

export const DISCIPLINES: DisciplineItem[] = [
  {
    id: 'forensic-chemistry-food',
    code: '01',
    icon: 'FlaskConical',
    title: 'Forensic Chemistry & Food Forensics',
    coursework: 'ICP-MS · Headspace GC-MS · FTIR · UV-Vis · Microwave Digestion',
    description:
      'Doctoral specialization applying chemometric analysis to macro-nutrients, micronutrients, heavy metals, and stimulant formulations in commercial energy drinks and food matrices.',
    focusTags: [
      { label: 'Energy Drink Chemometrics', targetSection: '#publications', publicationCategory: 'Food Forensics' },
      { label: 'ICP-MS Profiling', targetSection: '#research', researchCategory: 'Food Forensics' },
      { label: 'Headspace GC-MS & FTIR', targetSection: '#research', researchCategory: 'Analytical Chemistry' },
    ],
  },
  {
    id: 'toxicology-trace',
    code: '02',
    icon: 'Microscope',
    title: 'Toxicology & Trace Evidence',
    coursework: 'Lead Neurotoxicity · Saryu Diatoms · Kerala Soil Profiling',
    description:
      'Forensic toxicological screening (RFSL Ahmedabad & FSL Prayagraj trained), invertebrate lead-exposure models, regional soil characterization, and freshwater diatom taxonomy.',
    focusTags: [
      { label: 'Soil Provenance', targetSection: '#publications', publicationCategory: 'Trace Evidence' },
      { label: 'Diatom Taxonomy', targetSection: '#publications', publicationCategory: 'Trace Evidence' },
      { label: 'C. elegans Lead Assay', targetSection: '#research', researchCategory: 'Toxicology' },
    ],
  },
  {
    id: 'academic-police-mentorship',
    code: '03',
    icon: 'Scale',
    title: 'University Teaching, Police Training & Supervision',
    coursework: 'OBE Curriculum · Ph.D. & M.Sc. Supervision · Law-Enforcement Briefings',
    description:
      'Assistant Professor at Lovely Professional University guiding 4 Ph.D. scholars and 11 postgraduate dissertations, alongside forensic training at U.P. Police Academy & Kerala Police Academy.',
    focusTags: [
      { label: 'Analytical Chemistry', targetSection: '#research', researchCategory: 'Analytical Chemistry' },
      { label: 'All Publications (13+)', targetSection: '#publications', publicationCategory: 'All' },
      { label: 'Forensic Biology & Serology', targetSection: '#research', researchCategory: 'Trace Evidence' },
    ],
  },
]

export const ABOUT_PROFILE = {
  eyebrow: 'ABOUT THE PROFESSOR',
  name: 'Dr. Pooja Rana',
  subtitle: 'Assistant Professor · Ph.D., UGC-NET, JRF/SRF (Forensic Science)',
  credentials: [
    'Ph.D. Forensic Science (SHUATS, 2025) · UGC-JRF & 5× UGC-NET',
    'M.Sc. Forensic Science (GFSU Gujarat · 8.86 CPI) · B.Sc. (Hons.) Amity Noida',
    'Guiding 4 Ph.D. Scholars · 6 PG Guided · 5 PG Ongoing · 1 Patent Filed',
  ],
  paragraphs: [
    'I am an Assistant Professor and researcher in the Department of Forensic Science at Lovely Professional University (Phagwara), specializing in Forensic Chemistry, Toxicology, Food Forensics, and Analytical Instrumentation. Qualified in UGC-JRF (2021) and five consecutive UGC-NET cycles (2018–2021), I also qualified the Technical Evaluation Round under the Prime Minister Early Career Research Grant (ANRF).',
    'My academic training spans Amity Institute of Forensic Science (B.Sc. Hons.), Gujarat Forensic Sciences University (M.Sc. exploring acute lead toxicity on C. elegans locomotion), and SHUATS, Prayagraj (Ph.D., 2020–2025), where my doctoral thesis pioneered chemometric analysis of macro and micro nutrients in energy drinks for forensic perspective.',
    'Beyond university classrooms, I have served as a Resource Person at U.P. Police Academy (Moradabad) and Guest Lecturer at Kerala Police Academy (University of Calicut) and Ewing Christian College, while completing hands-on laboratory attachments across FSL Prayagraj, RFSL Ahmedabad, and RFSL Bikaner. I currently supervise 4 Ph.D. scholars and 5 ongoing Master’s dissertations across diatom forensics, saliva microbiome studies, heavy metals, face recognition, and questioned documents.',
  ],
  pullQuote:
    '“Applying advanced analytical instrumentation and multivariate chemometrics lets trace chemical and biological evidence answer emerging challenges in modern forensic science.”',
  timeline: [
    {
      period: 'JUNE 2025 – PRESENT',
      title: 'Assistant Professor · Lovely Professional University, Phagwara',
      detail:
        'Teaching undergraduate and postgraduate forensic science courses under Outcome-Based Education (OBE); supervising 4 Ph.D. scholars and 5 ongoing PG dissertations; ANRF Technical Round qualifier.',
    },
    {
      period: '2021 – 2024',
      title: 'Police Academy Training & National Jury Appointments',
      detail:
        'Served as Resource Person at U.P. Police Academy, Moradabad (DNA, SAECK, acid attacks, crimes against women), Guest Lecturer at Kerala Police Academy & Ewing Christian College, and Jury Member for Inter-Battalion PAC Scientific Investigation Competitions.',
    },
    {
      period: '2020 – 2025',
      title: 'Ph.D. in Forensic Science · SHUATS, Prayagraj (CGPA: 8.33/10)',
      detail:
        'Completed doctoral thesis applying chemometrics to macro/micro nutrients in energy drinks using ICP-MS, paired with publications on Saryu River diatoms and Kerala forensic soils plus FSL Prayagraj attachment (Dec 2024).',
    },
    {
      period: '2014 – 2020',
      title: 'GFSU M.Sc. (CPI: 8.86/10) · Amity B.Sc. (Hons.) · Early LPU Faculty',
      detail:
        'Earned B.Sc. (Hons.) at Amity Noida, researched acute lead exposure in C. elegans at GFSU Gujarat with RFSL Bikaner & RFSL Ahmedabad internships, and began faculty service at LPU (2019–2020).',
    },
  ],
  languages: [
    'English (Fluent)',
    'Hindi (Fluent)',
    'Punjabi (Fluent)',
    'Gujarati (Fluent)',
    'Marwari (Fluent)',
    'Spanish (Intermediate)',
    'Russian (Basic)',
  ],
}

export const PUBLICATION_METRICS = [
  { count: '13', label: 'Peer-Reviewed Research Articles' },
  { count: '06', label: 'Book Chapters' },
  { count: '02', label: 'UGC Science Articles (Vigyaan)' },
  { count: '01', label: 'Patent Filed' },
]

export const PUBLICATIONS: PublicationItem[] = [
  {
    id: 'pub-1',
    year: '2024',
    category: 'Trace Evidence',
    title:
      'Comparative Soil Analysis from Different Crime Prone Areas of Kottayam and Kollam Districts of Kerala for Forensic Characterization',
    journal: 'Indian Journal of Forensic Medicine and Toxicology, 18(1)',
    coAuthors: 'Kurian, E., Rana, P. & Kesharwani, L.',
    modality: 'Physicochemical Soil Characterization',
    keywords: ['Soil Forensics', 'Kottayam & Kollam', 'Trace Transfer'],
    abstract:
      'Compares soil specimens gathered across distinct crime-prone zones of Kottayam and Kollam districts, Kerala, evaluating discriminatory physical and chemical soil signatures for forensic site linkage.',
  },
  {
    id: 'pub-2',
    year: '2023',
    category: 'Food Forensics',
    title:
      'Qualitative and Quantitative Profiles of Major Macronutrient Elements Present in Energy Drinks Popular in India Using ICP-MS',
    journal: 'Journal of Population Therapeutics and Clinical Pharmacology, 30(11), 528–539',
    coAuthors: 'Rana, P. et al.',
    modality: 'ICP-MS Macronutrient & Chemometric Profiling',
    keywords: ['Energy Drinks', 'ICP-MS', 'Food Forensics'],
    abstract:
      'Generates qualitative and quantitative ICP-MS profiles of major macronutrient elements across popular Indian retail energy beverages, supporting chemometric differentiation and forensic provenance analysis.',
  },
  {
    id: 'pub-3',
    year: '2023',
    category: 'Toxicology',
    title:
      'Health Aspects Attributing to Composition of Energy Drinks and Their Scope in Forensic Science: A Review',
    journal: 'International Journal of Forensic Science, 6(2), 97–103',
    coAuthors: 'Rana, P. & Mishra, M.K.',
    modality: 'Toxicological Composition Review',
    keywords: ['Stimulant Additives', 'Health Risk', 'Forensic Perspective'],
    abstract:
      'Reviews the biochemical and toxicological implications of commercial energy drink ingredients alongside their emerging evidentiary scope across clinical toxicology and food forensics.',
  },
  {
    id: 'pub-4',
    year: '2023',
    category: 'Trace Evidence',
    title:
      'Identification of Diatom Genera at Different Ghats of Saryu River at Ayodhya, Uttar Pradesh for Forensic Consideration',
    journal: 'International Journal for Multidisciplinary Research, 5(5)',
    coAuthors: 'Shukla, E., Rana, P. et al.',
    modality: 'Aquatic Microscopy & Diatom Mapping',
    keywords: ['Saryu River', 'Ayodhya Ghats', 'Diatom Forensics'],
    abstract:
      'Maps freshwater diatom genera across riverside ghats of the Saryu River at Ayodhya, establishing reference taxonomic variation supporting forensic drowning investigation.',
  },
  {
    id: 'pub-5',
    year: '2022',
    category: 'Food Forensics',
    title:
      'ICP-MS Analysis of Selected Heavy Metals in Energy Drinks Popular in the Indian Market for Forensic Prospects',
    journal: 'International Journal of Food and Nutritional Sciences, 11(12), 19678–19683',
    coAuthors: 'Rana, P. et al.',
    modality: 'ICP-MS Trace Heavy-Metal Quantification',
    keywords: ['Heavy Metals', 'ICP-MS', 'Indian Energy Drinks'],
    abstract:
      'Quantifies selected heavy metals present in commercially circulated Indian energy drinks via ICP-MS, assessing contamination thresholds and forensic elemental profiling prospects.',
  },
]

export const MAGAZINE_ARTICLES = [
  {
    year: 'April 2023',
    title: 'Khadya Forensics: Vidhi Vigyaan Mein Ubharta Khetra',
    journal: 'Vigyaan (UGC-listed Science Periodical)',
  },
  {
    year: 'September 2022',
    title: 'Vartamaan Bharat Mein Forensic Ka Vistaar',
    journal: 'Vigyaan (UGC-listed Science Periodical)',
  },
]

export const CONFERENCES = [
  {
    year: '2024',
    title:
      'Qualitative and Quantitative Profiles of Major Macronutrient Elements Present in Energy Drinks Popular in India Using ICP-MS',
    venue: '4th International Conference on Recent Developments in Forensic Science (Forensic Gyan 2024), Vivekananda Global University, Jaipur',
  },
  {
    year: '2023',
    title: 'Modern Techniques of Ancestry Estimation in Forensic Anthropology – A Review',
    venue: '19th IUAES–WAU World Anthropology Pre-Congress, IGNOU',
  },
  {
    year: '2022',
    title: 'Energy Drinks and their Scope under Food Forensics',
    venue: '2nd International Conference on Recent Developments in Forensic Science (Forensic Gyan 2022), Jaipur',
  },
  {
    year: '2017',
    title: 'Rapid Detection of Plant Poisons through UV-Visible Spectroscopy and Chromatography',
    venue: 'International Conference on Forensic Science and Cyber Security (2017)',
  },
]

export const ENGAGEMENT_TRACKS: EngagementTrack[] = [
  {
    id: 'lecture',
    code: 'TRACK 01',
    name: 'University & Academy',
    headline: 'Guest Lecture & FDPs',
    duration: 'Symposia · Law Enforcement · Workshops',
    deliverable: 'Focus: Forensic Toxicology, Serology & DNA Briefings',
    includes: [
      'Police academy modules on DNA evidence, SAECK & acid attack investigations',
      'Guest lectures in Spectrometry, Chromatography & Toxicology (Forensic.India / Universities)',
      'Outcome-Based Education (OBE) curriculum & forensics pedagogy',
      'Food forensics & chemometric instrumentation workshops',
    ],
    ctaLabel: 'Invite as Speaker',
  },
  {
    id: 'advisory',
    code: 'TRACK 02 · PRIMARY',
    name: 'Analytical & Lab',
    headline: 'Instrumentation & Review',
    duration: 'ICP-MS · GC-MS · Method Review',
    deliverable: 'Focus: Food Forensics, Trace Metals & Evidence Evaluation',
    highlighted: true,
    includes: [
      'Chemometric interpretation of ICP-MS, LC-MS, HPLC & FTIR datasets',
      'Beverage/food matrix adulteration & heavy-metal risk assessment',
      'Questioned documents, comparison microscopy & trace soil profiling review',
      'Competition Jury evaluation (Scientific Investigation & Anti-Sabotage events)',
      'Peer review & technical project proposal collaboration',
    ],
    ctaLabel: 'Request Consultation',
  },
  {
    id: 'research',
    code: 'TRACK 03',
    name: 'Doctoral & Grant',
    headline: 'Research Collaboration',
    duration: '4 Ph.D. Scholars · 11 PG Dissertations',
    deliverable: 'Scope: Co-Supervision · ANRF Grants · Co-Authored Studies',
    includes: [
      'Doctoral & Master’s research co-supervision in forensic toxicology',
      'Joint studies in diatoms, saliva microbiome, face recognition & soil evidence',
      'External dissertation evaluation & interdisciplinary grant proposals',
      'National & international symposium partnerships (India / Global Centers)',
    ],
    ctaLabel: 'Propose Collaboration',
  },
]

export const RECOGNITION_HIGHLIGHTS: DistinctionCard[] = [
  {
    id: 'rec-1',
    eyebrow: 'FELLOWSHIPS & NATIONAL GRANTS',
    headline: 'UGC-JRF (2021) · 5× UGC-NET · ANRF Early Career Qualifier',
    detail:
      'Qualified the Technical Evaluation Round under the Prime Minister Early Career Research Grant (ANRF), awarded UGC Junior Research Fellowship (2021), and cleared 5 cycles of UGC-NET in Forensic Science (2018–2021). Screened in at SSB Bhopal for CDS-I (2017).',
    affiliation: 'HONOURS & COMPETITIVE CREDENTIALS',
  },
  {
    id: 'rec-2',
    eyebrow: 'LAW-ENFORCEMENT TRAINING & JURY',
    headline: 'U.P. & Kerala Police Academies · Inter-Battalion PAC Jury',
    detail:
      'Served as Resource Person at U.P. Police Academy (Moradabad, 2022–2023) training officers on DNA evidence, SAECK kits, and acid attack investigations, Guest Lecturer at Kerala Police Academy (Calicut, 2021), and Jury Member for 22nd & 23rd Inter-Battalion PAC Scientific Investigation Competitions (2023–2024).',
    affiliation: 'ACADEMIC SERVICE & NATIONAL JURY APPOINTMENTS',
  },
  {
    id: 'rec-3',
    eyebrow: 'GLOBAL & NATIONAL LAB EXPOSURE',
    headline: 'FIU Global Forensic Center (USA) · IIT Madras · FSL Attachments',
    detail:
      'Completed Global Forensic and Justice Center (Florida International University, USA, 2024) programs on Drug Field Testing & Homeland Security, IIT Madras / IIT Bombay NPTEL+ C–H Functionalization workshop (2025), Capacity Building at NFSU Gandhinagar (2025), and lab attachments across FSL Prayagraj, RFSL Ahmedabad, and RFSL Bikaner.',
    affiliation: 'INTERNATIONAL EXPOSURE & LABORATORY TRAINING',
  },
]

export const ACADEMIC_PROFILES = [
  {
    label: 'Email',
    handle: 'poojarana.phd@gmail.com',
    href: 'mailto:poojarana.phd@gmail.com',
  },
  {
    label: 'ResearchGate',
    handle: 'profile/Pooja-Rana-24',
    href: 'https://www.researchgate.net/profile/Pooja-Rana-24',
  },
  {
    label: 'LinkedIn',
    handle: 'dr-pooja-rana-forensicscience',
    href: 'https://www.linkedin.com/in/dr-pooja-rana-forensicscience',
  },
  {
    label: 'Google Scholar',
    handle: 'Indexed Forensics & ICP-MS Work',
    href: 'https://scholar.google.com/scholar?q=Pooja+Rana+Forensic+Science+Energy+Drinks',
  },
]

export const CV_DOSSIER = {
  experience: [
    {
      period: 'JUNE 2025 – PRESENT',
      role: 'Assistant Professor',
      institution: 'Lovely Professional University, Phagwara, Punjab',
      notes:
        'Teaching undergraduate and postgraduate forensic science courses; supervising postgraduate dissertations and 4 Ph.D. scholars; actively engaged in Outcome-Based Education (OBE) curriculum development, research, and academic mentoring.',
    },
    {
      period: 'JAN–MAR 2022 & OCT 2022–JAN 2023',
      role: 'Resource Person (Guest Lecturer)',
      institution: 'U.P. Police Academy, Moradabad',
      notes:
        'Conducted specialized law-enforcement training sessions on DNA evidence, Sexual Assault Evidence Collection Kits (SAECK), acid attack investigations, and crimes against women.',
    },
    {
      period: 'SESSION OF 2021–22',
      role: 'Guest Lecturer',
      institution:
        'Centre for Diploma in Laboratory Technology, Dept. of Zoology, Ewing Christian College, Allahabad',
      notes:
        'Delivered undergraduate lecture modules covering foundational and applied topics under Forensic Serology.',
    },
    {
      period: 'JUNE – SEPT 2021',
      role: 'Guest Lecturer',
      institution:
        'Department of Life Science, University of Calicut · Kerala Police Academy, Calicut',
      notes:
        'Delivered lectures on core forensic science methodologies for postgraduate students.',
    },
    {
      period: '2019 – 2020',
      role: 'Assistant Professor',
      institution: 'Lovely Professional University, Phagwara, Punjab',
      notes:
        'Taught undergraduate and postgraduate courses in Forensic Science and contributed to departmental academic initiatives.',
    },
  ],
  education: [
    {
      period: '2020 – 2025',
      degree: 'Doctor of Philosophy (Ph.D.), Forensic Science',
      institution:
        'Department of Forensic Science · Sam Higginbottom University of Agriculture, Technology and Sciences (SHUATS), Prayagraj',
      score: 'CGPA: 8.33 / 10',
      notes:
        'Thesis: "A chemometric approach to analyse macro and micro nutrients present in energy drinks for forensic perspective".',
    },
    {
      period: '2017 – 2019',
      degree: 'M.Sc. Forensic Science',
      institution: 'Institute of Forensic Science · Gujarat Forensic Sciences University (GFSU), Gujarat',
      score: 'CPI: 8.86 / 10 (83.6%)',
      notes:
        'Dissertation: "Impact of acute lead exposure on locomotion behaviour of C. elegans".',
    },
    {
      period: '2014 – 2017',
      degree: 'B.Sc. (Hons.) Forensic Science',
      institution: 'Amity Institute of Forensic Science · Amity University, Noida',
      score: 'CGPA: 7.37 / 10 (73.7%)',
      notes:
        'Also completed a concurrent 3-year certificate course (2014–2017) in English & Communication Skills, Behavioral Science, and Spanish.',
    },
  ],
  internships: [
    { period: 'Dec 2024', org: 'FSL, Prayagraj — Forensic Chemistry & Toxicology' },
    { period: 'Oct–Dec 2022', org: 'Rohilkhand Laboratory & Research Center, Bareilly — Instrument Lab' },
    { period: 'July–Aug 2018', org: 'RFSL, Ahmedabad — Forensic Toxicology' },
    { period: 'May–June 2017', org: 'RFSL, Bikaner — Forensic Biology, Serology & Mobile Forensic Unit' },
    { period: 'June 2016', org: 'RFSL, Bikaner — Forensic Biology' },
    { period: 'June 2015', org: 'Sardar Patel Medical College, Bikaner' },
  ],
  instrumentation: [
    'Analytical Instrumentation: ICP-MS, LC-MS, HPLC, Headspace GC-MS, FTIR, UV-Visible Spectrophotometer, Microwave Digestion System',
    'Optical & Document Scopes: Video Spectral Comparator (VSC), Comparison & Stereo Microscopes, UV Cabinet',
    'Centrifugation & Thermal Prep: Table-top & High-Speed Refrigerated Centrifuge, Autoclave, Incubator, Water Bath, Ice Flaker',
    'Physicochemical & Prep Suite: Digital pH Meter, Ultrasonicator, Homogenizer, Vortex Mixer',
    'Core Methodologies: Chemometric Data Analysis, Outcome-Based Education (OBE), Evidence Interpretation',
    'Laboratory Management: Chain-of-Custody Validation, Project Proposal Development & Interdisciplinary Research',
  ],
  supervisionAndService: [
    'Ph.D. Supervision: Currently guiding 4 Ph.D. scholars in forensic science and analytical toxicology.',
    'Master’s Dissertations: Guided 6 PG dissertations (forensic document examination, anti-corruption investigations, forensic face recognition, diatom analysis, saliva microbiome studies, heavy metal toxicity assessment) and currently guiding 5 ongoing PG students.',
    'Invited Speaker (Forensic.India): Guest lecturer in Forensic Toxicology (Winter Internship Programme 2025) and workshops on Spectrophotometry, Chromatography, and Toxicology Risk Assessment (2020).',
    'Jury Member: 22nd & 23rd Inter-Battalion PAC (Eastern Zone) Competitions in Scientific Investigation, Police Photography, Computer, Anti-Sabotage Check, Videography & Dog Squad Events (2023, 2024); SHUATS Departmental Competitions (2024).',
    'FDPs & Capacity Building: Integrity & Interdisciplinary Law Interface FDP (Integral Univ. Lucknow, Aug 2026); Forensic Linguistics Programme (NFSU Gandhinagar, 2025); LPU Research Paper Writing & Mentorship FDPs (2025); IIT Madras NPTEL+ C–H Functionalization (2025); FIU USA Homeland Security & Drug Field Testing (2024).',
    'Credentials & Languages: UGC-JRF (2021), 5× UGC-NET (2018–2021), ANRF PM Early Career Technical Round Qualifier, SSB Bhopal Screened-In (CDS-I 2017), NPTEL Water Quality Certificate, INFORESCON 2017 Volunteer · Fluent in English, Hindi, Punjabi, Gujarati, Marwari; Intermediate Spanish; Basic Russian.',
  ],
  references: [
    {
      name: 'Dr. Munish Kumar Mishra',
      role: 'Professor, Department of Forensic Science, SHUATS, Prayagraj, U.P.',
      phone: '+91-9451093801',
      email: 'munish.mishra@shiats.edu.in',
    },
    {
      name: 'Dr. Lav Kesharwani',
      role: 'Professor, Department of Forensic Science, SHUATS, Prayagraj, U.P.',
      phone: '+91-9336862259',
      email: 'lav.kesharwani@shiats.edu.in',
    },
    {
      name: 'Dr. A. M. Khan',
      role: 'Deputy Director (Retd.), State Forensic Science Laboratory, Lucknow, U.P.',
      phone: '+91-9335645456',
      email: 'dramkhan12@gmail.com',
    },
    {
      name: 'Raj Kumar Mehta',
      role: 'Assistant Director, Biology Division, Regional Forensic Science Laboratory, Bikaner, Rajasthan',
      phone: '+91-9269065276',
      email: 'rajkumarfsl98@gmail.com',
    },
  ],
}
