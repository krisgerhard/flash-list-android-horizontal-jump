# FlashList: horizontal lists jump back to the first item on Android

A minimal Expo app (SDK 58, React Native 0.88.2, New Architecture) with
`@shopify/flash-list` 2.3.3, for
[Shopify/flash-list#2427](https://github.com/Shopify/flash-list/issues/2427).

## What it shows

`App.tsx` renders two horizontal FlashLists of 30 cards, each card nearly as
wide as the screen:

- **snapToInterval:** snaps one card at a time (`snapToInterval` is the card
  width plus the gap, `decelerationRate="fast"`).
- **No snapping:** the same list without `snapToInterval` or
  `decelerationRate`.

Neither passes `maintainVisibleContentPosition`, so both use FlashList's
default, which is on for horizontal lists since 2.3.1.

Under each list, **Settled on** shows the card the list came to rest on at the
end of each scroll, rounded to the nearest card. A card isn't added again when
the list comes to rest on the same one.

**Reset** puts both lists back on card 1.

## Run

Set up Java and the Android SDK for
[local Android builds](https://docs.expo.dev/guides/local-app-development/),
then start an emulator or connect an Android device with USB debugging enabled.
Use Node 22.13 or newer in 22.x, 24.3 or newer in 24.x, or 26 or newer (tested
with Node 24.24.0).

```sh
npm ci
npx expo run:android
```

This makes a debug build and loads the JavaScript from the dev server it starts.
If Metro's default port is busy, pass `--port 8097`, and use the same port when
you restart Metro after the patch.

## Steps

1. In one of the lists, swipe forward several cards.
2. Swipe back with short swipes.

## Expected

A short swipe back in the snapToInterval list lands on the previous card.
Without snapping, how far a swipe goes depends on the gesture, so look for a
sudden jump toward the start rather than a particular card count.

As a control, you can try `maintainVisibleContentPosition={{ disabled: true }}`.
That turns position keeping off, so it isn't equivalent to the fix.

## Actual

One backward swipe can land on card 1 or close to it, skipping the cards
between.

Scripted with `adb shell input swipe`, 1.6 s apart: on the snapToInterval
list, 10 forward and 10 back, 600 px in 150 ms; on the no-snapping list, 8
forward and 8 back, 700 px in 300 ms. Debug build, React Native 0.88.2.

| | 2.3.3 | With the fix below |
| --- | --- | --- |
| An Android device (Android 16), snapToInterval | Jumped toward the start in 5 of 5 runs: forward to card 11, then the first swipe back landed on card 1 | No sudden jump toward the start (5 runs): back from card 11 to card 1 one card per swipe |
| An Android device, no snapping | Jumped toward the start in 3 of 3 runs: one swipe back landed on card 1 from card 7 or 8 | No sudden jump toward the start (3 runs) |
| Pixel 6a emulator (Android 13), snapToInterval | Jumped toward the start in 5 of 5 runs: one swipe back landed on card 1 from card 3 or 7 | No sudden jump toward the start (5 runs) |
| Pixel 6a emulator, no snapping | Jumped toward the start in 3 of 3 runs: one swipe back landed on card 1 or 2 from card 7 | No sudden jump toward the start (3 runs) |

Some scripted forward swipes did not advance the snapping list on the emulator,
before and after the patch, so those runs started the backward pass closer to
the start.

## Try the fix

`ScrollView` keeps its content view's children unflattened when
`maintainVisibleContentPosition` is set, but Android's horizontal content view
ignores that. FlashList's `ScrollAnchor`, a `View` with only layout styles, is
flattened away there, so `maintainVisibleContentPosition` anchors to a list
cell instead, and the scroll position follows that cell when it is recycled
for an earlier item.

The fix keeps the anchor as a native view. Add `collapsable={false}` to it in
`node_modules/@shopify/flash-list`. The change that matters is in `dist/`,
which Metro loads.

`dist/recyclerview/components/ScrollAnchor.js`:

```diff
-        return (React.createElement(CompatView, { style: {
+        return (React.createElement(CompatView, { collapsable: false, style: {
```

Optional, the same change in the TypeScript source,
`src/recyclerview/components/ScrollAnchor.tsx`:

```diff
       <CompatView
+        collapsable={false}
         style={{
```

FlashList has no native code, so this needs no rebuild: restart the dev server
with `npx expo start --clear`, then close and reopen the app.
