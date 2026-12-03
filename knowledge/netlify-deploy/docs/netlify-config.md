# Netlify config notes
**Sources:** https://docs.netlify.com/configure-builds/file-based-configuration/ · https://docs.netlify.com/routing/headers/ · https://docs.netlify.com/site-deploys/create-deploys/

- `netlify.toml` at the repo root: `[build] publish = "."`, with an empty build command for a static site.
- `[[headers]] for = "/path/*"` with `[headers.values]` sets response headers (Content-Type, Cache-Control, Permissions-Policy).
- Deploy by linking the GitHub repo (each push to main redeploys) or with `netlify deploy --prod`.
