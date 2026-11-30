# Tag control sizes (#233)

- Assert defaults and explicit sizing for Tag, Tag.Checkable, and TagToggleGroup.
- Keep Tag compact by default; opt into shared control height with sizeScale. Use the same existing theme tokens to size group options, disclosure, and the collapsed row. Preserve selection, removal, and overflow behavior.
- Expose size controls in the docs and show a Tag and Tag.Checkable beside a Button. Regenerate llms.txt. Verify exact candidate before merging and confirming Pages.
