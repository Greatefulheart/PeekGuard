---
name: netlify-static-deploy
description: Configure and deploy a static site on Netlify with netlify.toml: publish dir, headers, MIME types, caching.
---

# netlify-static-deploy

publish = ".", no build command. Headers: application/wasm for .wasm, application/xml for the cascade, cache vendor files with revalidation, Permissions-Policy camera=(self).

Used by: netlify-deploy.
