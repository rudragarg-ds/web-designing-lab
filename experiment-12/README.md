# Experiment 12 — MERN Application on AWS

## Aim
Build and prepare a full-stack MERN book collection application for deployment as an AWS App Runner web service connected to MongoDB Atlas.

## Project structure
experiment-12/
- client/ — React interface built with Vite
- models/Book.js — MongoDB book schema
- server.js — Express API and production static-file server
- apprunner.yaml — AWS App Runner build and run configuration
- .env.example — local environment variable template

## Requirements
Node.js 20 or newer, npm, a MongoDB Atlas database, and an AWS account for cloud deployment.

## Run locally
1. Create a MongoDB Atlas database and copy its application connection string.
2. Copy .env.example to .env and replace the sample MONGODB_URI with your connection string.
3. From experiment-12, run npm install.
4. Start the API with npm run dev:server.
5. In another terminal, run npm run dev:client and open the local Vite address.
6. The React development server forwards /api requests to the Express server on port 8080.

Do not commit .env or publish database credentials. Configure Atlas network access so the application can connect, and use a strong database user password.

## AWS deployment outline
This project includes an App Runner configuration file for the Node.js 22 managed runtime. In AWS App Runner, create a service from the GitHub repository and select experiment-12 as the source directory. Use the repository's apprunner.yaml configuration. Add MONGODB_URI as a protected service environment variable in the App Runner service settings, then deploy and open the generated service URL. The application serves both the built React interface and the Express API from that URL.

Review AWS and MongoDB Atlas pricing before creating cloud resources. Remove the service and any unused database resources after the practical if they are no longer needed.

## API routes
- GET /api/health — service health
- GET /api/books — list books
- POST /api/books — add a book
- PATCH /api/books/:id — update a book
- DELETE /api/books/:id — remove a book

## Result
A React client communicates with an Express REST API. Mongoose stores book records in MongoDB, and App Runner can build and run the application from the experiment folder.

## Resources
- AWS App Runner Node.js runtime: https://docs.aws.amazon.com/apprunner/latest/dg/service-source-code-nodejs.html
- AWS App Runner source code service: https://docs.aws.amazon.com/apprunner/latest/dg/service-source-code.html
- MongoDB Node.js driver guide: https://www.mongodb.com/docs/drivers/node/current/
