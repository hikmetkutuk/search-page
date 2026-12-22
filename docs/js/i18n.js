export const TEXTS = {
  tr: {
    title: "Arama",
    description: "Google'da arama yapan başlangıç sayfası",
    menu: "Üst menü",
    pomodoro: "Pomodoro",
    pomodoroStart: "Başlat",
    pomodoroPause: "Duraklat",
    pomodoroSkip: "Sonraki süreye geç",
    pomodoroReset: "Pomodoroyu bitir",
    focus: "Odak",
    shortBreak: "Mola",
    longBreak: "Uzun mola",
    github: "GitHub'da proje sayfası",
    mail: "Bana e-posta gönder",
    theme: "Açık / koyu temayı değiştir",
    motion: "Animasyonu durdur / sürdür",
    language: "TR / EN: İngilizceye geç",
    placeholder: "Ne arıyorsun?",
    search: "Google'da ara",
    wikipedia: "Vikipedi",
    maps: "Haritalar",
    lens: "Fotoğrafla ara (Google Lens)",
    lensQuestion: "Google'a gönderilsin mi?",
    lensCancel: "Vazgeç",
    lensSend: "Ara",
  },
  en: {
    title: "Search",
    description: "A start page that searches Google",
    menu: "Top menu",
    pomodoro: "Pomodoro",
    pomodoroStart: "Start",
    pomodoroPause: "Pause",
    pomodoroSkip: "Skip to the next phase",
    pomodoroReset: "End the pomodoro",
    focus: "Focus",
    shortBreak: "Break",
    longBreak: "Long break",
    github: "Project page on GitHub",
    mail: "Send me an email",
    theme: "Switch light / dark theme",
    motion: "Pause / resume the animation",
    language: "TR / EN: switch to Turkish",
    placeholder: "What are you looking for?",
    search: "Search Google",
    wikipedia: "Wikipedia",
    maps: "Maps",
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
