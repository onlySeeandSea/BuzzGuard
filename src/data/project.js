// Project facts, all taken from "Chapter1-3_Draft_updated.docx" (BuzzGuard thesis proposal).

export const PROJECT = {
  name: 'BuzzGuard',
  title:
    'BuzzGuard: A Raspberry Pi-Based Real-Time Aedes aegypti Vector Identification System Using Wingbeat Audio Analysis and Convolutional Neural Networks',
  authors: ['Wilhelm Konrad B. Ferrer', 'Andri Isaac L. Maldonado'],
  degree: 'Bachelor of Science in Computer Engineering',
  school: 'Mapúa University',
  college: 'School of Artificial Intelligence, Electrical, Computer, and Electronics Engineering',
  date: 'September 2026',
  aim: 'Develop a low-cost, standalone system that uses wingbeat audio and artificial intelligence to identify Aedes aegypti mosquitoes in real time without an internet connection.',
  problem:
    'How can a low-cost, standalone device built on a single-board computer use a microphone and on-device artificial intelligence to rapidly and accurately identify dengue-carrying Aedes aegypti mosquitoes from their wingbeat sounds and log vector activity without relying on an internet connection?',
  objectives: [
    'Design a prototype using a Raspberry Pi with a high-sensitivity microphone capable of capturing mosquito sounds.',
    'Implement a Convolutional Neural Network model that can classify Aedes aegypti wingbeats from other environmental noise with high accuracy.',
    'Integrate an offline logging system that is capable of recording detection timestamps for data collection.',
  ],
  beneficiaries: [
    { who: 'Barangay health units & public health organizations', why: 'A low-cost surveillance system that detects and records Aedes aegypti activity in real time without internet.' },
    { who: 'Community health workers', why: 'A supplementary tool for monitoring mosquito presence in dengue-vulnerable areas.' },
    { who: 'Rural, resource-limited communities', why: 'Where conventional surveillance is hard to carry out regularly.' },
    { who: 'Embedded-systems & AI researchers', why: 'A reference for acoustic monitoring and offline Edge-AI applications.' },
  ],
  scopeOut: ['Long-term practical use', 'Detection of other mosquito species', 'Mosquito population control', 'Outbreak prediction'],
};

/** Headline numbers used across the site (all from Chapter 3). */
export const KEY_NUMBERS = [
  { value: '2 s', label: 'analysis window', sub: '1 s hop' },
  { value: '64 × 126', label: 'log-mel input', sub: '64 mel bands' },
  { value: '≥ 90%', label: 'accuracy & recall target', sub: 'vs 88.3% baseline [8]' },
  { value: '0', label: 'internet needed', sub: 'all on-device' },
];

/** Dengue context from Chapter 1. */
export const CONTEXT = [
  { value: '93,155', label: 'dengue cases in the Philippines', sub: 'DOH, as of Aug 2026 [2]' },
  { value: '386', label: 'deaths in 2026', sub: '46% fewer infections than 2025 [2]' },
  { value: '123,291', label: 'cases, 1 Jan – 7 Jun 2025', sub: 'a severe season [3]' },
  { value: '100', label: 'countries where dengue is endemic', sub: 'DOH [1]' },
];

export const REFERENCES = [
  { n: 1, text: 'Department of Health, Philippines, "Dengue Prevention and Control Program."', url: 'https://doh.gov.ph/uhc/health-programs/dengue-prevention-and-control-program/' },
  { n: 2, text: '"93,155 dengue cases reported this year," The Philippine Star, Aug. 8, 2026.', url: 'https://www.philstar.com/headlines/2026/08/08/2547724/93155-dengue-cases-reported-year' },
  { n: 6, text: 'H. Mukundarajan et al., "Using mobile phones as acoustic sensors for high-throughput mosquito surveillance," eLife, 2017.', url: 'https://doi.org/10.7554/eLife.27854' },
  { n: 7, text: 'I. Kiskin et al., "HumBugDB: A large-scale acoustic mosquito dataset," NeurIPS Datasets & Benchmarks, 2021.', url: 'https://arxiv.org/abs/2110.07607' },
  { n: 8, text: 'K. Trivedi and H. Shroff, wing-beat sound classification on a tiny embedded system with Edge Impulse, ITU Kaleidoscope, 2021.', url: 'https://www.itu.int/en/publications/documents/tsb/2021-kaleidoscope-academic-conference-proceedings/files/basic-html/page220.html' },
  { n: 10, text: 'InvenSense, "INMP441 omnidirectional microphone with bottom port and I2S digital output," datasheet.', url: 'https://invensense.tdk.com/digital/inmp441' },
  { n: 11, text: 'B. McFee et al., "librosa: Audio and music signal analysis in Python," SciPy, 2015.', url: 'https://doi.org/10.25080/Majora-7b98e3ed-003' },
  { n: 14, text: 'K. J. Piczak, "ESC: Dataset for environmental sound classification," ACM Multimedia, 2015.', url: 'https://doi.org/10.1145/2733373.2806390' },
];
