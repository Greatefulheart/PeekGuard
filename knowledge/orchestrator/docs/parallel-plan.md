# PeekGuard build plan (dependency graph)
1. **In parallel:** Wren (states) ∥ Iris (vision pipeline) ∥ Ledger (database) ∥ Juno (camera) ∥ Dex (netlify.toml)
2. **In parallel:** Forge (wraps Iris's pipeline in the worker; memory audit) ∥ Sable (styles Wren's states)
3. Theo integrates everything into index.html and app.js
4. **In parallel:** Shield (privacy review) ∥ Quinn (browser tests) ∥ Forge (reviews Mat deletion)
5. Fixes go back to the owner through Nova, and are re-tested
6. **In parallel:** Page (README, How it works, Resources) ∥ Dex (deploy)
