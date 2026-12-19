# Protiva · Pascal’s Hydraulic Lift Lab — Gesture update 2

বাংলা / English · Browser-based 3D · Hand-operated experiment

Open the hosted site, allow the browser camera, and choose a load from the tray. Local versions serve the bundled dist directory over localhost or HTTPS. Camera inference, physics and rendering execute on the device.

## হাতে পরীক্ষা

১. ক্যামেরা চালিয়ে প্রিভিউতে 100, 500 বা CAR চিহ্নে তর্জনীর সাদা বিন্দু রাখুন। চিমটি করুন বা অন্য আঙুল গুটিয়ে তর্জনী দিয়ে বৃত্ত পূর্ণ করুন। লোড তুলে ◎ চিহ্নে নিয়ে চিমটি খুলুন বা প্রায় ০.৪৫ সেকেন্ড স্থির রাখুন।
২. V চিহ্নে সার্কিট প্রস্তুত করুন। আঙুল সরিয়ে ◷ চিহ্নে মাপ শুরু করুন।
৩. F₁ চিহ্নে চিমটি বা তর্জনী দিয়ে ধরুন। একই হাত ধীরে নিচে নামালে ছোট পিস্টন নামে। হাত খুলে বিশ্রামে রাখলে থামে।
৪. ইনপুট ৩০ cm চললে মাপ স্থির হয়। তার আগেও “পাঠ স্থির করুন” ব্যবহার করা যায়। + চিহ্নে পাঠ রাখুন, I/R চিহ্নে অন্য মডেলে একই লোড দিয়ে তুলনা করুন।
৫. A₁ ও × দিয়ে লোড বসানোর আগে ক্ষেত্রফল বদলানো যায়। নতুন পরীক্ষা দিয়ে পিস্টন ফেরান। এই প্রোটোকলে ঊর্ধ্বমুখী লোড তোলার stroke মাপা হয়।

## Controls

The camera controls the input displacement. The displayed force is the calculated force required for a slow lift.

- An already-closed pinch can also acquire a target after a 0.20 s hold, so an early pinch does not require repeated tapping.
- Thumb–index pinch picks up and drags a load. Opening seats it within the platform ring.
- Holding an index pointer for 0.55 s (or 0.85 s in Steady mode) acquires a load or control. The platform requires a separate 0.45 s dwell to seat the carried load. A piston acquired by pointing follows downward hand travel until the user relaxes their fingers.
- Action buttons require a fresh pinch or a pointer hold. A new pinch can activate the next step in the same place; otherwise move to a new target or relax briefly to rearm. Held commands do not repeat.
- A missing hand packet pauses motion immediately when received. Brief gaps preserve the grip for up to 0.8 seconds; the same hand and pose can resume from the paused position. Longer loss cancels the grip. Delayed inference older than 700 ms cannot operate the experiment; a stopped stream expires after the bounded freshness window. Camera previews use the exact inverse cursor mapping for the visible targets.
- Hold ✌ for 0.85 seconds with no object acquired to enter or exit hand-view mode. Relax before repeating. Holding the gesture or showing it with both hands cannot repeatedly toggle the mode.
- An open palm immediately pauses an acquired piston. A loose fist (thumb out) held for 0.65 seconds cancels a carried load.
- Gesture practice checks pointing, pinching and open palm without changing the experiment. The camera and stage show the same filtered cursor, progress ring, recognized pose and confirmation. Small target misses and one-frame pose flickers no longer reset or drop everything.
- In hand-view mode, one pinch orbits and two pinches pan/zoom. Mouse empty-space drag orbits, Shift/right drag pans, and the wheel zooms. Two touch contacts pan and zoom.
- Keyboard users can activate a load with Enter, then seat it on the focused platform with Enter. Focus the input control and use Down for a 1 cm stroke or Up to stop. The stage supports arrow orbit, +/− zoom and Home.
- Records are saved in this browser, up to 50 readings, and can be exported as CSV with units in the headers. Changing apparatus settings starts a fresh trial.

## Physics model

The simulation is a slow, prescribed lifting stroke of an incompressible hydraulic system. The output piston supports a selected 100, 500 or 1,000 kg mass. Platform mass is zero in this model. Input area A₁ is 5, 10 or 20 cm², and A₂/A₁ is 2, 5, 10 or 20.

At equal initial piston-face elevations, ideal pressure is equal and the force ratio follows the area ratio. Oil conservation gives A₁x₁ = A₂x₂. The output rise is x₂ = x₁A₁/A₂. The maximum input stroke is 0.30 m.

As the input face moves down and output face up, their pressure difference is ρg(x₁+x₂). This head correction is retained in both modes, with oil density 850 kg/m³ and g = 9.81 m/s². Gauges show piston-face gauge pressures.

In ideal mode f₁ = f₂ = 0. In the real-device mode, constant resisting seal forces f₁ = 25 N and f₂ = 400 N illustrate friction during a slow upward lift.

- P₂ = (mg + f₂)/A₂
- P₁ = P₂ + ρg(x₁+x₂)
- F₁ = P₁A₁ + f₁
- F₂ = P₂A₂
- W_load = mgx₂
- ΔU_fluid = ½ρgA₁(1+A₁/A₂)x₁²
- W_loss = f₁x₁ + f₂x₂
- W_input = W_load + ΔU_fluid + W_loss

The fluid energy term comes from moving liquid from the descending input column into the rising output column. Pressures corrected to a shared datum remain equal. A matched comparison uses the same load, areas and final stroke.

Acceleration, fluid compression, leakage, temperature effects and dynamic pipe losses are outside this quasi-static model. Gestures prescribe position and do not measure a person's physical force. The scene enlarges objects and axes for visibility.

## Assets and dependencies

Kenney's CC0 Sedan Sports GLB is bundled with source and license information. The other apparatus meshes are created for this lab. Three.js, MediaPipe and One Euro Filter are bundled locally with their licenses. No runtime CDN or paid tracking service is needed. See dist/THIRD-PARTY-NOTICES.md.

## Local copy and tests

The hosted site runs in a browser. To open the downloadable copy, run START-WINDOWS.bat or START-MAC-LINUX.sh, then visit http://localhost:8765. These launchers use Node or Python to serve static files. Direct file URLs cannot reliably load browser modules, WASM and camera features.

Run npm test with Node 20+ for physics, gesture, asset and camera recovery tests. The optional application test uses linkedom 0.18.12. Run npm ci followed by npm test inside tests/dom. See docs/VALIDATION.md for the verification limits.
