---
"route-stack": patch
---

Fix a one-frame glitch on iOS when a slide takes the window to the top from less than a viewport down: `visualViewport.offsetTop` read minus a viewport (an element placed with it, such as a bar kept above the keyboard, jumped off screen) and composited layers went blank. The window now goes to the top in one scroll, no longer by way of a viewport down. On iOS 16.1 to 26, WebKit drops a scroll to the top while the page is scrolled less than the height of what covers the top of the WebView (the status bar in Safari): there the arriving screen can show scrolled by as much as the screen left was.
