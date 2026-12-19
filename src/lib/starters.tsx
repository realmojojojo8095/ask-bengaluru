export const OPENUI_LOGO = "/nk-logo.svg";

const q = (s: string) => ({ displayText: s, prompt: s });

export const STARTERS = {
  en: [
    q("Which South Bengaluru wards have waited longest for cleanup?"),
    q("How is my ward doing?"),
    q("Show me before and after cleanups"),
    q("Show me photos of Sunkenahalli's worst spots"),
    q("Is Panathur getting better week by week?"),
  ],
  kn: [
    q("ದಕ್ಷಿಣ ಬೆಂಗಳೂರಿನ ಯಾವ ವಾರ್ಡ್‌ಗಳು ಸ್ವಚ್ಛತೆಗಾಗಿ ಹೆಚ್ಚು ದಿನ ಕಾಯುತ್ತಿವೆ?"),
    q("ನನ್ನ ವಾರ್ಡ್ ಹೇಗಿದೆ?"),
    q("ಸ್ವಚ್ಛಗೊಳಿಸುವ ಮೊದಲು ಮತ್ತು ನಂತರದ ಫೋಟೋಗಳನ್ನು ತೋರಿಸಿ"),
    q("ಸುಂಕೇನಹಳ್ಳಿಯ ಕಸದ ತಾಣಗಳ ಫೋಟೋಗಳನ್ನು ತೋರಿಸಿ"),
    q("ಪಣತ್ತೂರು ವಾರದಿಂದ ವಾರಕ್ಕೆ ಸುಧಾರಿಸುತ್ತಿದೆಯೇ?"),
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
