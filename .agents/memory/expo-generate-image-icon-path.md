---
name: generateImage app icon path collision
description: generateImage sometimes writes to a suffixed filename instead of the requested assets/images/icon.png path, requiring a manual rename.
---

When generating a custom app icon for an Expo app and requesting output at
`assets/images/icon.png`, `generateImage` has repeatedly (seen in Colny
Resident and Colny Admin) written the file to `icon_2.png` (or similar
suffixed name) instead of the exact requested path, likely due to a
filename collision with a placeholder asset already at that path.

**Why:** app.json references the icon by exact path, so if the file lands
under a different name, the app silently keeps using the old/placeholder
icon until someone notices.

**How to apply:** after calling `generateImage` for an app icon, always
verify the actual output path in the tool result, and `mv` it to the exact
path referenced in `app.json` (e.g. `assets/images/icon.png`) before
restarting the workflow.
