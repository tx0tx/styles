---
id: D-015
title: How does an app tell the library it is right-to-left?
type: decision
state: answered
answer: "Re-export Base UI's DirectionProvider from the main entry. Technical ruling by the groomer, 2026-11-29."
who: user
blocks: [T-0260, T-0261]
---

## Question
Should `@jplimack/styles` re-export Base UI's `DirectionProvider` from its main entry (A), or add a `dir` prop to `StylesProvider` (B)?

## Options
- A. Re-export `DirectionProvider`, `DirectionProviderProps` and `TextDirection` from `@base-ui/react/direction-provider` in `packages/styles/src/index.ts`. Apps write `<DirectionProvider direction="rtl">` and set `dir="rtl"` on `<html>`. Additive (no breaking change), three names, no new component code, no new test surface beyond "the export exists and Drawer obeys it". Matches the Base UI docs that agents and developers will also read. Unblocks T-0260 and T-0261 exactly as written.
- B. Add `dir?: "ltr" | "rtl"` to `StylesProviderProps`; `StylesProvider` renders Base UI's `DirectionProvider` around its children when `dir` is set. One provider for apps that already use `StylesProvider`, but it couples defaults and direction, and `StylesProvider` is optional today (apps that do not use it would still need a direction API). Also additive. T-0260 becomes "StylesProvider applies dir" (same size, different test: render `<StylesProvider dir="rtl"><Drawer …/></StylesProvider>`), and T-0261 wraps previews in `StylesProvider dir` instead.
- C. Do nothing: apps import `DirectionProvider` from `@base-ui/react` themselves. No library change, but `@base-ui/react` is a dependency of the library, not of the app, so under pnpm's strict layout the import does not resolve unless the app adds Base UI as its own dependency at the same exact version. The gallery has the same problem, so T-0261 cannot be built without adding a dependency to `apps/gallery/package.json`.

## Recommendation
A. Drawer and Toast already read `useDirection()` from Base UI (`packages/styles/src/components/drawer/drawer.tsx:72`, `toast/toast.tsx:231`), and Carousel will too (T-0264), so the direction context the app must supply is Base UI's. Re-exporting it is the smallest API that lets an app (and the gallery) supply it without a second copy of Base UI, and Drawer's meta already tells users to wrap RTL apps in `DirectionProvider` (`drawer.meta.ts:25`) — today they cannot do that through this library.

## What it blocks
- T-0260 (the export itself) and T-0261 (the gallery's direction switch, which imports it).
- Through T-0261: T-0265, the browser review of right-to-left and forced colours.
