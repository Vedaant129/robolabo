const statusBtn = document.getElementById("statusBtn");
const lightOn = document.getElementById("lightOn");
const lightOff = document.getElementById("lightOff");
const statusDiv = document.getElementById("status");

async function getStatus() {
  try {
    const res = await fetch("/api/status");
    const data = await res.json();

    statusDiv.innerHTML = `
      <h3>🛰 ${data.message}</h3>
      <p><b>Commander:</b> ${data.commander}</p>
      <p><b>Current Command:</b> ${data.latestCommand}</p>
      <p><b>Temperature:</b> ${data.sensors.temp ?? "N/A"} °C</p>
      <p><b>Light Level:</b> ${data.sensors.light ?? "N/A"}</p>
      <p><b>Uptime:</b> ${data.uptime}</p>
      <p><b>Last Update:</b> ${data.time}</p>
    `;
  } catch (err) {
    statusDiv.innerHTML = `<p style="color:red;">Connection error. Server might be offline.</p>`;
  }
}

async function sendCommand(command) {
  await fetch(`/api/control/${command}`, { method: "POST" });
  getStatus();
}

statusBtn.addEventListener("click", getStatus);
lightOn.addEventListener("click", () => sendCommand("lightOn"));
lightOff.addEventListener("click", () => sendCommand("lightOff"));

setInterval(getStatus, 3000);
getStatus();

