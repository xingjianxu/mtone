# AdminLayout HeaderActions (Issue #270)

1. Verify a route renders actions only in its nearest AdminLayout.Header, before extra. Cover local state, route removal, nesting, and scoped button defaults with Vitest.
2. Give each AdminLayout left, center and right header targets and portal route-owned actions into it. Hide empty regions, preserve the existing extra markup and use an internal button-size context.
3. Keep the header Toolbar single-row, demonstrate route-specific actions and narrow-screen overflow composition, update API and regenerate llms.txt.
4. Test the actual docs in Chromium in addition to the unit tests; bump only the main package, wait for exact targeted CI before merging, and verify the stable GitHub release and npm install.
