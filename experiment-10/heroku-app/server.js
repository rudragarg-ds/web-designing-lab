const path = require("node:path");
const express = require("express");

const app = express();
const PORT = Number(process.env.PORT) || 3000;
let statusRequests = 0;

app.disable("x-powered-by");
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/status", (request, response) => {
    statusRequests += 1;
    response.set("Cache-Control", "no-store");
    response.json({
        status: "online",
        serverTime: new Date().toISOString(),
        uptimeSeconds: Math.floor(process.uptime()),
        requestsServed: statusRequests,
        nodeVersion: process.version
    });
});

app.get("*path", (request, response) => {
    response.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => {
    console.log("Experiment 10 dynamic app is running on port " + PORT);
});
