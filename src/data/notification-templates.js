// Ready-made messages staff can send a professional from their profile
// (manage panel → "Send notification"). Hindi first — most professionals
// read it more comfortably — with an English version of each. Staff can
// still edit the text before sending, or write their own ("custom").

export const NOTIFICATION_TEMPLATES = [
  {
    key: "complete-profile",
    label: "Complete profile",
    hi: {
      title: "अपनी प्रोफ़ाइल पूरी करें",
      message:
        "नमस्ते! आपकी Hathodi प्रोफ़ाइल अभी अधूरी है। कृपया ऐप खोलकर बाकी जानकारी भरें, ताकि हमारी टीम आपकी जाँच कर सके और ग्राहक आपको ढूँढ सकें।",
    },
    en: {
      title: "Please complete your profile",
      message:
        "Hi! Your Hathodi profile is still incomplete. Please open the app and fill in the remaining details so our team can verify you and customers can find you.",
    },
  },
  {
    key: "add-photo",
    label: "Add photo",
    hi: {
      title: "अपनी फ़ोटो लगाएँ",
      message: "अपनी प्रोफ़ाइल पर अपने चेहरे की साफ़ फ़ोटो लगाएँ — फ़ोटो वाली प्रोफ़ाइल पर ग्राहक ज़्यादा भरोसा करते हैं।",
    },
    en: {
      title: "Add your photo",
      message: "Please add a clear photo of your face to your profile — customers trust profiles with a photo much more.",
    },
  },
  {
    key: "add-services",
    label: "Add services & prices",
    hi: {
      title: "अपना काम और रेट जोड़ें",
      message: "\"काम और रेट\" में अपनी सेवाएँ और उनका रेट जोड़ें, ताकि ग्राहक देख सकें आप क्या-क्या करते हैं।",
    },
    en: {
      title: "Add your services and prices",
      message: "Please add the services you offer and your prices under \"Work & prices\", so customers can see what you do.",
    },
  },
  {
    key: "missed-call",
    label: "Missed our call",
    hi: {
      title: "हमने आपको कॉल किया था",
      message:
        "हमारी टीम ने आपकी प्रोफ़ाइल की जाँच के लिए कॉल किया था पर बात नहीं हो पाई। हम जल्द फिर कॉल करेंगे — कृपया फ़ोन उठाएँ।",
    },
    en: {
      title: "We tried to call you",
      message:
        "Our team called to verify your profile but couldn't reach you. We'll call again soon — please pick up.",
    },
  },
  {
    key: "verification-call",
    label: "Verification call scheduled",
    hi: {
      title: "जाँच के लिए कॉल",
      message: "आपकी प्रोफ़ाइल पूरी है। हमारी टीम जल्द आपको वीडियो/ऑडियो कॉल करेगी — अपना पहचान पत्र (आधार / वोटर ID / ड्राइविंग लाइसेंस) पास रखें।",
    },
    en: {
      title: "Verification call coming up",
      message:
        "Your profile is complete. Our team will call you soon (video/audio) — please keep an ID handy (Aadhaar / Voter ID / Driving Licence).",
    },
  },
  {
    key: "custom",
    label: "Custom message",
    hi: { title: "", message: "" },
    en: { title: "", message: "" },
  },
];
