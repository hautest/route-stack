import { contentOf, type Layer } from "./layers";

// The slide that last set each root's height: a drop put off leaves it to a
// slide that has aimed since.
const owners = new WeakMap<HTMLElement, object>();

/**
 * The window at `y`, at once: a page's own `scroll-behavior: smooth` would
 * take frames to get there, the layers dropped meanwhile.
 */
export const scrollWindow = (y: number) =>
  // Across, it stays where it is: the layers were placed there.
  scrollTo({ top: y, left: scrollX, behavior: "instant" });

/**
 * The window behind the layers. Dropping the layers and scrolling the window
 * in the same frame is what iOS WebKit paints blank, so the window is put
 * where the screen sits frames before the end, behind the layers (fixed, so
 * nothing moves), and the end only drops them. The root keeps the height the
 * window needs meanwhile: the lifted hosts are out of flow and the scroll
 * would clamp. Only ever more of it while the slide lasts: a document made
 * shorter clamps the window where it is. To the top it goes in one scroll,
 * not by way of a viewport down: iOS WebKit applies the UI process's answer
 * to a scroll over one the page has made since, so after two scrolls a frame
 * or two apart the layout viewport can sit where the first left it for a
 * frame (visualViewport.offsetTop off by the distance between them,
 * composited layers blank). The way round was for a WebKit bug in iOS 16.1 to
 * 26: a scroll to the top is dropped while the window is scrolled less than
 * the WebView's top inset (the status bar in Safari), so there the screen
 * arriving can show scrolled as the one left was. Whatever moves the window
 * after it was aimed, the end of the slide measures and aims again.
 */
export function aimOf(
  root: HTMLElement,
  owner: object,
  offsetOf: (layer: Layer) => number,
  /** The root was made taller: a scrollbar that takes room may have come. */
  grown: () => void,
) {
  let aimed: Layer | null = null;
  let tall = 0;

  const grow = (height: number) => {
    owners.set(root, owner);
    if (height <= tall) return;
    tall = height;
    root.style.minHeight = `${height}px`;
    grown();
  };

  return {
    /** The layer the window was last put at. */
    get aimed() {
      return aimed;
    },
    /** `height` and `offset` when already read, before other writes. */
    at(
      layer: Layer,
      height = contentOf(layer.host).offsetHeight,
      offset = offsetOf(layer),
    ) {
      aimed = layer;
      grow(height);
      // By the pixel: a window half a pixel down, or pulled above the page,
      // is at the top. Further down it goes where the screen was, to the
      // fraction, so the scroll that settles it after the drop moves nothing.
      scrollWindow(Math.round(offset) > 0 ? offset : 0);
    },
    /** Lets the root size to its content again, unless another slide holds it. */
    release() {
      if (owners.get(root) === owner) root.style.removeProperty("min-height");
    },
  };
}
