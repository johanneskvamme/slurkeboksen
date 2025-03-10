import fetch from "node-fetch";

const POLL_INTERVAL = 15000; // 15 seconds
const LOCAL_URL = "http://localhost:3000/api/events/process";

type ProcessResponse = {
  success: boolean;
  processed?: number;
  failed?: number;
  circuit_breaker?: number;
  total?: number;
  error?: string;
};

async function pollEvents() {
  try {
    const response = await fetch(LOCAL_URL, {
      method: "POST",
    });

    const data = (await response.json()) as ProcessResponse;

    if (data.success) {
      console.log("✓", new Date().toISOString());
    } else {
      console.error("✗ Error:", data.error);
    }
  } catch (error) {
    console.error("✗ Failed to poll events:", error);
  }

  // Schedule next poll
  setTimeout(pollEvents, POLL_INTERVAL);
}

console.log("Starting event polling...");
console.log(`Polling ${LOCAL_URL} every ${POLL_INTERVAL / 1000} seconds`);
pollEvents();
