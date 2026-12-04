// ===== TRUSTED CONTACTS =====
// Contacts are saved on the phone itself (localStorage). Nothing is sent anywhere.

const STORAGE_KEY = "seniorSafeContacts";

function loadContacts() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch (e) {
    return [];
  }
}

function saveContacts(list) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    return true;
  } catch (e) {
    return false;
  }
}

// Keep only the digits, and use the last 10 so "+91 98765 43210" matches "9876543210"
function cleanNumber(number) {
  const digits = (number || "").replace(/\D/g, "");
  return digits.slice(-10);
}

function addContact(name, number) {
  const cleanName = (name || "").trim();
  const cleaned = cleanNumber(number);

  if (cleanName === "") return { ok: false, message: "Please type a name." };
  if (cleaned.length < 10) return { ok: false, message: "Please type a full 10-digit number." };

  const list = loadContacts();
  if (list.some(c => cleanNumber(c.number) === cleaned)) {
    return { ok: false, message: "This number is already saved." };
  }

  list.push({ name: cleanName, number: number.trim() });
  if (!saveContacts(list)) return { ok: false, message: "Could not save. Please try again." };
  return { ok: true, message: cleanName + " was added." };
}

function deleteContact(index) {
  const list = loadContacts();
  list.splice(index, 1);
  saveContacts(list);
}

// Returns { trusted: true, name: "..." } or { trusted: false }
function checkNumber(number) {
  const cleaned = cleanNumber(number);
  if (cleaned.length < 10) return { valid: false };
  const match = loadContacts().find(c => cleanNumber(c.number) === cleaned);
  return match ? { valid: true, trusted: true, name: match.name } : { valid: true, trusted: false };
}

if (typeof module !== "undefined") { module.exports = { loadContacts, addContact, deleteContact, checkNumber, cleanNumber }; }
