# Experiment 11 — Website Performance Optimization

# Experiment 11 — Website Performance Optimization

## Experiment description

Optimize an existing website by implementing caching, minification of CSS/JS, and lazy loading of images.

## Aim
Improve a website with browser caching, minified CSS and JavaScript, and lazy-loaded images.

## Project structure
experiment-11/
- index.html
- src/main.js
- src/styles.css
- public/service-worker.js
- netlify.toml
- vite.config.js
- package.json

## Requirements
Install Node.js 20.19 or newer. A current Node.js LTS release is recommended.

## Run locally
1. Open a terminal in the experiment-11 folder.
2. Run npm install.
3. Run npm run dev and open the local address printed by Vite.
4. For service-worker caching, use localhost in a normal browser tab. Service workers do not work when the page is opened directly as a file.

## Build the optimized site
Run npm run build. Vite creates a dist folder containing minified and fingerprinted CSS and JavaScript files. The Netlify configuration applies long-lived caching to fingerprinted assets and revalidates the HTML and service worker. The service worker caches the page shell and images in the browser.

## What to observe
- Images below the first visible section use native lazy loading.
- Open Developer Tools → Network and reload to observe image requests.
- Reload once while online, then use the browser's offline mode to see the cached page shell.
- Inspect the dist folder to see the minified build output.
- Netlify can publish the dist folder with an empty build command if you build locally first. For automatic builds from GitHub, use npm run build as the build command and dist as the publish directory.

## Result
The website uses minified production assets, cache headers for static resources, service-worker caching for repeat visits, and lazy loading for below-the-fold images.

## Resources
- Vite build guide: https://vite.dev/guide/build
- MDN lazy loading: https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/Lazy_loading
- MDN Service Worker API: https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API
