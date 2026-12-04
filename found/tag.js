"use strict";

const copy = {
  en: ["Found a suitcase?", "Use the contact below to reach its owner.", "Call the owner", "Email the owner", "No contact was found in this QR code.", "Is this your suitcase? Scan the code in the Worn Well app."],
  de: ["Koffer gefunden?", "Hier erreichst du die Person, der der Koffer gehört.", "Anrufen", "E-Mail schreiben", "Dieser QR-Code enthält keinen gültigen Kontakt.", "Dein Koffer? Scanne den Code in der Worn-Well-App."],
  ru: ["Нашли чемодан?", "Свяжитесь с владельцем по контакту ниже.", "Позвонить", "Написать на email", "В этом QR-коде нет действительного контакта.", "Это ваш чемодан? Отсканируйте код в приложении Worn Well."]
};

function readTag(fragment) {
  if (fragment.length > 1024) return null;
  const fields = new URLSearchParams(fragment.replace(/^#/, ""));
  if ([...fields].length !== 3 || fields.get("v") !== "1" ||
      !/^WW1-[A-F0-9]{12}$/.test(fields.get("id") ?? "")) return null;
  const phone = fields.get("tel");
  const email = fields.get("email");
  if (phone && !email && /^\+[1-9][0-9]{5,14}$/.test(phone)) {
    return { type: "tel", value: phone };
  }
  if (email && !phone && /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+$/.test(email) && email.length <= 120) {
    return { type: "email", value: email };
  }
  return null;
}

if (typeof document !== "undefined") {
  const languageButtons = document.querySelectorAll("[data-language]");
  const action = document.querySelector("#action");
  const tag = readTag(location.hash);

  function render(language) {
    const [heading, message, call, email, invalid, owner] = copy[language];
    document.querySelector("#owner").textContent = owner;
    document.documentElement.lang = language;
    document.title = heading;
    document.querySelector("#heading").textContent = heading;
    document.querySelector("#message").textContent = tag ? message : invalid;
    document.querySelector("#contact").textContent = tag?.value ?? "";
    languageButtons.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.language === language)));
    if (!tag) return;
    action.textContent = tag.type === "tel" ? call : email;
    action.href = tag.type === "tel" ? "tel:" + tag.value : "mailto:" + encodeURIComponent(tag.value).replace("%40", "@");
    action.hidden = false;
  }

  languageButtons.forEach(button => button.addEventListener("click", () => render(button.dataset.language)));
  const preferred = navigator.languages.map(value => value.split("-")[0]).find(value => Object.hasOwn(copy, value));
  render(preferred ?? "en");
}

if (typeof module !== "undefined") module.exports = { readTag };
