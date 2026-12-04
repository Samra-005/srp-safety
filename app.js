// ===== APP: connects the screens to the link checker and contacts =====

// ---------- Moving between screens ----------
function showScreen(id) {
  document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
  document.getElementById(id).classList.add("active");
  window.scrollTo(0, 0);
  if (id === "contacts") renderContacts();
}

document.querySelectorAll("[data-go]").forEach(btn => {
  btn.addEventListener("click", () => showScreen(btn.dataset.go));
});

// Safe way to show text (prevents anything typed from being treated as code)
function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

// ---------- Check a Link ----------
document.getElementById("checkLinkBtn").addEventListener("click", () => {
  const result = checkLink(document.getElementById("linkInput").value);
  const reasons = result.reasons.map(r => "<li>" + escapeHtml(r) + "</li>").join("");
  const icon = result.level === "safe" ? "✅" : result.level === "caution" ? "⚠️" : "⛔";

  document.getElementById("linkResult").innerHTML =
    '<div class="result ' + result.level + '">' +
      "<h3>" + icon + " " + escapeHtml(result.title) + "</h3>" +
      "<ul>" + reasons + "</ul>" +
      (result.advice ? "<p><strong>" + escapeHtml(result.advice) + "</strong></p>" : "") +
    "</div>";
});

// ---------- Check a Message ----------
document.getElementById("checkMessageBtn").addEventListener("click", () => {
  const result = checkMessage(document.getElementById("messageInput").value);
  const reasons = result.reasons.map(r => "<li>" + escapeHtml(r) + "</li>").join("");
  const icon = result.level === "safe" ? "✅" : result.level === "caution" ? "⚠️" : "⛔";

  document.getElementById("messageResult").innerHTML =
    '<div class="result ' + result.level + '">' +
      "<h3>" + icon + " " + escapeHtml(result.title) + "</h3>" +
      "<ul>" + reasons + "</ul>" +
      (result.advice ? "<p><strong>" + escapeHtml(result.advice) + "</strong></p>" : "") +
    "</div>";
});

// ---------- Trusted Contacts ----------
function renderContacts() {
  const list = loadContacts();
  const ul = document.getElementById("contactList");
  if (list.length === 0) {
    ul.innerHTML = "<li>No contacts saved yet.</li>";
    return;
  }
  ul.innerHTML = list.map((c, i) =>
    "<li><span><strong>" + escapeHtml(c.name) + "</strong><br>" + escapeHtml(c.number) + "</span>" +
    '<span class="contact-actions">' +
      '<a class="call-btn" href="tel:' + c.number.replace(/[^0-9+]/g, "") + '">Call</a>' +
      '<button class="delete-btn" data-index="' + i + '">Delete</button>' +
    "</span></li>"
  ).join("");

  ul.querySelectorAll(".delete-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      deleteContact(Number(btn.dataset.index));
      renderContacts();
    });
  });
}

document.getElementById("addContactBtn").addEventListener("click", () => {
  const nameBox = document.getElementById("contactName");
  const numberBox = document.getElementById("contactNumber");
  const result = addContact(nameBox.value, numberBox.value);

  const msg = document.getElementById("contactMessage");
  msg.textContent = result.message;
  msg.style.color = result.ok ? "#1b7f3b" : "#b00020";

  if (result.ok) {
    nameBox.value = "";
    numberBox.value = "";
    renderContacts();
  }
});

document.getElementById("checkNumberBtn").addEventListener("click", () => {
  const result = checkNumber(document.getElementById("checkNumberInput").value);
  const box = document.getElementById("numberResult");

  if (!result.valid) {
    box.innerHTML = '<div class="result caution"><h3>⚠️ Please type a full 10-digit number</h3></div>';
  } else if (result.trusted) {
    box.innerHTML = '<div class="result safe"><h3>✅ Trusted</h3><p>This number belongs to <strong>' +
      escapeHtml(result.name) + "</strong>, someone you saved.</p></div>";
  } else {
    box.innerHTML = '<div class="result caution"><h3>⚠️ Unknown number</h3>' +
      "<p>This number is not in your trusted list. Do not share your OTP, PIN or bank details. " +
      "If they ask for money or say it is urgent, hang up and call a family member.</p></div>";
  }
});

renderContacts();

// ---------- Text size (remembered on the phone) ----------
let textSize = 22;
try { textSize = Number(localStorage.getItem("seniorSafeTextSize")) || 22; } catch (e) {}

function applyTextSize() {
  document.documentElement.style.setProperty("--base-size", textSize + "px");
  try { localStorage.setItem("seniorSafeTextSize", textSize); } catch (e) {}
}

document.getElementById("biggerBtn").addEventListener("click", () => {
  textSize = Math.min(textSize + 4, 34);
  applyTextSize();
});
document.getElementById("smallerBtn").addEventListener("click", () => {
  textSize = Math.max(textSize - 4, 18);
  applyTextSize();
});
applyTextSize();

// ---------- Ask my family ----------
// After a risky result, show buttons that open WhatsApp with the message ready to send.
const askData = {};

function buildFamilyMessage(kind, text) {
  const what = kind === "link" ? "this link" : "this message";
  return "Hello, I received " + what + " and I am not sure if it is safe. " +
         "Can you please check it for me before I do anything?\n\n" + text.slice(0, 500);
}

function addAskFamily(boxId, kind, text, level) {
  if (level === "safe" || text.trim() === "") return;
  askData[boxId] = { kind: kind, text: text };

  const contacts = loadContacts().slice(0, 3);
  let html = '<div class="ask-family"><h3>Not sure? Ask your family</h3>';
  contacts.forEach((c, i) => {
    html += '<button class="ask-btn" data-box="' + boxId + '" data-index="' + i + '">💬 Send to ' + escapeHtml(c.name) + "</button>";
  });
  html += '<button class="ask-btn secondary" data-box="' + boxId + '" data-index="-1">💬 Ask someone else on WhatsApp</button></div>';

  document.getElementById(boxId).insertAdjacentHTML("beforeend", html);
}

// Runs after the checks above, because it is added later
document.getElementById("checkLinkBtn").addEventListener("click", () => {
  const text = document.getElementById("linkInput").value;
  addAskFamily("linkResult", "link", text, checkLink(text).level);
});
document.getElementById("checkMessageBtn").addEventListener("click", () => {
  const text = document.getElementById("messageInput").value;
  addAskFamily("messageResult", "message", text, checkMessage(text).level);
});

// When an "Ask" button is tapped, open WhatsApp with the message filled in
document.addEventListener("click", event => {
  const btn = event.target.closest(".ask-btn");
  if (!btn) return;
  const data = askData[btn.dataset.box];
  if (!data) return;

  const message = encodeURIComponent(buildFamilyMessage(data.kind, data.text));
  const index = Number(btn.dataset.index);
  let url = "https://wa.me/?text=" + message;   // opens WhatsApp so you pick the person

  if (index >= 0) {
    const contact = loadContacts()[index];
    if (contact) {
      url = "https://wa.me/91" + cleanNumber(contact.number) + "?text=" + message;  // 91 = India
    }
  }
  window.open(url, "_blank");
});
