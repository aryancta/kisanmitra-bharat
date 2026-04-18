import type { Lang } from "./types";

export const LANGS: { code: Lang; native: string; english: string; short: string; locale: string }[] = [
  { code: "hi", native: "हिन्दी", english: "Hindi", short: "हिं", locale: "hi-IN" },
  { code: "mr", native: "मराठी", english: "Marathi", short: "मर", locale: "mr-IN" },
  { code: "ta", native: "தமிழ்", english: "Tamil", short: "தமி", locale: "ta-IN" },
  { code: "bn", native: "বাংলা", english: "Bengali", short: "বাং", locale: "bn-IN" },
  { code: "te", native: "తెలుగు", english: "Telugu", short: "తెలు", locale: "te-IN" },
  { code: "en", native: "English", english: "English", short: "EN", locale: "en-IN" },
];

export const STRINGS: Record<Lang, Record<string, string>> = {
  hi: {
    placeholder: "अपना सवाल पूछें...",
    typing: "उत्तर लिखा जा रहा है",
    you: "आप",
    send: "भेजें",
    record: "बोलें",
    stop: "रोकें",
  },
  mr: {
    placeholder: "तुमचा प्रश्न विचारा...",
    typing: "उत्तर तयार होत आहे",
    you: "तुम्ही",
    send: "पाठवा",
    record: "बोला",
    stop: "थांबा",
  },
  ta: {
    placeholder: "உங்கள் கேள்வியை கேளுங்கள்...",
    typing: "பதில் வருகிறது",
    you: "நீங்கள்",
    send: "அனுப்பு",
    record: "பேசு",
    stop: "நிறுத்து",
  },
  bn: {
    placeholder: "আপনার প্রশ্ন জিজ্ঞাসা করুন...",
    typing: "উত্তর তৈরি হচ্ছে",
    you: "আপনি",
    send: "পাঠান",
    record: "বলুন",
    stop: "থামুন",
  },
  te: {
    placeholder: "మీ ప్రశ్న అడగండి...",
    typing: "సమాధానం సిద్ధమవుతోంది",
    you: "మీరు",
    send: "పంపు",
    record: "మాట్లాడు",
    stop: "ఆపు",
  },
  en: {
    placeholder: "Ask your question...",
    typing: "Thinking",
    you: "You",
    send: "Send",
    record: "Speak",
    stop: "Stop",
  },
};
