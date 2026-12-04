// ===== LINK CHECKER =====
// checkLink(text) looks at a link and returns:
//   { level: "safe" | "caution" | "danger", title: "...", reasons: [...], advice: "..." }
// It uses simple rules (no internet needed), so it is a helper, not a guarantee.

const SHORTENERS = ["bit.ly", "tinyurl.com", "t.co", "goo.gl", "is.gd", "cutt.ly", "rb.gy", "shorturl.at", "ow.ly", "tiny.cc"];
const RISKY_ENDINGS = [".xyz", ".top", ".click", ".link", ".live", ".icu", ".buzz", ".work", ".tk", ".ml", ".ga", ".cf", ".gq", ".rest", ".monster"];
const SCAM_WORDS = ["prize", "lottery", "winner", "kyc", "verify", "urgent", "refund", "free", "gift", "reward", "claim", "blocked", "suspend", "expire", "otp"];

// Real websites of well-known brands. A link that mentions the brand but is NOT on its real site is suspicious.
const BRANDS = {
  sbi: ["sbi.co.in", "onlinesbi.sbi", "sbi.bank.in"],
  hdfc: ["hdfcbank.com"],
  icici: ["icicibank.com"],
  paytm: ["paytm.com"],
  phonepe: ["phonepe.com"],
  gpay: ["pay.google.com"],
  amazon: ["amazon.in", "amazon.com"],
  flipkart: ["flipkart.com"],
  whatsapp: ["whatsapp.com", "wa.me"],
  google: ["google.com", "google.co.in"],
  facebook: ["facebook.com"],
  instagram: ["instagram.com"]
};

function checkLink(input) {
  const original = (input || "").trim();

  if (original === "") {
    return { level: "caution", title: "Nothing to check", reasons: ["Please paste a link first."], advice: "" };
  }

  // Make the link readable by the computer (add https:// if missing)
  const startsWithHttp = original.toLowerCase().startsWith("http://");
  const hasScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(original);
  let url;
  try {
    url = new URL(hasScheme ? original : "https://" + original);
  } catch (e) {
    return { level: "caution", title: "This does not look like a link", reasons: ["It may be typed wrongly or may not be a web link."], advice: "Do not open it if you are not sure what it is." };
  }

  const host = url.hostname.toLowerCase().replace(/^www\./, "");

  // A real web address always has a dot (like google.com)
  if (!host.includes(".")) {
    return { level: "caution", title: "This does not look like a link", reasons: ["It may be typed wrongly or may not be a web link."], advice: "Do not open it if you are not sure what it is." };
  }
  const full = original.toLowerCase();
  let score = 0;
  const reasons = [];

  // Rule 1: shortened link hides the real address
  if (SHORTENERS.includes(host)) {
    score += 2;
    reasons.push("It is a shortened link, so you cannot see where it really goes.");
  }

  // Rule 2: no padlock (http instead of https)
  if (startsWithHttp) {
    score += 1;
    reasons.push("It is not a secure website (no padlock).");
  }

  // Rule 3: numbers instead of a website name
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) {
    score += 3;
    reasons.push("It uses numbers instead of a proper website name.");
  }

  // Rule 4: '@' symbol is a common trick
  if (original.includes("@")) {
    score += 3;
    reasons.push("It contains an '@' symbol, which is a common trick to hide the real website.");
  }

  // Rule 5: odd website endings
  if (RISKY_ENDINGS.some(end => host.endsWith(end))) {
    score += 2;
    reasons.push("It ends with an unusual web address ending often used in scams.");
  }

  // Rule 6: scam words
  const found = SCAM_WORDS.filter(w => full.includes(w));
  if (found.length > 0) {
    score += 2;
    reasons.push("It contains words scammers often use: " + found.slice(0, 3).join(", ") + ".");
  }

  // Rule 7: pretending to be a famous brand
  for (const brand in BRANDS) {
    const mentionsBrand = host.includes(brand);
    const isReal = BRANDS[brand].some(real => host === real || host.endsWith("." + real));
    if (mentionsBrand && !isReal) {
      score += 3;
      reasons.push("The link mentions \"" + brand + "\" but is not the real " + brand + " website.");
      break;
    }
  }

  // Rule 8: tricky look-alike characters
  if (host.includes("xn--")) {
    score += 3;
    reasons.push("The website name uses look-alike characters to copy another website.");
  }

  // Rule 9: very long link or too many parts
  if (original.length > 75) {
    score += 1;
    reasons.push("It is a very long link.");
  }
  if (host.split(".").length > 4) {
    score += 1;
    reasons.push("The website name has too many parts, which is unusual.");
  }

  // Decide the result
  if (score >= 3) {
    return {
      level: "danger",
      title: "DANGER: Do not open this link",
      reasons: reasons,
      advice: "Do not click it. Do not enter any details. Show it to a family member you trust."
    };
  }
  if (score >= 1) {
    return {
      level: "caution",
      title: "Be careful with this link",
      reasons: reasons,
      advice: "If you do not know who sent it, do not open it. Ask someone you trust first."
    };
  }
  return {
    level: "safe",
    title: "No warning signs found",
    reasons: ["We did not find any common scam signs in this link."],
    advice: "This is only a quick check. If you did not expect this message, still be careful. Never share your OTP or PIN."
  };
}

// This lets us test the file outside the browser. Browsers ignore it.
if (typeof module !== "undefined") { module.exports = { checkLink }; }
