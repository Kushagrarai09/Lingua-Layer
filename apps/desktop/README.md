# LinguaLayer Desktop (Phase 2)

The Windows desktop client will be implemented here in Phase 2 using Electron + React + TypeScript.

Planned responsibilities:
- Main process: app lifecycle, secure IPC and global shortcut registration.
- Preload: narrowly scoped, typed IPC bridge.
- Renderer: floating translation panel and preferences.
- Native integration: user-consented selection/clipboard workflow first; accessibility adapters later.

No desktop process is shipped in the Phase 1 starter yet.
