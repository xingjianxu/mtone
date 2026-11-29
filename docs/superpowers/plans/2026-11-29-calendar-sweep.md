# Calendar sweep (#225)

- [x] Add browser assertions to `tests/calendar.browser.mjs` and an opt-out fixture. Check no mount/selection animation, forward and backward clipping, keyboard focus, replacement on rapid navigation, year switching, and no motion when disabled.
- [x] Add `CalendarProps.animation?: "sweep" | "none"` (default `"sweep"`). Compare committed panel keys (YYYY-MM or YYYY). Move no DOM nodes; animate the existing tbody with an inset clip for 180ms, cancel an old animation before starting a newer one. Do not animate changing mode or a selection within the same panel. Use an immediate fallback.
- [x] Add the option to the Calendar playground and API/AI reference. Regenerate llms.txt and run applicable checks.
- [ ] Gate the merge on the exact targeted candidate and verify Pages. No npm publication.
