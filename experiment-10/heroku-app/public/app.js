const statusBadge = document.querySelector("#status");
const serverTime = document.querySelector("#server-time");
const uptime = document.querySelector("#uptime");
const requests = document.querySelector("#requests");
const runtime = document.querySelector("#runtime");
const note = document.querySelector("#note");
const refreshButton = document.querySelector("#refresh");

function formatUptime(totalSeconds) {
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    if (days) return days + "d " + hours + "h";
    if (hours) return hours + "h " + minutes + "m";
    if (minutes) return minutes + "m " + seconds + "s";
    return seconds + "s";
}

async function loadStatus() {
    refreshButton.disabled = true;
    note.textContent = "";
    try {
        const response = await fetch("/api/status", { cache: "no-store" });
        if (!response.ok) throw new Error("The server returned an error.");
        const data = await response.json();

        statusBadge.className = "state online";
        statusBadge.innerHTML = "<i></i> Online";
        serverTime.textContent = new Date(data.serverTime).toLocaleTimeString();
        uptime.textContent = formatUptime(data.uptimeSeconds);
        requests.textContent = String(data.requestsServed);
        runtime.textContent = "Node.js " + data.nodeVersion + " · Express server";
    } catch {
        statusBadge.className = "state offline";
        statusBadge.innerHTML = "<i></i> Offline";
        note.textContent = "Could not reach the status API. Check that the app is running and refresh.";
        runtime.textContent = "Waiting for an API response";
    } finally {
        refreshButton.disabled = false;
    }
}

refreshButton.addEventListener("click", loadStatus);
loadStatus();
window.setInterval(loadStatus, 15000);
