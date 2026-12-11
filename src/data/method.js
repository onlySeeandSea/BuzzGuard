// Chapter 3 (Methodology) as an explorable sequence. Text paraphrases the draft closely.

export const methodStages = [
  {
    id: 1,
    code: 'I',
    icon: 'layers',
    shortTitle: 'Research design',
    title: 'Developmental and experimental design, quantitative approach',
    overview:
      'The researchers build a working prototype, BuzzGuard, and measure how well it meets each objective. Hardware and software are built in parallel, tested in short cycles, and refined from measured results before the next cycle. Each part — device, model and logger — is judged with numbers, not opinion.',
    steps: [
      { title: 'Phase 1 · Collect and prepare audio', text: 'Audio comes from a public mosquito dataset [7] and from the researchers’ own recordings.' },
      { title: 'Phase 2 · Train and convert the CNN', text: 'The CNN is trained and tuned on a computer, then converted for the Raspberry Pi.' },
      { title: 'Phase 3 · Integrate hardware and software', text: 'The system is checked for real-time operation without an internet connection.' },
      { title: 'Phase 4 · Evaluate at three levels', text: 'Offline testing on held-out recordings, on-device speed and resource tests, and semi-field validation with released Aedes aegypti. Three levels separate model errors from hardware or environment errors.' },
    ],
    facts: [
      ['Design', 'Developmental + experimental'],
      ['Approach', 'Quantitative'],
      ['Development', 'Iterative, short test cycles'],
      ['Out of scope', 'Long-term use, other species, population control, outbreak prediction'],
    ],
  },
  {
    id: 2,
    code: 'II',
    icon: 'database',
    shortTitle: 'Data gathering',
    title: 'Three sources of audio, labelled and split by session',
    overview:
      'Audio comes from HumBugDB [7], the ESC-50 collection [14], and the researchers’ own recordings made with the prototype’s INMP441 microphone so the model also learns the actual hardware. All audio is resampled to 8 kHz.',
    steps: [
      { title: 'Public datasets', text: 'HumBugDB supplies Aedes aegypti and other mosquito species; ESC-50 supplies the flying-insects class and environmental sounds such as rain, wind and engines.' },
      { title: 'Laboratory recordings', text: 'Laboratory-reared, uninfected adult Aedes aegypti from a partner entomology laboratory are placed in a mesh cage with the prototype’s inlet facing it at a fixed distance.' },
      { title: 'Vary the session', text: 'Single mosquitoes and small groups, different distances, a quiet room and added background noise (fan, speech, rain from a speaker). Count, sex, age, distance, temperature, humidity, time and noise type are recorded.' },
      { title: 'Label two-second segments', text: 'A segment is labelled target only when wingbeat-band energy rises above the session’s silent level; both researchers verify labels by listening and viewing spectrograms.' },
      { title: 'Split 70 : 15 : 15 by session', text: 'Segments from one session never appear in both training and test sets. A separate prototype-only test set stays untouched until the final evaluation.' },
    ],
    facts: [
      ['Target goal', '≥ 1,000 verified 2-s Aedes aegypti segments'],
      ['Non-target goal', '≈ 2× the target segments'],
      ['Common rate', '8 kHz'],
      ['Split', '70 / 15 / 15, grouped by session'],
    ],
    table: {
      head: ['Class', 'Source'],
      rows: [
        ['Aedes aegypti (target)', 'HumBugDB [7]; lab & semi-field recordings with the prototype'],
        ['Other mosquito species', 'HumBugDB [7]'],
        ['Other flying insects', 'ESC-50 insects class [14]; lab recordings'],
        ['Background noise', 'ESC-50 environmental classes [14]; room & outdoor noise from the prototype'],
      ],
    },
  },
  {
    id: 3,
    code: 'III',
    icon: 'waves',
    shortTitle: 'Preprocessing',
    title: 'From raw sound to a 64 × 126 log-mel spectrogram',
    overview:
      'The same steps and parameters are used in training (librosa [11]) and on the Raspberry Pi, so the features seen during deployment match those seen during training.',
    steps: [
      { title: 'Capture at 16 kHz', text: 'The INMP441 delivers 24-bit I2S audio, read as a standard ALSA capture device.' },
      { title: 'Resample to 8 kHz', text: 'Halves the data while keeping the wingbeat range.' },
      { title: 'Band-pass 100 – 3,500 Hz', text: 'Removes low-frequency rumble and unused high frequencies.' },
      { title: 'Two-second windows, one-second hop', text: 'Overlapping windows, so every second of sound is scored twice.' },
      { title: 'Log-mel spectrogram', text: '64 mel bands, 512-point FFT, hop length 128 samples → about 64 × 126 values: fine enough to separate wingbeat harmonics in the low hundreds of hertz, small enough for the Pi.' },
    ],
    facts: [
      ['Capture rate', '16 kHz'],
      ['Working rate', '8 kHz'],
      ['Band-pass', '≈ 100 – 3,500 Hz'],
      ['Window / hop', '2 s / 1 s'],
      ['Mel bands', '64'],
      ['FFT / hop length', '512 / 128 samples'],
    ],
  },
  {
    id: 4,
    code: 'IV',
    icon: 'brain',
    shortTitle: 'CNN model',
    title: 'A compact CNN for one binary decision',
    overview:
      'Aedes aegypti versus non-target sound (other insects and background noise). Three convolutional blocks extract time-frequency patterns, global average pooling and a small dense layer combine them, and a sigmoid gives the probability that the window contains Aedes aegypti.',
    steps: [
      { title: 'Input', text: 'Log-mel spectrogram, about 64 × 126 × 1.' },
      { title: 'Conv block 1', text: 'Conv2D 16 filters (3 × 3), batch normalization, ReLU, max pooling (2 × 2).' },
      { title: 'Conv block 2', text: 'Conv2D 32 filters (3 × 3), batch normalization, ReLU, max pooling (2 × 2).' },
      { title: 'Conv block 3', text: 'Conv2D 64 filters (3 × 3), batch normalization, ReLU, max pooling (2 × 2).' },
      { title: 'Pool + dense', text: 'Global average pooling, dropout 0.3, dense 32 units with ReLU.' },
      { title: 'Sigmoid output', text: 'One unit: the probability of Aedes aegypti.' },
    ],
    table: {
      head: ['Layer', 'Configuration'],
      rows: [
        ['Input', 'Log-mel, ≈ 64 × 126 × 1'],
        ['Conv block 1', 'Conv2D 16 (3×3), BN, ReLU, MaxPool 2×2'],
        ['Conv block 2', 'Conv2D 32 (3×3), BN, ReLU, MaxPool 2×2'],
        ['Conv block 3', 'Conv2D 64 (3×3), BN, ReLU, MaxPool 2×2'],
        ['Pooling', 'Global average pooling, dropout 0.3'],
        ['Dense', '32 units, ReLU'],
        ['Output', '1 unit, sigmoid'],
      ],
    },
  },
  {
    id: 5,
    code: 'V',
    icon: 'gauge',
    shortTitle: 'Training',
    title: 'Train on a computer, quantize for the Pi',
    overview:
      'Trained in Python 3 with TensorFlow/Keras, then converted to TensorFlow Lite with post-training quantization. Accuracy and size of the converted model are compared against the original.',
    steps: [
      { title: 'Adam + binary cross-entropy', text: 'Adam optimizer [12], learning rate 0.001, batch size 32; class weights balance target and non-target windows.' },
      { title: 'Augment the training set', text: 'Noise mixed in at random signal-to-noise ratios, time shifts, gain changes, and random time and frequency masking [13].' },
      { title: 'Early stopping', text: 'Training stops when validation loss no longer improves. The validation set also chooses the decision threshold.' },
      { title: 'Convert to TensorFlow Lite', text: 'Post-training quantization shrinks the model; its accuracy and size are compared with the original.' },
    ],
    facts: [
      ['Framework', 'TensorFlow / Keras'],
      ['Optimizer', 'Adam, lr 0.001'],
      ['Loss', 'Binary cross-entropy'],
      ['Batch size', '32'],
      ['On device', 'TensorFlow Lite, quantized'],
    ],
  },
  {
    id: 6,
    code: 'VI',
    icon: 'file',
    shortTitle: 'Deployment & logging',
    title: 'A continuous loop that writes events to the microSD',
    overview:
      'On the Raspberry Pi a loop captures audio, builds each window, runs the TensorFlow Lite model and applies the decision rule. Detection events are written to a CSV file — no network involved.',
    steps: [
      { title: 'Score every window', text: 'A window is positive when its score is above the threshold.' },
      { title: '2-of-3 decision rule', text: 'An event is declared when at least two of the last three windows are positive — short noises cannot trigger it alone.' },
      { title: 'Merge into one event', text: 'Consecutive positive windows become a single event.' },
      { title: 'Write a CSV line', text: 'Event number, ISO 8601 date and time from the RTC, duration, peak and mean confidence, model version.' },
      { title: 'Status lines & autostart', text: 'A status line at fixed intervals exposes gaps in operation; the program starts at power-on and restarts after a fault.' },
    ],
    facts: [
      ['Positive window', 'score > threshold'],
      ['Event', '≥ 2 of last 3 windows positive'],
      ['Log format', 'CSV on microSD'],
      ['Timestamps', 'ISO 8601, from DS3231'],
      ['Testing only', 'Raw audio of each event saved'],
    ],
  },
  {
    id: 7,
    code: 'VII',
    icon: 'chart',
    shortTitle: 'Evaluation',
    title: 'Measured on data the model never saw',
    overview:
      'Classification metrics come from a confusion matrix; on-device tests check real-time speed; semi-field trials check the logs against human reference marks. The classification objective is met when accuracy and recall on the held-out test set are both at least 90%, above the 88.3% of an embedded spectrogram model [8], and processing keeps up with real-time audio.',
    steps: [
      { title: 'Confusion matrix', text: 'TP, TN, FP and FN give accuracy, precision, recall, specificity and F1 [15]; ROC/AUC and precision-recall curves describe all thresholds; Wilson 95% intervals [16].' },
      { title: 'Cross-validation & baselines', text: 'Stratified five-fold cross-validation grouped by session. McNemar’s test (α = 0.05) [17] compares the CNN with a band-energy baseline, and the original with the TFLite model.' },
      { title: 'On-device speed', text: 'Inference time over ≥ 1,000 windows (mean, SD, 95th percentile) must stay below the one-second hop. CPU, memory, model size, power draw and battery runtime are recorded.' },
      { title: 'Semi-field trials', text: 'Known numbers of mosquitoes released for about one hour inside a screened enclosure beside a water container; control trials have none. A logged detection is correct within 2 s of a reference mark.' },
      { title: 'Activity index', text: 'Detection rate, false alarms per hour, and Spearman correlation between detections per hour and the number released.' },
    ],
    equations: [
      ['Accuracy', '(TP + TN) / (TP + TN + FP + FN)'],
      ['Precision', 'TP / (TP + FP)'],
      ['Recall', 'TP / (TP + FN)'],
      ['Specificity', 'TN / (TN + FP)'],
      ['F1-score', '2 · Precision · Recall / (Precision + Recall)'],
    ],
  },
];

export const TOTAL_METHOD = methodStages.length;
export const getMethodStage = (id) => methodStages.find((s) => s.id === Number(id)) || methodStages[0];
