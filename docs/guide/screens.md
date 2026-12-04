# Screens

A screen is everything inside `<Stack>`. It slides as one, and anything outside the stack stays where it is. Each history entry shows one screen, and several entries can show the same one.

## Push, replace and traverse {#push-replace-traverse}

History moves in three ways, the kinds of the Navigation API:

| Kind     | What                       | Examples                                                                          |
| -------- | -------------------------- | --------------------------------------------------------------------------------- |
| push     | adds an entry              | link, `navigate()`, `router.push()`                                               |
| replace  | changes the current entry  | `navigate(…, { replace: true })`, `router.replace()`, redirects                   |
| traverse | moves to an existing entry | back/forward buttons, `history.back()`, `history.go(n)`, swipe back, Android back |

A traverse only says that history moved to an entry that already exists. It doesn't say whether that was back or forward, so the stack works out the direction itself. Open a list, then a post, then its comments, and press back: the post is earlier in history than the comments, so it slides `back`. Press forward from there and it slides as a `push`. That is the `direction` passed to `animate`.

## Deciding what is a new screen {#what-is-a-new-screen}

On every navigation the stack decides whether a new screen slides in, or the current screen stays and only its content changes. A screen that stays doesn't remount, so state such as input focus is kept.

A function called `sameScreen` makes this call. It gets the URL before and after the move, and returns `true` for the same screen or `false` for a new one. Unless you pass your own, the stack uses `defaultSameScreen`, which ships with route-stack. Its rule is:

- A push is a new screen. A push from `/items?id=1` to `/items?id=2` slides in a new screen. If only the `#` part differs, as in `/page` → `/page#section`, it is the same screen.
- A replace to the same pathname is the same screen. Typing in a search box that replaces `?q=a` with `?q=ab` keeps the screen. A replace to another path (a redirect) is a new screen.
- A traverse (back, forward) returns to the screen that entry showed before. Going back in the first example brings `id=1` back as it was. An entry not seen before is decided as for a push.

The `#` push here is one your router makes with `pushState`. Native `#` anchor navigation is [not supported](/reference/limitations#routers).

## Changing the rule with sameScreen {#same-screen}

When the default rule doesn't fit, write your own `sameScreen` and pass it to the `sameScreen` prop of `<Stack>`. It gets the URL before the move (`from`), the URL after it (`to`) and how it moved (`type`, `"push"` or `"replace"`).

Say a detail page switches tabs by pushing `?tab=`. With the default rule, every tab tap slides in a new screen. This function keeps the screen when only `?tab=` differs, and leaves every other move to the default rule:

```tsx check
import { defaultSameScreen, type SameScreen } from "route-stack";

const withoutTab = (url: string) => {
  const u = new URL(url, "http://_");
  u.searchParams.delete("tab");
  return u.pathname + u.search;
};

const sameScreen: SameScreen = (from, to, type) =>
  withoutTab(from) === withoutTab(to) || defaultSameScreen(from, to, type);

// <Stack sameScreen={sameScreen}>
```

- `from` and `to` are URLs without the origin, such as `/items/1?tab=info`.
- The stack calls the function at other times too, not only on a move. Only compare the URLs, with no side effects.

When it is called, and how a `false` replace slides, is in the [API](/reference/api#samescreen).

## Kept screens {#kept-screens}

A screen you leave stays mounted as long as back can still reach it. This is a kept screen. Going back shows it as it was, with nothing loaded again.

Here is what happens when you go from a list to a detail screen and back:

1. Push from the list to the detail screen. The list is kept.
2. Go back. The kept list shows as it was.
3. When the slide ends, the detail screen is dropped. Going forward to it renders it fresh.

A screen that a replace swaps out can't be reached again, so it is dropped too.

Good to know about kept screens:

- There is no limit on how many are kept.
- A kept screen is frozen. It does not re-render on store or context updates until it shows again. See [Overview](/how-it-works/overview#the-dom).
- Its effects run again when it shows again. Whether it refreshes its data then is the app's choice.
- Kept screens live in memory, so a reload starts fresh.

## How entries are told apart {#how-entries-are-told-apart}

The stack tells entries apart by a key and an index it keeps for each one in `history.state`.

- It merges into the state the router writes; routers keep their own fields.
- Entries created before route-stack loaded are remembered by URL. So are entries made by `#anchor` links, which the stack does not support. See [Limitations](/reference/limitations#routers).
- Load route-stack with the app, before the first navigation. Entries made before it share one index, so their order is unknown.
