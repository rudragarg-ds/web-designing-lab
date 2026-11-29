# Experiment 10 — Static Website Deployment on Netlify

**Aim:** Prepare and deploy a static website using Netlify.

## Project structure

```text
experiment-10/
├── netlify-site/
│   ├── index.html
│   └── styles.css
└── README.md
```

## Run the site locally

Open `netlify-site/index.html` in a browser, or use a local development server from that folder.

## Deploy to Netlify

1. Sign in to Netlify and choose **Add new project → Import an existing project**.
2. Select the `web-designing-lab` GitHub repository.
3. Set the **Base directory** to `experiment-10/netlify-site`.
4. Leave the build command empty and set the **Publish directory** to `.`.
5. Choose **Deploy site** and wait for the deployment to finish.
6. Open the generated Netlify URL and verify that the page and its styling load correctly.

Netlify can redeploy the site when the connected repository receives updates. See [Netlify’s repository deployment guide](https://docs.netlify.com/start/quickstarts/deploy-from-repository/).

## Result

The static website is prepared for deployment on Netlify. After publishing, record the live URL and add a screenshot of the deployed website to the practical file.

> Do not put account passwords or access tokens in this repository.
