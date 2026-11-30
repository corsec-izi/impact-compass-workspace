# Indonesian and English Dashboard

- Make Bahasa Indonesia the first-load language and add a compact `ID / EN` selector to the dashboard and standalone notice pages.
- Translate all fixed interface copy, including navigation, filters, status labels, overview metrics and charts, notices, and error screens. Keep program names, organization names, and other stored records unchanged.
- Remember the selected language in the browser only; do not add account preference fields or database records.
- Update the document language and page metadata when the user switches languages.

## Technical details

- Add a typed translation dictionary and a shared language context in the root app shell.
- Start with Indonesian on the server and during first render; restore a saved English choice after hydration to avoid mismatches.
- Reuse one language selector across dashboard and standalone pages. Add no new dependency or database changes.
- Verify the selector, language persistence, route metadata, existing routing tests, and preview build.
