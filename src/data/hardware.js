// Hardware of the BuzzGuard prototype — Table 3.1 and the wiring text of Chapter 3.

export const PARTS = [
  {
    id: 'pi',
    name: 'Raspberry Pi 4 Model B',
    short: 'Raspberry Pi 4',
    spec: 'Quad-core Arm Cortex-A72, 4 GB RAM, 40-pin header with I2S and I2C',
    role: 'Audio capture, feature extraction, CNN inference, logging',
    details: [
      'Main processor: enough computing power to run a small CNN through the TensorFlow Lite interpreter.',
      'Its 40-pin header exposes the I2S bus for the microphone and the I2C bus for the clock.',
      'Runs Raspberry Pi OS; the detection program starts automatically at power-on and restarts itself after a fault.',
    ],
  },
  {
    id: 'mic',
    name: 'INMP441 MEMS microphone',
    short: 'INMP441 mic',
    spec: 'Omnidirectional MEMS, 24-bit I2S output, 61 dBA SNR, 60 Hz – 15 kHz response [10]',
    role: 'Captures wingbeat sound',
    details: [
      'Its frequency range covers the wingbeat fundamental and harmonics of mosquitoes.',
      'Digital I2S output: no separate analog audio converter is needed.',
      'Held on a soft mount behind the single inlet to reduce vibration from the box.',
    ],
  },
  {
    id: 'rtc',
    name: 'DS3231 RTC module',
    short: 'DS3231 clock',
    spec: 'I2C real-time clock with battery backup',
    role: 'Keeps correct time for offline timestamps',
    details: [
      'The Raspberry Pi 4 has no battery-backed clock and, offline, cannot correct its time automatically.',
      'The module keeps detection timestamps correct after power loss.',
    ],
  },
  {
    id: 'sd',
    name: 'microSD card',
    short: 'microSD 32 GB',
    spec: '32 GB, Class 10',
    role: 'Operating system, model, detection logs',
    details: ['Holds Raspberry Pi OS, the TensorFlow Lite model and the CSV detection log.', 'During testing only, it can also keep the raw audio of each detected event.'],
  },
  {
    id: 'power',
    name: 'USB-C power bank',
    short: 'Power bank',
    spec: '5 V, 3 A output',
    role: 'Portable power supply',
    details: ['Makes the node standalone and battery-powered.', 'Power draw and battery runtime are measured with the inference software running.'],
  },
  {
    id: 'enclosure',
    name: 'Acoustic enclosure',
    short: 'Enclosure',
    spec: '3D-printed or acrylic box, open-cell acoustic foam, mesh-covered inlet',
    role: 'Reduces ambient noise, protects the electronics',
    details: [
      'Lined with open-cell acoustic foam to limit wind and room noise.',
      'A single inlet port, covered with fine mesh, is aligned with the microphone port.',
      'The mesh keeps insects and dust away from the microphone.',
    ],
  },
];

export const getPart = (id) => PARTS.find((p) => p.id === id);

/** Wiring from Chapter 3. `pin` is the physical header pin (1–40). */
export const WIRING = [
  { from: 'INMP441 SCK', to: 'GPIO18', pin: 12, bus: 'I2S', note: 'bit clock', color: '#f5c84b' },
  { from: 'INMP441 WS', to: 'GPIO19', pin: 35, bus: 'I2S', note: 'word select', color: '#5fd3e6' },
  { from: 'INMP441 SD', to: 'GPIO20', pin: 38, bus: 'I2S', note: 'serial data', color: '#ff6b7a' },
  { from: 'INMP441 VDD', to: '3.3 V', pin: 1, bus: 'Power', note: 'supply', color: '#ff9b4a' },
  { from: 'INMP441 GND', to: 'GND', pin: 39, bus: 'Power', note: 'ground', color: '#9aa3b5' },
  { from: 'INMP441 L/R', to: 'GND', pin: 34, bus: 'Power', note: 'grounded → output on the left channel', color: '#6c7385' },
  { from: 'DS3231 SDA', to: 'GPIO2 (SDA)', pin: 3, bus: 'I2C', note: 'data', color: '#b48cff' },
  { from: 'DS3231 SCL', to: 'GPIO3 (SCL)', pin: 5, bus: 'I2C', note: 'clock', color: '#7fe08f' },
  { from: 'DS3231 VCC', to: '3.3 V', pin: 17, bus: 'Power', note: 'supply', color: '#ff9b4a' },
  { from: 'DS3231 GND', to: 'GND', pin: 9, bus: 'Power', note: 'ground', color: '#9aa3b5' },
];

/** The three hardware-development steps in Chapter 3. */
export const HW_STEPS = [
  { title: 'Breadboard test', text: 'Microphone and clock on a breadboard. A pure tone of known frequency is recorded to confirm the spectrum peak is at the right frequency and there are no dropouts.' },
  { title: 'Enclosure assembly', text: 'Parts go into the enclosure; the noise floor is recorded with the enclosure closed in a quiet room.' },
  { title: 'Battery run', text: 'The unit runs on battery with the inference software to measure power draw and runtime. Detection distance is found by moving a sound source away from the inlet.' },
];
