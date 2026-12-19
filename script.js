
const form = document.getElementById("chatForm");
const input = document.getElementById("prompt");
const messages = document.getElementById("messages");
const newChat = document.getElementById("newChat");

function addMessage(role, text) {
  const div = document.createElement("div");
  div.className = "message";
  div.textContent = role + ": " + text;
  messages.appendChild(div);
  messages.scrollTop = messages.scrollHeight;
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const text = input.value.trim();
  if (!text) return;

  addMessage("You", text);
  input.value = "";

  const loading = document.createElement("div");
  loading.className = "message";
  loading.textContent = "DFXGPT is thinking...";
  messages.appendChild(loading);

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({message: text})
    });

    const data = await response.json();
    loading.textContent = "DFXGPT: " +
      (data.reply || data.error || "No response");
  } catch {
    loading.textContent = "DFXGPT: Connection error.";
  }
});

newChat.addEventListener("click", () => {
  messages.innerHTML = "";
});
