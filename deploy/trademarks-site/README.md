# Swiss Trademark Deposit website

`node build.mjs` renders the English and French product pages into `dist/` and copies the policy, feedback and verification files from `public/`. The root opens the French page, as on ogram.swiss. This is the public information and setup site for the ChatGPT plugin. Vercel serves it at `https://trademarks.ogram.swiss/` and forwards `/mcp` to the existing Cloudflare Worker through `vercel.json`.

The site is deployed from this directory in the Vercel project `trademarks-ogram-swiss`. DNS for `trademarks.ogram.swiss` is managed at Infomaniak. The `.well-known/openai-apps-challenge` file verifies the branded domain in the OpenAI plugin portal; keep it when redeploying.

The install button targets the published global listing (`asdk_app_6ae32aa3f6ec81919359462b76569534`) at `https://chatgpt.com/plugins/plugin_asdk_app_6ae32aa3f6ec81919359462b76569534?open_in_app`. Its configured MCP URL is `https://mcp.trademarks.ogram.swiss/mcp`. The website also keeps the older `https://trademarks.ogram.swiss/mcp` forwarding route. The install button and the localized setup prompt both use the listing in `build.mjs`.

The Worker still runs behind its `workers.dev` origin. Its MCP initialization source notice points to `https://trademarks.ogram.swiss/sources`. Legacy `/privacy` and `/terms` URLs redirect to this site's current policies, so the existing published plugin listing also reaches them. These Worker changes were made in Cloudflare Quick Edit, most recently deployment `bc882367` on 24 September 2026. Preserve them if the Worker is rebuilt or redeployed from another source.

The 0.4.0 release adds anonymous daily totals by tool and outcome. The optional report and receipt-based deletion forms live at `/feedback`. Both submit JSON using same-origin POST requests to the corresponding `/api/wording-feedback` routes defined in Vercel. Report data goes directly from the website to the Worker. Protect the activity database and observe its retention and recovery rules documented in the Worker source.

The global plugin package is in `distribution/swiss-trademark-deposit-global`. The 26 research tools run through the existing MCP endpoint.

The product layout in `public/index.html`, masthead in `templates/header.html`, and navigation CSS and JavaScript are shared with Swiss Case Law. Edit translations in `templates/copy.json`. The photograph is the original office lounge scene from the third ad in ogram’s LinkedIn campaign, “la nouvelle école”, cropped to 4:3 for the product pages.
