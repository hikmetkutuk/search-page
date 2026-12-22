export const TEXTS = {
  tr: {
    title: "Arama",
    description: "Google'da arama yapan başlangıç sayfası",
    menu: "Üst menü",
    github: "GitHub'da proje sayfası",
    mail: "Bana e-posta gönder",
    theme: "Açık / koyu temayı değiştir",
    language: "TR / EN: İngilizceye geç",
    placeholder: "Ne arıyorsun?",
    search: "Google'da ara",
    lens: "Fotoğrafla ara (Google Lens)",
    lensQuestion: "Google'a gönderilsin mi?",
    lensCancel: "Vazgeç",
    lensSend: "Ara",
  },
  en: {
    title: "Search",
    description: "A start page that searches Google",
    menu: "Top menu",
    github: "Project page on GitHub",
    mail: "Send me an email",
    theme: "Switch light / dark theme",
    language: "TR / EN: switch to Turkish",
    placeholder: "What are you looking for?",
    search: "Search Google",
    lens: "Search with a photo (Google Lens)",
    lensQuestion: "Send to Google?",
    lensCancel: "Cancel",
    lensSend: "Search",
  },
};

/** Parses "aria-label:mail title:mail" into target and text key pairs. */
export function parseBindings(value) {
  return value.trim().split(/\s+/).map((pair) => {
    const [target, key] = pair.split(":");
    return { target, key };
  });
}
