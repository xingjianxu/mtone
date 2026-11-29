# Timeline refresh (#226)

1. Replace legacy-api tests with behavior-driven tests for separate time/title/content, explicit loading, semantic overrides, theme colors and rails. Ensure they fail on the old implementation.
2. Rework Timeline and styles, using one shared marker/rail geometry, logical placement, a narrow-container fallback and horizontal scrolling. Expose timeWidth, item tone/color/variant/rail and semantic overrides.
3. Migrate all repository demos/tests, update the catalog and regenerate the AI reference. Provide interactive controls and examples for order, alternate/end layouts, horizontal scrolling, time alignment and custom markers.
4. Run affected tests and exact-candidate validation; merge and verify docs. No npm publication.
