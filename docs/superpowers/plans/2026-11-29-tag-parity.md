# Tag feature parity (#228)

1. Add tests for the cancellable close action, custom accessible close button, clickable link with separate close action, disabled actions, and selectable tags.
2. Add filled/solid/outlined appearances while retaining filter and sizes. Use a shared palette plus semantic tones; allow a CSS color override and a leading icon. Replace the removal-only prop with a cancellable close action; update examples and tests.
3. Add a controlled standalone Tag.Checkable and reuse TagToggleGroup for controlled/uncontrolled single or multiple selection, with optional icons and item styling. Keep the documented group entry.
4. Follow Ant Design’s progression in docs: basic, colors/variants, adding/removing dynamically, checkable and group, status, and icons. Keep the filter example and first interactive demo. Regenerate llms and verify.
