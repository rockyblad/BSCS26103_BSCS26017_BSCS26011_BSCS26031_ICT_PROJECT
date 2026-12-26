# UniQuest database and offline setup

UniQuest uses Supabase, which is a hosted PostgreSQL database. The university catalog is stored in the database, not in `script.js`. The separate `catalog.json` file is a packaged offline snapshot; the browser also saves the latest successful database response on the device.

## 1. Set up Supabase

Open your Supabase project, choose **SQL Editor**, open `supabase_setup.sql`, paste the whole file into a new query, and click **Run**. You can run it again later to refresh the catalog; it upserts the supplied records.

## 2. Set the site connection

In Supabase, open **Project Settings → API**. Put the Project URL and the publishable key (or older `anon` key) in `supabase-config.js`. Never put a `secret` or `service_role` key in browser code.

## 3. Upload the site files

Put these files together at the top level of the GitHub repository: `index.html`, `styles.css`, `script.js`, `dreamscape.svg`, `supabase-config.js`, `catalog.json`, and `service-worker.js`. Keep `supabase_setup.sql` and this guide in the repository for setup and maintenance.

## Offline behavior

The first visit needs internet so the browser can download the site and, when configured, sync the latest catalog from Supabase. After that, the service worker caches the site files and the browser keeps a catalog copy, so the calculator can open and use that saved data offline. The offline catalog can be out of date. Visit while online to refresh it after changing database records. GitHub Pages must serve the site over HTTPS for service workers to work.

This is an offline reading/calculation cache. It does not make Supabase itself local, and changes made while offline are not written back to the database.
