// ===== MESSAGE CHECKER =====
// checkMessage(text) reads a message and looks for common scam warning signs.
// It returns: { level: "safe" | "caution" | "danger", title: "...", reasons: [...], advice: "..." }
// Each rule below is one kind of warning sign. Add more words to a rule to make it smarter.

const MESSAGE_RULES = [
  {
    points: 1,
    reason: "It tries to rush you (\"urgent\", \"immediately\", \"last chance\"). Scammers hurry you so you do not think.",
    words: ["urgent", "immediately", "right now", "act now", "last chance", "today only", "within 24 hours", "expires", "final warning", "hurry"]
  },
  {
    points: 2,
    reason: "It asks for private details like OTP, PIN, password or card number. Real banks never ask for these.",
    words: ["otp", "pin number", "your pin", "password", "cvv", "card number", "share your", "aadhaar number", "account number"]
  },
  {
    points: 1,
    reason: "It promises a prize, reward or free gift. Real prizes do not come from unknown messages.",
    words: ["lottery", "you have won", "winner", "prize", "lucky draw", "cashback", "free gift", "reward", "congratulations"]
  },
  {
    points: 2,
    reason: "It pretends to be police, a court, a government office or a bank officer, and may threaten you.",
    words: ["police", "cbi", "customs", "arrest", "digital arrest", "court", "rbi", "income tax", "trai", "narcotics", "warrant", "legal action"]
  },
  {
    points: 1,
    reason: "It says your account, SIM or service will be blocked or suspended unless you act.",
    words: ["will be blocked", "blocked", "suspended", "suspend", "kyc", "deactivated", "sim will", "account will be closed"]
  },
  {
    points: 2,
    reason: "It asks you to install an app or let someone control your phone. This is a common way to steal money.",
    words: ["anydesk", "teamviewer", "quicksupport", "install this app", "download this app", "screen share", "install the app"]
  },
  {
    points: 2,
    reason: "It asks you to send money or pay a fee first. Genuine offers never ask you to pay to receive something.",
    words: ["processing fee", "registration fee", "send money", "transfer money", "pay a small fee", "pay the fee", "upi id", "gift card", "send me money"]
  },
  {
    points: 1,
    reason: "It plays on your feelings (an accident, a hospital, a family member in trouble) and may ask you to keep it secret.",
    words: ["accident", "hospital", "in trouble", "don't tell", "do not tell", "keep this secret", "emergency", "kidnap", "bail"]
  },
  {
    points: 2,
    reason: "It claims to be a blessing, pilgrimage, donation or charity offer from someone you do not know.",
    words: ["bishop", "pilgrimage", "spiritual journey", "blessing", "donation", "charity fund", "inheritance"]
  }
];

// Finds web links inside the message
function findLinksInMessage(text) {
  const pattern = /(https?:\/\/[^\s]+|www\.[^\s]+|\b(?:bit\.ly|tinyurl\.com|t\.co|cutt\.ly|rb\.gy)\/[^\s]+)/gi;
  return text.match(pattern) || [];
}

function checkMessage(input) {
  const text = (input || "").trim();

  if (text === "") {
    return { level: "caution", title: "Nothing to check", reasons: ["Please paste a message first."], advice: "" };
  }

  const lower = text.toLowerCase();
  let score = 0;
  const reasons = [];

  // Go through each rule and see if any of its words appear
  for (const rule of MESSAGE_RULES) {
    const hit = rule.words.some(word => lower.includes(word));
    if (hit) {
      score += rule.points;
      reasons.push(rule.reason);
    }
  }

  // Check any links inside the message using the link checker
  const links = findLinksInMessage(text);
  if (links.length > 0) {
    const worst = links.map(l => checkLink(l)).find(r => r.level === "danger");
    if (worst) {
      score += 3;
      reasons.push("The message has a link that looks dangerous. Do not open it.");
    } else {
      reasons.push("The message has a link. Use \"Check a Link\" on the home screen before opening it.");
      score += 1;
    }
  }

  if (score >= 3) {
    return {
      level: "danger",
      title: "DANGER: This looks like a scam",
      reasons: reasons,
      advice: "Do not reply, click or send money. Show it to a family member you trust. If you lost money, call 1930."
    };
  }
  if (score >= 1) {
    return {
      level: "caution",
      title: "Be careful with this message",
      reasons: reasons,
      advice: "If you do not know the sender, do not reply. Call the person or bank on a number you already trust."
    };
  }
  return {
    level: "safe",
    title: "No warning signs found",
    reasons: ["We did not find common scam signs in this message."],
    advice: "This is only a quick check. If something still feels wrong, ask someone you trust."
  };
}

if (typeof module !== "undefined") { module.exports = { checkMessage, findLinksInMessage }; }
