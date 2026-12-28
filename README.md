# DisplayLab
Visual SDR TV tuning and Xbox HDR setup guide. No backend; all data is local.

## What this does
- Full-screen visual patterns for dark/highlight detail, comfortable brightness, approximate gamma, sharpness, scaling, gradients, color steps, uniformity, pixels and motion.
- Model-aware preparation for LG OLED C5, other OLED/QD-OLED, LCD/mini-LED and generic displays.
- Xbox HDMI and HDR10 calibration checklist (official console HDR app), Dolby Vision guidance.
- Per model/source/room notes, visual results, JSON export and optional gamepad navigation.
- 45-second viewer timeout; no modifications to hardware, no service-menu operations.
- Browser sRGB codes are not HDMI video codes; browser HDR capability is not proof of HDR output; the site does not measure nits, D65, gamut, physical frequency or latency.

## Sources
ITU BT.814: https://www.itu.int/rec/R-REC-BT.814/en
Microsoft Xbox: https://news.xbox.com/en-us/2020/11/06/is-your-tv-ready-to-power-your-dreams/
Microsoft GDK: https://learn.microsoft.com/en-us/samples/microsoft/xbox-gdk-samples/hdrcalibration/
LG HGiG: https://www.lg.com/uk/support/product-support/troubleshoot/help-library/cs-CT00008333-20155146890287/
HGiG: https://www.hgig.org/doc/ForBetterHDRGaming.pdf
W3C: https://www.w3.org/TR/mediaqueries-5/
EIZO: https://www.eizo.be/monitor-test/

Open index.html through a local static server or GitHub Pages.

## 0.2
- Guided visual adjustment of real TV controls: enter current value and actual menu limits; answer the visual question, manually apply the suggested value, and repeat. Reversals bracket the next suggestion. Inconsistent or exhausted ranges stop rather than invent a correct value.
- Confirmed settings, approximate gamma choice and optional visible RGB steps are collected separately per variant. No instrument measurements or automatic TV setting changes.
- Separate HDMI input, picture mode and optional model name; original unspecified profiles remain available.
- Small 10% white-window contrast pattern, aspect-preserving canvas cap, explicit viewport-vs-fullscreen status, and on-stage keyboard/gamepad/HUD navigation.
- Browser animation cadence is a software observation, not panel refresh or latency.
- Tests: `node tests/calibration.test.js`, `node tests/test.js`, `node tests/patterns.test.js`.
