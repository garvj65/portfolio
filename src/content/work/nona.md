---
title: NONA
slug: nona
order: 3
repo: nona/
repoUrl: https://github.com/garvj65/nona
kicker: Real-time systems
headline: Your phone is the controller. Your PC runs the game.
metrics:
  - { value: "10–40 ms", label: "round trip, measured on a real phone" }
  - { value: "50 Hz", label: "full-state snapshots" }
  - { value: "91", label: "unit tests" }
---

## The problem

Phone-as-controller apps usually send button presses as events: key down, key up. Over home Wi-Fi a single lost "key up" leaves your car accelerating forever. I wanted a controller where a dropped packet can't leave a stuck input.

## What I built

NONA turns an Android phone into a game controller for Windows, with racing (touch and tilt), dual-stick and move-and-look layouts. It connects two ways:

- **Wi-Fi:** a QR-paired browser controller talks over WebSocket to a small Python/FastAPI companion on the PC, which drives Windows input or a virtual Xbox 360 pad.
- **Bluetooth:** a Kotlin Android app shows up as a Bluetooth keyboard and mouse, with nothing to install on the PC.

Instead of events, the phone sends the full controller state up to 50 times a second, each frame numbered. If one frame is lost, the next one fixes it 20 ms later. Wi-Fi also drops silently when a phone's screen locks, so the companion watches for silence and releases every key after 800 ms.

## What happened

Wi-Fi racing with touch and tilt works on a real phone (vivo Y33T) and a Windows laptop, with a measured round-trip latency of 10 to 40 ms between the phone and the companion. Stop and release were tested on the same setup.

The project runs 91 unit tests across Python, Node and the JVM, plus 18 browser smoke tests and an Android UI test in CI. The Bluetooth app and the virtual Xbox output pass CI, but haven't been tested on a real device or game yet.

## What I'd do next

Test the Bluetooth app on a real device, then native Wi-Fi pairing and a Windows installer. Further out: using the phone as a full replacement for a PS5 DualSense.
