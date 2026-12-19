export const OPENUI_LOGO = "/nk-logo.svg";

const q = (s: string, label?: string) => ({ displayText: label ?? s, prompt: s });

export const STARTERS = {
  en: [
    q("How many garbage spots are open across Bengaluru right now, and which wards have the most?", "Open spots across Bengaluru"),
    q("Show me photos from the worst ward", "Photos from the worst ward"),
    q("Which wards improved the most this month?", "Most improved wards"),
    q("How is my ward doing?"),
    q("Show me before and after cleanups", "Before and after cleanups"),
  ],
  kn: [
    q("ನನ್ನ ವಾರ್ಡ್ ಹೇಗಿದೆ?"),
    q("ದಕ್ಷಿಣ ಬೆಂಗಳೂರಿನ ಯಾವ ವಾರ್ಡ್‌ಗಳು ಸ್ವಚ್ಛತೆಗಾಗಿ ಹೆಚ್ಚು ದಿನ ಕಾಯುತ್ತಿವೆ?", "ದಕ್ಷಿಣದಲ್ಲಿ ಹೆಚ್ಚು ಕಾಯುತ್ತಿರುವ ವಾರ್ಡ್‌ಗಳು"),
    q("ಸ್ವಚ್ಛಗೊಳಿಸುವ ಮೊದಲು ಮತ್ತು ನಂತರದ ಫೋಟೋಗಳನ್ನು ತೋರಿಸಿ", "ಮೊದಲು ಮತ್ತು ನಂತರ"),
    q("ಸುಂಕೇನಹಳ್ಳಿಯ ಕಸದ ತಾಣಗಳ ಫೋಟೋಗಳನ್ನು ತೋರಿಸಿ", "ಸುಂಕೇನಹಳ್ಳಿ ಫೋಟೋಗಳು"),
    q("ಪಣತ್ತೂರು ವಾರದಿಂದ ವಾರಕ್ಕೆ ಸುಧಾರಿಸುತ್ತಿದೆಯೇ?", "ಪಣತ್ತೂರು ಸುಧಾರಿಸುತ್ತಿದೆಯೇ?"),
  ],
};

export const WELCOME = {
  en: {
    title: "Ask Bengaluru about its garbage",
    description:
      "Live answers from NammaKasa: citizen reports across 369 wards, as charts, maps and photos.",
  },
  kn: {
    title: "ಬೆಂಗಳೂರಿನ ಕಸದ ಬಗ್ಗೆ ಕೇಳಿ",
    description:
      "ನಮ್ಮಕಸದಿಂದ ನೇರ ಉತ್ತರಗಳು: 369 ವಾರ್ಡ್‌ಗಳ ನಾಗರಿಕ ವರದಿಗಳು, ಚಾರ್ಟ್, ನಕ್ಷೆ ಮತ್ತು ಫೋಟೋಗಳಾಗಿ.",
  },
};
