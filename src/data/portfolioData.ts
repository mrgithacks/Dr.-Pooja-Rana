export type ResearchPlate = {
  id: string
  plateNumber: string
  title: string
  category: 'Toxicology' | 'Trace Evidence' | 'Analytical Chemistry' | 'Academic Practice'
  year: string
  instrument: string
  image: string
  alt: string
  summary: string
  methodology: string
  findings: string
}

export type DisciplineItem = {
  id: string
  icon: 'FlaskConical' | 'Microscope' | 'Scale'
  title: string
  description: string
  focusTags: string[]
}

export type PublicationItem = {
  id: string
  year: string
  category: 'Toxicology' | 'Trace Evidence' | 'Analytical Chemistry'
  title: string
  journal: string
  coAuthors: string
  modality: string
  abstract: string
}

export type EngagementTrack = {
  id: string
  name: string
  headline: string
  duration: string
  highlighted?: boolean
  includes: string[]
  ctaLabel: string
}

export type EndorsementItem = {
  id: string
  quote: string
  attribution: string
}

export const HERO_IMAGE = '/images/hero-portrait.png'
export const ABOUT_IMAGE = '/images/about-portrait.png'

export const RESEARCH_PLATES: ResearchPlate[] = [
  {
    id: 'plate-01',
    plateNumber: 'PLATE 01',
    title: 'Reagent Distillation & Extraction Vessels',
    category: 'Toxicology',
    year: '2024',
    instrument: 'Borosilicate Extraction Apparatus · Wet Chemistry',
    image: '/images/plate-01.jpg',
    alt: 'High-contrast monochrome laboratory glassware and distillation apparatus arranged in vertical frame',
    summary:
      'Precision specimen preparation and matrix digestion protocols for volatile organic compounds, stimulant metabolites, and trace toxicant extraction.',
    methodology:
      'Liquid-liquid extraction and controlled acid digestion calibrated against certified toxicological reference matrices prior to spectroscopic intake.',
    findings:
      'Eliminating trace cross-contamination at sub-parts-per-billion thresholds preserves evidentiary reproducibility across forensic re-examinations.',
  },
  {
    id: 'plate-02',
    plateNumber: 'PLATE 02',
    title: 'Gas Chromatography & Autosampler Suite',
    category: 'Toxicology',
    year: '2024',
    instrument: 'Capillary Gas Chromatograph · Automated Injection',
    image: '/images/plate-02.jpg',
    alt: 'Capillary gas chromatograph with automated liquid autosampler on analytical toxicology workbench',
    summary:
      'Automated volatile toxicant, solvent, and drug-metabolite separation using capillary column gas chromatography with precision autosampling.',
    methodology:
      'Split/splitless micro-volume injection across fused-silica capillary columns calibrated against certified forensic retention standards.',
    findings:
      'High-repeatability automated injection eliminates manual timing variance across multi-batch toxicological screening.',
  },
  {
    id: 'plate-03',
    plateNumber: 'PLATE 03',
    title: 'Volumetric Calibration & Chemical Baselines',
    category: 'Analytical Chemistry',
    year: '2023',
    instrument: 'Class-A Volumetric Flasks · Gravimetric Standards',
    image: '/images/plate-03.jpg',
    alt: 'Assortment of volumetric flasks and analytical laboratory glassware in monochrome contrast',
    summary:
      'Foundational wet-chemical standardization establishing reproducible molar baselines for toxicological assays and food-forensic adulteration screening.',
    methodology:
      'Gravimetric calibration paired with reagent-grade matrix blanks across replicate titration and extraction sequences.',
    findings:
      'Rigorous volumetric discipline anchors every downstream spectroscopic reading, ensuring laboratory findings withstand judicial scrutiny.',
  },
  {
    id: 'plate-04',
    plateNumber: 'PLATE 04',
    title: 'HR-ICP-MS Trace Heavy-Metal Profiling',
    category: 'Toxicology',
    year: '2023',
    instrument: 'High-Resolution Inductively Coupled Plasma Mass Spectrometry',
    image: '/images/plate-04.png',
    alt: 'High-resolution inductively coupled plasma ionization mass spectrometer in analytical laboratory',
    summary:
      'Multi-elemental heavy-metal screening in widely consumed commercial energy beverages and dietary matrices for forensic and public-health surveillance.',
    methodology:
      'Microwave-assisted acid digestion followed by high-resolution ICP-MS determination of arsenic, lead, cadmium, and trace transition elements.',
    findings:
      'Quantified trace elemental variances across commercial formulations, establishing baseline toxicological exposure benchmarks for forensic inquiry.',
  },
  {
    id: 'plate-05',
    plateNumber: 'PLATE 05',
    title: 'Comparative Pedological Trace Profiling',
    category: 'Trace Evidence',
    year: '2024',
    instrument: 'Density-Gradient & Physicochemical Soil Characterization',
    image: '/images/plate-05.png',
    alt: 'Dr. Pooja Rana weighing and cataloging numbered forensic soil specimens on an analytical laboratory balance',
    summary:
      'Forensic soil comparison from distinct crime-prone zones of Kottayam and Kollam districts, Kerala, linking pedological signatures to site provenance.',
    methodology:
      'Comparative assessment of soil pH, electrical conductivity, density-gradient stratification, organic matter fractions, and elemental composition.',
    findings:
      'Inter-district mineralogical and chemical profiles demonstrate reliable discriminatory power for physical transfer evidence.',
  },
  {
    id: 'plate-06',
    plateNumber: 'PLATE 06',
    title: 'Diatom Frustule Atlas — Aquatic Forensics',
    category: 'Trace Evidence',
    year: '2023',
    instrument: 'Scanning Electron & Optical Diatom Microscopy',
    image: '/images/plate-06.jpg',
    alt: 'Micrograph of siliceous diatom frustules examined for forensic aquatic identification',
    summary:
      'Taxonomic mapping of freshwater diatom genera sampled across multiple ghats of the Saryu River at Ayodhya for forensic drowning diagnostics.',
    methodology:
      'Acid-digestion isolation of siliceous frustules and high-magnification morphological classification across seasonal riparian sampling sites.',
    findings:
      'Site-specific genus signatures provide crucial corroborative evidence for ante-mortem immersion and geographic site linkage.',
  },
  {
    id: 'plate-07',
    plateNumber: 'PLATE 07',
    title: 'Optical Calibration & Micrometric Precision',
    category: 'Trace Evidence',
    year: '2023',
    instrument: 'High-Magnification Compound Objective Optics',
    image: '/images/plate-07.jpg',
    alt: 'Close-up of precision optical microscope turret and objective lens assembly',
    summary:
      'Micro-morphological verification of botanical particulates, crystalline toxins, and biological trace debris under precision optical illumination.',
    methodology:
      'Stepwise optical alignment, refractive index matching, and micrometric calibration prior to photographic plate documentation.',
    findings:
      'Non-destructive optical examination preserves scarce evidentiary micro-samples ahead of confirmatory instrumental analysis.',
  },
  {
    id: 'plate-08',
    plateNumber: 'PLATE 08',
    title: 'LC-qTOF Stimulant & Metabolite Screening',
    category: 'Analytical Chemistry',
    year: '2024',
    instrument: 'Liquid Chromatography–Quadrupole Time-of-Flight MS',
    image: '/images/plate-08.jpg',
    alt: 'Liquid chromatograph coupled with quadrupole time-of-flight mass spectrometer in laboratory',
    summary:
      'High-accuracy molecular mass profiling of bioactive stimulants, caffeine adducts, and xenobiotic metabolites across complex consumable matrices.',
    methodology:
      'Gradient liquid chromatographic separation coupled with accurate-mass qTOF screening against curated forensic spectral libraries.',
    findings:
      'Simultaneous targeted and non-targeted screening illuminates overlooked chemical additives in modern dietary consumables.',
  },
  {
    id: 'plate-09',
    plateNumber: 'PLATE 09',
    title: 'Polarized Drug Crystal Morphology',
    category: 'Analytical Chemistry',
    year: '2024',
    instrument: 'Polarized Light Microscopy · Crystalline Habit',
    image: '/images/plate-09.jpg',
    alt: 'Polarized light micrograph of crystalline pharmaceutical compound radiating against dark background',
    summary:
      'Micro-crystalline birefringence and dendritic crystal architecture used for rapid morphological screening of pharmaceutical and toxicant residues.',
    methodology:
      'Cross-polarized optical microscopy examining crystal habit, extinction angles, and radial growth patterns from solvent micro-evaporation.',
    findings:
      'Distinct birefringent crystal lattices provide rapid confirmatory screening prior to chromatographic quantification.',
  },
  {
    id: 'plate-10',
    plateNumber: 'PLATE 10',
    title: 'Stereo Microscopy & Physical Evidence',
    category: 'Academic Practice',
    year: '2025',
    instrument: 'Four-Objective Stereo Forensic Microscope',
    image: '/images/plate-10.jpg',
    alt: 'Stereo optical microscope with four objectives in crisp studio contrast',
    summary:
      'Preliminary morphological triage of trace particulates, botanical fragments, and mineral grains guiding postgraduate laboratory training.',
    methodology:
      'Low-power reflected and transmitted optical inspection documenting surface striations, particle morphology, and inclusion patterns.',
    findings:
      'Systematic visual triage anchors downstream elemental and molecular workflows with zero sample loss.',
  },
  {
    id: 'plate-11',
    plateNumber: 'PLATE 11',
    title: 'Oxidative Stress & Phytochemical Mitigation',
    category: 'Toxicology',
    year: '2008',
    instrument: 'Hepatic Biomarker Assay · N-Nitrosodiethylamine Model',
    image: '/images/plate-11.jpg',
    alt: 'High-contrast monochrome study of ethereal translucent reagent wisps on black ground',
    summary:
      'Doctoral-era mechanistic investigation into N-nitrosodiethylamine-induced oxidative injury and protective antioxidant modulation via thyme extract.',
    methodology:
      'Quantitative evaluation of lipid peroxidation, glutathione redox balance, and enzymatic antioxidant defenses under controlled xenobiotic challenge.',
    findings:
      'Demonstrated significant attenuation of chemically induced oxidative damage, anchoring subsequent specialization in cellular toxicology.',
  },
  {
    id: 'plate-12',
    plateNumber: 'PLATE 12',
    title: 'Crystalline Microstructure & Phase Contrast',
    category: 'Analytical Chemistry',
    year: '2025',
    instrument: 'Monochrome Optical Micrograph · Matrix Morphology',
    image: '/images/plate-12.png',
    alt: 'High-contrast monochrome micrograph showing crystalline chemical structures',
    summary:
      'Where chemistry, microscopy, and jurisprudence intersect: transforming invisible crystalline and molecular traces into verifiable visual evidence.',
    methodology:
      'Multi-modal analytical triangulation combining optical crystal morphology with elemental and spectroscopic confirmation.',
    findings:
      'True forensic certainty emerges when independent morphological and analytical lines converge without presumption.',
  },
]

export const DISCIPLINES: DisciplineItem[] = [
  {
    id: 'toxicology',
    icon: 'FlaskConical',
    title: 'Forensic Toxicology',
    description:
      'Post-mortem and clinical toxicological profiling, xenobiotic oxidative stress, heavy-metal quantification by ICP-MS, and stimulant composition analysis.',
    focusTags: ['ICP-MS Profiling', 'Xenobiotic Stress', 'Bio-Matrices'],
  },
  {
    id: 'trace-evidence',
    icon: 'Microscope',
    title: 'Analytical & Trace Forensics',
    description:
      'Forensic soil characterization, freshwater diatom taxonomy, environmental heavy-metal monitoring, and optical trace examination.',
    focusTags: ['Soil Forensics', 'Diatom Taxonomy', 'Elemental Analysis'],
  },
  {
    id: 'academic-leadership',
    icon: 'Scale',
    title: 'Academic & Doctoral Mentorship',
    description:
      'Professorial instruction in forensic science, Ph.D. research guidance, method validation design, and peer-reviewed scholarly publication.',
    focusTags: ['Ph.D. Supervision', 'Forensic Curriculum', 'Peer Review'],
  },
]

export const ABOUT_PROFILE = {
  eyebrow: 'ABOUT THE PROFESSOR',
  name: 'Dr. Pooja Rana',
  subtitle: 'Professor of Forensic Science · Doctorate & Ph.D. in Toxicology',
  credentials: [
    'Ph.D. in Toxicology & Biochemistry',
    'Forensic Science Faculty · Lovely Professional University',
    'Analytical Forensics & Food Safety Researcher',
  ],
  paragraphs: [
    'Across more than fifteen years spanning biochemical toxicology, analytical chemistry, and university instruction, my research has centered on one discipline: letting molecular and environmental traces speak with precision. From investigating N-nitrosodiethylamine-induced oxidative stress in foundational toxicology models to quantifying trace heavy metals by ICP-MS, rigor precedes every conclusion.',
    'As a Professor in the Department of Forensic Science at Lovely Professional University, I lead teaching and research across forensic toxicology, food forensics, comparative soil characterization, and aquatic diatom analysis. My laboratory bridges classical wet chemistry with modern mass-spectrometric and microscopic diagnostics.',
    'Beyond instrumentation, academic scholarship is an act of mentorship. I supervise doctoral and postgraduate researchers in designing reproducible experiments, validating detection limits, and cultivating the scientific objectivity that real-world forensic inquiry demands.',
  ],
  pullQuote:
    '“Every trace molecule preserves a silent chronology; forensic toxicology is simply the discipline to read it with patience and absolute rigor.”',
}

export const PUBLICATIONS: PublicationItem[] = [
  {
    id: 'pub-1',
    year: '2024',
    category: 'Trace Evidence',
    title:
      'Comparative Soil Analysis from Different Crime Prone Areas of Kottayam and Kollam Districts of Kerala for Forensic Characterization',
    journal: 'Indian Journal of Forensic Medicine and Toxicology',
    coAuthors: 'Dr. Pooja Rana et al.',
    modality: 'Physicochemical & Elemental Pedology',
    abstract:
      'Examines regional soil parameters across distinct forensic sampling zones in Kerala to establish discriminatory mineralogical and chemical profiles capable of linking physical trace deposits to geographic origin.',
  },
  {
    id: 'pub-2',
    year: '2023',
    category: 'Toxicology',
    title:
      'Health Aspects Attributing to Composition of Energy Drinks and Their Scope in Forensic Science: A Review',
    journal: 'International Journal of Forensic Science',
    coAuthors: 'Dr. Pooja Rana et al.',
    modality: 'Toxicological & Stimulant Literature Review',
    abstract:
      'Critically evaluates high-caffeine, taurine, and additive formulations in commercial energy beverages, mapping acute physiological toxicity pathways and analytical relevance in clinical and post-mortem forensic casework.',
  },
  {
    id: 'pub-3',
    year: '2023',
    category: 'Trace Evidence',
    title:
      'Identification of Diatom Genera at Different Ghats of Saryu River at Ayodhya, Uttar Pradesh for Forensic Consideration',
    journal: 'International Journal for Multidisciplinary Research',
    coAuthors: 'Dr. Pooja Rana et al.',
    modality: 'Aquatic Microscopy & Diatom Taxonomy',
    abstract:
      'Documents baseline diatom flora distribution across riverside ghats of the Saryu River, creating an evidentiary reference index supporting drowning diagnosis and spatial site reconstruction.',
  },
  {
    id: 'pub-4',
    year: '2022',
    category: 'Analytical Chemistry',
    title:
      'ICP-MS Analysis of Selected Heavy Metals in Energy Drinks Popular in the Indian Market for Forensic Prospects',
    journal: 'International Journal of Food and Nutritional Sciences',
    coAuthors: 'Dr. Pooja Rana et al.',
    modality: 'ICP-MS Trace Metal Quantification',
    abstract:
      'Applies Inductively Coupled Plasma Mass Spectrometry to quantify trace heavy-metal concentrations in retail beverages, evaluating regulatory safety margins and forensic adulteration signatures.',
  },
  {
    id: 'pub-5',
    year: '2019',
    category: 'Analytical Chemistry',
    title:
      'Elemental Analysis for Presence of Heavy Metals in Soil Samples, Gandhinagar, Gujarat: A Monitoring Study',
    journal: 'Think India Journal',
    coAuthors: 'Dr. Pooja Rana et al.',
    modality: 'Environmental Elemental Monitoring',
    abstract:
      'Characterizes heavy-metal accumulation baselines across urban and peri-urban soil profiles in Gandhinagar to inform both environmental toxicology monitoring and forensic soil databases.',
  },
  {
    id: 'pub-6',
    year: '2008',
    category: 'Toxicology',
    title:
      'Antioxidant Potential of Thyme Extract: Alleviation of N-Nitrosodiethylamine-Induced Oxidative Stress',
    journal: 'Human & Experimental Toxicology',
    coAuthors: 'Pooja Rana & G. Soni',
    modality: 'Biochemical Toxicology & Oxidative Biomarkers',
    abstract:
      'Investigates free-radical pathology triggered by nitrosamine exposure and demonstrates protective modulation of hepatic antioxidant enzyme defense and lipid peroxidation pathways.',
  },
]

export const ENGAGEMENT_TRACKS: EngagementTrack[] = [
  {
    id: 'lecture',
    name: 'Academic Keynote',
    headline: 'Guest Lecture',
    duration: 'Symposia · Faculty Development · Seminars',
    includes: [
      'Keynote addresses on Forensic Toxicology & Trace Evidence',
      'Curriculum & accreditation workshops for university departments',
      'Hands-on ICP-MS and diatom microscopy demonstrations',
      'In-person university visits or international virtual panels',
    ],
    ctaLabel: 'Invite to Speak',
  },
  {
    id: 'advisory',
    name: 'Scientific Review',
    headline: 'Toxicology Advisory',
    duration: 'Case Consultation · Method Audit',
    highlighted: true,
    includes: [
      'Independent analytical review of toxicological dossiers',
      'Evaluation of heavy-metal, stimulant, and nitrosamine assays',
      'Laboratory chain-of-custody & method validation review',
      'Peer review for indexed forensic & toxicology journals',
      'Clear scientific literature synthesis & evidentiary commentary',
    ],
    ctaLabel: 'Request Review',
  },
  {
    id: 'research',
    name: 'Doctoral & Grant',
    headline: 'Research Collaboration',
    duration: 'Ph.D. Co-Supervision · Joint Publications',
    includes: [
      'Inter-institutional research design in environmental & food forensics',
      'Co-authored manuscripts & analytical data interpretation',
      'Doctoral examination committee & external thesis evaluation',
      'Multi-center soil, aquatic, and toxicological baseline studies',
    ],
    ctaLabel: 'Propose Collaboration',
  },
]

export const ENDORSEMENTS: EndorsementItem[] = [
  {
    id: 'end-1',
    quote:
      'Dr. Rana brings rare analytical discipline to forensic toxicology—her ability to connect molecular mechanisms with practical laboratory validation sets an extraordinary benchmark for our department.',
    attribution: '— Senior Academic Colleague, Department of Forensic Science',
  },
  {
    id: 'end-2',
    quote:
      'Under her doctoral mentorship, complex mass-spectrometry workflows and soil characterization protocols become crystal clear. She demands precision without ever losing intellectual warmth.',
    attribution: '— Postgraduate & Doctoral Research Scholar, Toxicology Lab',
  },
  {
    id: 'end-3',
    quote:
      'Her keynote presentations translate intricate biochemical toxicology and environmental trace studies into compelling, courtroom-relevant scholarship that engages both students and senior practitioners.',
    attribution: '— Program Chair, National Forensic Science Symposium',
  },
]
