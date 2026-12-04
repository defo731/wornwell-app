"use strict";

const copy = {
  en: ["Found a suitcase?", "Contact the owner", "Call", "Send email", "No contact was found in this QR code.", "Is this your suitcase? Scan the code in the Worn Well app."],
  de: ["Koffer gefunden?", "Kontakt aufnehmen", "Anrufen", "E-Mail schreiben", "Dieser QR-Code enthält keinen gültigen Kontakt.", "Dein Koffer? Scanne den Code in der Worn-Well-App."],
  ru: ["Нашли чемодан?", "Связаться с владельцем", "Позвонить", "Написать на email", "В этом QR-коде нет действительного контакта.", "Это ваш чемодан? Отсканируйте код в приложении Worn Well."]
};

function readTag(fragment) {
  if (fragment.length > 1024) return null;
  const fields = new URLSearchParams(fragment.replace(/^#/, ""));
  const entries = [...fields];
  const keys = new Set(entries.map(([key]) => key));
  if (entries.length < 3 || entries.length > 4 || keys.size !== entries.length ||
      entries.some(([key]) => !["v", "id", "tel", "email"].includes(key)) ||
      fields.get("v") !== "1" || !/^WW1-[A-F0-9]{12}$(?![\s\S])/.test(fields.get("id") ?? "")) return null;
  const phone = fields.get("tel");
  const email = fields.get("email");
  if (phone !== null && !/^\+[1-9][0-9]{5,14}$(?![\s\S])/.test(phone)) return null;
  if (email !== null && (email.length > 120 ||
      !/^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+$(?![\s\S])/.test(email))) return null;
  return { phone, email };
}

if (typeof document !== "undefined") {
  const languageButtons = document.querySelectorAll("[data-language]");
  const tag = readTag(location.hash);

  function render(language) {
    const [heading, message, call, email, invalid, owner] = copy[language];
    document.querySelector("#owner").textContent = owner;
    document.documentElement.lang = language;
    document.title = heading;
    document.querySelector("#heading").textContent = heading;
    document.querySelector("#message").textContent = tag ? message : invalid;
    languageButtons.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.language === language)));
    if (tag?.phone) setContact("phone", call, tag.phone, "tel:" + tag.phone);
    if (tag?.email) setContact("email", email, tag.email, "mailto:" + encodeURIComponent(tag.email).replace("%40", "@"));
  }

  function setContact(kind, label, value, href) {
    const action = document.querySelector("#" + kind + "-action");
    action.textContent = label;
    action.href = href;
    const valueElement = document.querySelector("#" + kind + "-value");
    const at = value.indexOf("@");
    if (at > 0) {
      // Allow a line break before "@" without changing the copied text.
      valueElement.replaceChildren(value.slice(0, at), document.createElement("wbr"), value.slice(at));
    } else {
      valueElement.textContent = value;
    }
    document.querySelector("#" + kind + "-contact").hidden = false;
  }

  languageButtons.forEach(button => button.addEventListener("click", () => render(button.dataset.language)));
  const preferred = navigator.languages.map(value => value.split("-")[0]).find(value => Object.hasOwn(copy, value));
  render(preferred ?? "en");
}

if (typeof module !== "undefined") module.exports = { readTag };
