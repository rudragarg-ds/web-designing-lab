# Experiment 10 — Cloud Deployment

## Description

Deploy a static website on Netlify and a dynamic website on Heroku or AWS.

## Project structure

```text
experiment-10/
├── netlify-site/
│   ├── index.html
│   └── styles.css
├── heroku-app/
│   ├── package.json
│   ├── server.js
│   └── public/
│       ├── index.html
│       ├── styles.css
│       └── app.js
└── README.md
```

## 1. Run the dynamic app locally

From the `experiment-10/heroku-app` folder:

```bash
npm install
npm start
```

Open [http://localhost:3000](http://localhost:3000). The dashboard gets its server time, uptime, and request count from the Express endpoint at `/api/status`.

## 2. Deploy the static site to Netlify

1. Sign in to Netlify and choose **Add new project → Import an existing project**.
2. Select the `web-designing-lab` GitHub repository.
3. Set the **Base directory** to `experiment-10/netlify-site`.
4. Leave the build command empty and set the **Publish directory** to `.`.
5. Choose **Deploy**. Netlify will publish the static HTML and CSS site.

Netlify’s Git integration can redeploy the site when its connected repository receives updates. See [Netlify’s repository deployment guide](https://docs.netlify.com/start/quickstarts/deploy-from-repository/).

## 3. Deploy the dynamic app to Heroku

Heroku deployment requires a Heroku account and the Heroku CLI. From the repository root:

```bash
heroku login
heroku create your-unique-app-name
git subtree push --prefix experiment-10/heroku-app heroku main
```

Replace `your-unique-app-name` with an unused app name. Heroku will build the Node.js app from the `heroku-app` subtree and start it with `npm start`. Open the URL printed by Heroku. The dashboard calls `/api/status` on the deployed app.

Heroku assigns the listening port through `process.env.PORT`; the server uses that value automatically. See [Heroku’s Node.js deployment guide](https://devcenter.heroku.com/articles/deploying-nodejs).

## Result

The static site is prepared for Netlify, and the Express dashboard is prepared for Heroku. After deploying, record both live URLs and add screenshots of the deployed pages to the practical file.

> Deployment requires signing in to each hosting service. Do not put account passwords, MongoDB credentials, or API keys in this folder.
