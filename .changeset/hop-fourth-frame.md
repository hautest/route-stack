---
"route-stack": patch
---

Fix a one-frame glitch on iOS when a slide takes the window to the top from less than a viewport down: `visualViewport.offsetTop` read minus a viewport (an element placed with it, such as a bar kept above the keyboard, jumped off screen) and composited layers went blank. The window's scroll to the top now comes four frames after the scroll a viewport down, not two: iOS WebKit applies its answer to the first scroll two frames after it, over a scroll made in that frame.
