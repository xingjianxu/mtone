# Shared persistent selection roles (#229)

1. Inventory actual persistent-selection CSS, not every use of aria-selected. Add failing checks for Calendar, Transfer, Pagination and TableOfContents.
2. Apply --mt-selected-bg and --mt-selected-text with Original fallbacks. Keep the subtle TOC transparent, and separate today/hover/focus/disabled behavior. Keep current advanced overrides on existing consumers.
3. Verify all affected components using non-blue selection overrides as well as light, dark and forced colors. Do not recolor transient autocomplete focus, toggles, DatePicker range endpoints or tab shapes.
4. Update the theme documentation and AI catalog, regenerate llms, and verify the exact candidate before merging. Include this change in the user-requested final full regression.
