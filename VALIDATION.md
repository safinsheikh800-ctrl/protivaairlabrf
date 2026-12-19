# Validation

The core tests cover equal-height Pascal pressure and force ratios, conservation of displaced volume, hydrostatic pressure correction, equal shared-datum pressure, friction, and the energy balance. Numerical integration of input force independently checks the work calculation across multiple area ratios and both models.

Workflow tests exercise required load placement, valve preparation, sensor arming, bounded input stroke, stopping on tracking loss and recording completed trials. Gesture tests cover index-pointer pickup and docking, pinch ownership, fresh action commands, a held command's latch, stale camera frames, and relaxation of a point-operated piston.

The application test executes the shipped landmark decoder, interaction controller, physical trial state, camera wrapper, projection and software scene path. It uses simulated MediaPipe-shaped landmark packets, mocked browser DOM bounds and Canvas2D. Both pointing and pinching complete the experiment. Tests check the default car's measured forces and travel, matching ideal/friction records, settings and view controls, language switching, camera shutdown, mouse cancellation, keyboard load placement and two-contact touch navigation. Geometric checks confirm piston heads remain inside their cylinders and the input pad and output platform clear the cylinder rims throughout the stroke.

The Kenney GLB is checked for complete binary structure, expected SHA-256, bundled textures and license, and decoder-free loading requirements.

The managed browser preview service returned “preview relay unavailable”. Real browser layout, on-device WebGL, human webcam recognition accuracy and mobile performance remain unverified. The passing simulations establish application routing and model behavior within the declared tests.

The physical model covers slow prescribed lifting with incompressible fluid and specified seal friction. Its limits are described in the application's theory panel and README.

## Gesture update 2

Regression cases reproduce early closed pinches, stationary tremor, brief target misses, dropped frames, one-frame release flicker, delayed inference, two-hand contention and low-frame-rate (4 fps) dwell. Missing observations do not add dwell progress. Short occlusion preserves ownership and pauses physical motion; re-entry resets cursor filtering and rebases piston control to prevent a catch-up movement. Open-palm stopping, a loose-fist cancellation and a latched two-finger view shortcut run through the same decoder and controller as the experiment. The practice overlay is isolated from apparatus hit targets.

The application suite completes the ideal and seal-friction experiments with both point and pinch operation, including a pre-closed pinch, simulated tremor and every-fifth-packet dropout. It also checks the new practice lesson, quick/steady modes, clipping of the aiming finger, delayed-frame rejection and view shortcut. It uses synthetic landmark packets, not recordings of human camera sessions.

Browser QA was attempted again for this update; the managed preview relay is unavailable. The changed UI has not been visually inspected in a real browser. Human recognition accuracy, device-specific lighting and mobile performance require live-device validation. No 100% accuracy claim is made.
