# BuzzGuard — Interactive 3D Website (Prototype)

An interactive 3D companion to the thesis proposal **"BuzzGuard: A Raspberry Pi-Based Real-Time *Aedes aegypti* Vector Identification System Using Wingbeat Audio Analysis and Convolutional Neural Networks"** (Ferrer & Maldonado, BS Computer Engineering, Mapúa University).

Built with **React + Vite, Three.js, React Three Fiber, Drei, Tailwind CSS v4, Framer Motion and Lucide icons** — the same stack as the KABUTETE site. No backend: all content is static data taken from `Chapter1-3_Draft_updated.docx`.

## Run locally

Requires Node.js 18+ (tested with Node 22).

```bash
npm install
npm run dev
```

Production build:

```bash
npm run build
npm run preview
```

## What's inside

| Page | Route | Highlights |
| --- | --- | --- |
| Landing | `#/` | 3D hero: an *Aedes aegypti* patrolling the inlet while sound rings travel to the microphone; dengue context, research problem, 4-step pipeline, objectives, related work and the research gap, beneficiaries, scope, references |
| 3D Device Lab | `#/lab` | Raspberry Pi 4 (with the 40-pin header), INMP441, DS3231, microSD, USB-C power bank and the foam-lined acoustic enclosure. Assembled / exploded views, every jumper wire to its physical pin (SCK→GPIO18, WS→GPIO19, SD→GPIO20, I2C to GPIO2/3), bus filter, parts list (Table 3.1) and hardware-development steps |
| Live Detection | `#/detect` | Simulated semi-field trial: release 0–16 mosquitoes (0 = control trial), add fan / rain / speech / wind or another flying insect, change the threshold. Live 64-band log-mel spectrogram, CNN score per window, the 2-of-3 rule, the CSV log on the microSD (downloadable) and event-level evaluation (± 2 s rule, false alarms per hour). Optional synthetic audio |
| Methodology | `#/method/1` … `#/method/7` | Chapter 3 as an auto-playing 3D walkthrough: research design, data gathering, preprocessing, CNN model, training, deployment & logging, evaluation |
| Architecture | `#/architecture` | Device layers, training & deployment pipeline, website layers and key runtime flows (printable) |

### What is simulated

The Live Detection page follows the processing chain of Chapter 3 (8 kHz, band-pass 100–3,500 Hz, 2-s windows with a 1-s hop, 64-band log-mel with hop 128, threshold, 2-of-3 rule, merged events, CSV), but the sound and the CNN are **simulated**: spectrogram columns are synthesised from the positions of simulated insects and noise sources, and the "CNN score" is a noisy function of the wingbeat energy in each window. Wingbeat frequencies and the 0.7 m hearing range are illustrative. Nothing on the site is a measured result.

## Project layout

```
src/
  data/        project.js · hardware.js · method.js   (content from the thesis draft)
  models/      Mosquito.jsx · Hardware.jsx            (procedural 3D models)
  scenes/      HeroScene · DeviceLabScene · detect/ (sim.js, DetectScene) · method/ (7 parts)
  components/  Navbar · Footer · StepPlayer · SceneControls · detect/ panels
  pages/       LandingPage · DeviceLabPage · DetectPage · MethodExplorer · ArchitecturePage
```

See [VERSIONS.md](VERSIONS.md) for the change history.
