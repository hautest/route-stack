import { afterEach, expect, test, vi } from "vitest";
import { frame } from "../test/browser";
import { slide, type Layer } from "./slide";
import { ios } from "./transitions";

const fast = { ...ios, duration: 80 };
const view = () => document.documentElement.clientHeight;

// Two screens in a root, as Stack renders them: the one arriving not shown.
function page(enterHeight: number, leaveHeight = 3000) {
  const root = document.createElement("div");
  const host = (height: number) => {
    const el = document.createElement("div");
    el.innerHTML = `<div style="height: ${height}px"></div>`;
    root.append(el);
    return { host: el, scroll: 0 } satisfies Layer;
  };
  // In the order of a back: Stack puts a new screen first (stack tests push).
  const enter = host(enterHeight);
  const leave = host(leaveHeight);
  (enter.host.firstElementChild as HTMLElement).style.display = "none";
  document.body.append(root);
  return { root, enter, leave };
}

let root: HTMLElement | null = null;
afterEach(() => {
  root?.remove();
  root = null;
  scrollTo(0, 0);
});

// One scroll, never two close together: iOS WebKit applies its answer to a
// scroll over one the page has made since, and for a frame
// visualViewport.offsetTop is off by the distance between the two. (By way of
// a viewport down, as Safari before iOS 27 needs from under its bar, a bar an
// app keeps above the keyboard jumped off screen.)
test("the window goes to the top in one scroll, from however little down", async () => {
  const made = page(3000);
  root = made.root;
  scrollTo(0, 50);
  made.leave.scroll = 50;
  const control = slide(made.enter, made.leave, fast, false);
  const scrolls = vi.spyOn(window, "scrollTo");
  try {
    control.aim("enter");
    expect(scrollY).toBe(0);
    for (let i = 0; i < 4; i++) await frame();
    // Aimed again as the layers' content is observed: to the top again, a
    // scroll that moves nothing. Never anywhere else.
    const tops = scrolls.mock.calls.map(([to]) => (to as ScrollToOptions).top);
    expect(tops.length).toBeGreaterThan(0);
    expect(tops.every((top) => top === 0)).toBe(true);
  } finally {
    scrolls.mockRestore();
  }
  control.end(made.enter, true);
});

test("from a viewport down or more, the window goes straight to the top", () => {
  const made = page(3000);
  root = made.root;
  scrollTo(0, view() + 100);
  made.leave.scroll = view() + 100;
  const control = slide(made.enter, made.leave, fast, false);
  control.aim("enter");
  expect(scrollY).toBe(0);
  control.end(made.enter, true);
});

// Made shorter under a window scrolled further than the new height lets it,
// the document clamps the window: to under Safari's bar, where the scroll to
// the top that follows is dropped.
test("the document is not made shorter while the slide lasts, only when it ends", async () => {
  const made = page(view() + 60);
  root = made.root;
  scrollTo(0, 1500);
  made.leave.scroll = 1500;
  const before = document.documentElement.scrollHeight;
  const control = slide(made.enter, made.leave, fast, false);
  control.aim("enter");
  await frame();
  await frame();
  expect(document.documentElement.scrollHeight).toBeGreaterThanOrEqual(before);
  control.end(made.enter, true);
  expect(document.documentElement.scrollHeight).toBeLessThan(before);
  expect(scrollY).toBe(0);
});

test("a scrolled screen is aimed at where it was left", () => {
  const made = page(3000);
  root = made.root;
  made.enter.scroll = 400;
  const control = slide(made.enter, made.leave, fast, false);
  control.aim("enter");
  expect(scrollY).toBe(400);
  control.end(made.enter, true);
});

// A window saved half a pixel down, or pulled above the page as the slide
// began, is at the top.
test.each([0.4, -20])("a screen saved at %f is reached as the top", (saved) => {
  const made = page(3000);
  root = made.root;
  scrollTo(0, 50);
  made.leave.scroll = 50;
  made.enter.scroll = saved;
  const control = slide(made.enter, made.leave, fast, false);
  control.aim("enter");
  expect(scrollY).toBe(0);
  // The window is there already: the layers drop at once.
  control.end(made.enter);
  expect(control.pending).toBe(false);
});

// The layers are placed where the stack is on screen: a slide that put the
// window back at the left would leave them beside it.
test("a window scrolled across stays there through a slide", () => {
  const made = page(3000);
  root = made.root;
  made.root.style.width = "200vw";
  scrollTo(250, 600);
  made.leave.scroll = 600;
  const control = slide(made.enter, made.leave, fast, false);
  control.aim("enter");
  expect(scrollX).toBe(250);
  expect(made.enter.host.style.left).toBe(
    `${made.root.getBoundingClientRect().left}px`,
  );
  control.end(made.enter, true);
  expect(scrollX).toBe(250);
});

// The root grows with the screen aimed at, from the observer of its content:
// an observer of the root itself would be left undelivered in that pass, which
// the browser reports to the page as an error. (Where a scrollbar that takes
// room comes with the growth, the screens get narrower in that pass and the
// browser reports it all the same, as with layers sized by the viewport.)
test("the root growing under a slide is not observed: no error to the page", async () => {
  const made = page(3000);
  root = made.root;
  const errors: string[] = [];
  const onError = (event: ErrorEvent) => errors.push(event.message);
  addEventListener("error", onError);
  const control = slide(made.enter, made.leave, fast, false);
  control.aim("enter");
  await frame();
  (made.enter.host.firstElementChild as HTMLElement).style.height = "6000px";
  await frame();
  await frame();
  expect(made.root.style.minHeight).toBe("6000px");
  removeEventListener("error", onError);
  control.end(made.enter, true);
  expect(errors).toEqual([]);
});
