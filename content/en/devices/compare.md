---
title: "Compare all Playtronica devices"
slug: compare
section: devices
summary: "For fruit, water, foil, or conductive drawings, choose Playtron. Compare it with TouchMe, Biotron, Orbita, and Scales to pick the right instrument."
order: 0
segment: ["gift-buyer", "music-producer", "b2b"]
deflection_target: 30
status: new-2026-05
last_edited: 2026-12-03
emoji: 📊
---

Playtronica makes five MIDI controllers. Every one turns a different physical thing — skin, fruit, a plant, a rotating disc, a weight — into MIDI. They are designed to be played together as much as alone. This page is the long, honest comparison.

To send MIDI from Playtron, TouchMe, or Biotron to a hardware synth, see the [MIDI Marshmellow guide](/devices/marshmellow/).
Marshmellow is a USB MIDI host. It does not pass audio.

> 💡 **Not sure which device you already have?** That is a different page. See [Which Playtronica do I have](/getting-started/which-device/) — it identifies the device from a photo. This page is for picking which one to buy or play with next.

## One-line comparison

| Device | Plays itself? | What you do | Best partner |
|---|---|---|---|
| **[TouchMe](/devices/touchme/)** | No | Touch the device with your skin | Another person + TouchMe |
| **[Playtron](/devices/playtron/)** | No | Clip 16 wires to fruit, water, foil, or skin | TouchMe in the other hand |
| **[Biotron](/devices/biotron/)** | Yes — the plant plays | Plug into a houseplant | Headphones and a chair |
| **[Orbita](/devices/orbita/)** | Yes — the motor plays | Place coloured magnets on a rotating disc | Any DAW or sampler app |
| **[Scales](/devices/scales/)** | No | Place an object on the plate | Other Scales devices |

## Pick by what you want to do

### "I want to play music with my hands the first time I plug it in"

→ **[TouchMe](/devices/touchme/)**. Touch the pads, it makes sound. No clips, no patches, no plant. The fastest cold-start in the line-up. Often the right gift.

### "I want to use real-world objects as instruments"

→ **[Playtron](/devices/playtron/)**. Sixteen alligator-clip pins map to sixteen notes. Clip them to fruit, water, foil, drawings made with conductive ink, your sister's hand. A workshop favourite.

### "I want music that plays by itself"

→ **[Biotron](/devices/biotron/)** if you want a living source: bio-signals from a plant become MIDI, light shapes the result. Generative and slow.

→ **[Orbita](/devices/orbita/)** if you want a mechanical source: a motor spins a magnetic pattern around a ring of "steps" and triggers MIDI as it rotates. Loop-based and rhythmic. Needs a synth or DAW connected.

### "I want a gestural, sculptural instrument"

→ **[Scales](/devices/scales/)** is the newest. Place an object on the plate; heavier objects play higher notes. Five modes turn that gesture into chords, arpeggios, tempo, or a tuning pad.

### "I want all of the above to play at once"

→ The **[All-in-One bundle](https://shop.playtronica.com/products/playtronica-all-in-one)** has every active device in one box. Or start with the **[Orbita + Biotron Duo](https://shop.playtronica.com/products/next-gen-playtronica-duo-orbita-biotron)** — Orbita as the rhythm, Biotron as the melody, no human input required.

## Full spec matrix

<details>
<summary><strong>Open the full spec matrix</strong> — sensor, polyphony, output, grounding, dimensions, software, price.</summary>

| | TouchMe | Playtron | Biotron | Orbita | Scales |
|---|---|---|---|---|---|
| **What it senses** | Skin conductivity between two gold pads | Conductivity through 16 alligator clips | Bio-signals from a plant + ambient light | Coloured magnets passing under a sensor on a rotating disc | Weight on a load cell (0–3 kg) |
| **Plays itself?** | No | No | Yes — the plant plays | Yes — the motor plays | No |
| **Inputs** | 2 touch pads | 16 alligator-clip pins + ground | 2 contact pins + light sensor | 4 magnetic tracks, central encoder, side buttons | 1 weight plate + 3 buttons |
| **Polyphony** | Up to 12 notes | Up to 16 simultaneous notes | 2 channels (plant + light) | Up to 4 tracks of mono | 1 note at a time (5 modes) |
| **Output** | USB MIDI (class-compliant) | USB MIDI | USB MIDI | USB MIDI + 5-pin MIDI DIN | USB MIDI |
| **Power** | USB | USB | USB | USB | USB |
| **Needs grounding?** | No | Yes — hold a gold corner | No | No | No |
| **Needs a sound source?** | Yes — synth or DAW | Yes — Play, a synth, or a DAW | Yes — synth or DAW | Yes — synth or DAW | Yes — synth or DAW |
| **Form factor** | Credit-card-sized PCB with gold pads | Long PCB, 16 pin row + ground | Black PCB, 2 contact sockets, light sensor | Round disc with central encoder | Flat plate with buttons and LEDs |
| **Web settings page** | [touchme](https://settings.playtronica.com/#/touchme) | [playtron](https://settings.playtronica.com/#/playtron) | [biotron](https://settings.playtronica.com/#/biotron) | [orbita](https://settings.playtronica.com/#/orbita) | No |
| **Firmware updatable** | Yes (BOOT pin + .uf2) | Yes | Yes | Yes | Yes |
| **Deep dive** | [Open](/devices/touchme-advanced/) | [Open](/devices/playtron-advanced/) | [Open](/devices/biotron-advanced/) | [Open](/devices/orbita-advanced/) | [Open](/devices/scales/) |

</details>

## What is in each box

| Device | USB cable | Other contents |
|---|---|---|
| **TouchMe** | USB-C to A, 1 m | Nothing else — the device is the instrument |
| **Playtron** | USB-C to A, 1 m | 20 alligator-clip cables |
| **Biotron** | **Not included** — buy a [USB-C cable](https://shop.playtronica.com/products/usb-c-cable-1m) if you do not have one | Board only. Contacts are **not included** — get the [Biotron Starter Kit](https://shop.playtronica.com/products/biotron-starter-kit) |
| **Orbita** | USB-C to A, 1 m | A set of coloured magnets |
| **Scales** | **Not included** — buy a [USB-C cable](https://shop.playtronica.com/products/usb-c-cable-1m) if you do not have one | Three colour variants; the plate is the instrument |

> ⚠️ **Biotron and Scales do not ship with a cable.** It is a deliberate choice — most owners already have a USB-C cable and we did not want to add the cost. If you do not have one, the [USB-C to A 1 m cable](https://shop.playtronica.com/products/usb-c-cable-1m) (€9.98) is the matching part.

## Software it works with

Every device is class-compliant USB MIDI — they appear as a MIDI device to any operating system without a driver.

<details>
<summary><strong>Open the software compatibility matrix</strong> — macOS / Windows / iOS / Android, plus the best app for each device.</summary>

| Device | macOS | Windows | iOS / iPadOS | Android | Best apps |
|---|---|---|---|---|---|
| **TouchMe** | ✅ | ✅ | ✅ (Lightning or USB-C) | ✅ | [Koala](https://www.koalasampler.com/), [GarageBand](/software/logic-garageband/), [synth.playtronica.com](https://synth.playtronica.com) |
| **Playtron** | ✅ | ✅ | ✅ | ✅ | [Play](https://play.playtronica.com), [Ableton](/software/ableton/), [Koala](https://www.koalasampler.com/), DAWs, hardware synths |
| **Biotron** | ✅ | ✅ | ✅ | ✅ | [synth.playtronica.com](https://synth.playtronica.com), Ableton, plant-music apps |
| **Orbita** | ✅ | ✅ | ✅ | ✅ | Any DAW, sampler app, hardware synth via 5-pin DIN |
| **Scales** | ✅ | ✅ | ✅ | ✅ | Any CoreMIDI app, DAWs |

</details>

Detailed software notes live on the dedicated pages: [Ableton](/software/ableton/), [Logic and GarageBand](/software/logic-garageband/), [FL Studio and other DAWs](/software/fl-studio-and-other-daws/), [iPad and iPhone](/software/mobile/), [online synths](/software/online-synths/), [hardware synths](/software/hardware/).

## Price at a glance

| Device | Price | Notes |
|---|---|---|
| **TouchMe** | [See shop](https://shop.playtronica.com) | White (default) or limited Black |
| **Playtron** | [See shop](https://shop.playtronica.com) | White (default) or limited Black |
| **Biotron** | [See shop](https://shop.playtronica.com) | |
| **Orbita** | [See shop](https://shop.playtronica.com) | |
| **Scales** | [See shop](https://shop.playtronica.com/products/scales) | On sale |

Prices are live at [shop.playtronica.com](https://shop.playtronica.com) and shown in EUR. Conversion to USD happens at checkout for non-EU buyers. See [Pricing and discounts](/orders/pricing-and-discounts/) for codes and bundles.

## Bundles — getting more than one device

| Bundle | What is inside | From |
|---|---|---|
| **[Playtron + TouchMe](https://shop.playtronica.com/products/playtron-touchme-bundle)** | Both touch instruments, designed to play together | €163.44 |
| **[Orbita + TouchMe](https://shop.playtronica.com/products/orbita-touchme-bundle)** | Orbita with limited Black TouchMe | €506.12 |
| **[Orbita + Biotron Duo](https://shop.playtronica.com/products/next-gen-playtronica-duo-orbita-biotron)** | The two newest devices, designed to play together | €520.54 |
| **[Bestsellers](https://shop.playtronica.com/products/playtronica-bestsellers)** | The community's most-bought picks | €227.82 |
| **[All-in-One](https://shop.playtronica.com/products/playtronica-all-in-one)** | Every active device | €278.33 |

For installations and education, see [B2B and institutional](/professionals/b2b-bulk/).

## Still picking?

The shortest correct answer to "which one should I buy" depends on one question: **do you want the music to happen because you touched something, or do you want the music to happen on its own?**

- Touched something → **TouchMe**, **Playtron**, or **Scales**.
- On its own → **Biotron** (organic, generative) or **Orbita** (mechanical, loop-based).

Write to **support@playtronica.com** with the subject `Which device should I buy` and tell us briefly what you want to do — workshop, gift, installation, home studio, classroom. We reply within 1 business day with a recommendation.

## Ask the community

> 🤝 **Other Playtronica users have probably hit this before.** The [Playtronica Friends Facebook group](https://www.facebook.com/groups/playtronica) is the fastest source of creative and technical help. Search the group's history first. If your question is not already answered, post a new one with a `[Device]` prefix in the title. See [the community page](/site/community/) for what to ask there and what to email instead.

## Still stuck

Write to **support@playtronica.com**. We aim for 24 hours, but a reply may take up to 3 business days.
