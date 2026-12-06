---
"route-stack": patch
---

Fix a one-frame glitch on iOS when a slide takes the window to the top from less than a viewport down: `visualViewport.offsetTop` read minus a viewport (an element placed with it, such as a bar kept above the keyboard, jumped off screen) and composited layers went blank. The window now goes to the top in one scroll, no longer by way of a viewport down. Safari on iOS 26 and earlier drops a scroll to the top while the window sits under its top bar: there the arriving screen can show scrolled by as much as the screen left was.
