/* =========================================================
   AAKHRI CHAI - LANGUAGE (Hindi / English)
   Every piece of text in the game is written twice, always in
   English letters (Hindi is written as Hinglish):
     H("Hindi wali line", "English line")
   and L(text) picks the one for the current language.
   Text is picked at the moment it's shown, so switching the
   language (even in the middle of a scene) changes everything
   on screen straight away.
   ========================================================= */
"use strict";

const H = (hi, en) => ({ hi, en });

const Lang = {
  cur: "hi",
  set(code) {
    this.cur = code;
    document.documentElement.lang = code;
    document.body.classList.toggle("hi", code === "hi");
    // fixed text in the page: <span data-hi="..." data-en="...">
    document.querySelectorAll("[data-en]").forEach((el) => { el.textContent = el.dataset[code]; });
    if (typeof Game !== "undefined" && Game.onLanguage) Game.onLanguage();
  },
};
function L(t) {
  if (t == null) return "";
  if (typeof t === "string") return t;
  return t[Lang.cur] || t.en;
}

// names shown on the captions
const NAMES = {
  raghu: H("Raghu", "Raghu"),
  kaki: H("Kamla Kaki", "Kamla Kaki"),
  outside: H("Bahar se", "From outside"),
};

// everything Raghu thinks or does in the house and the village
const TXT = {
  load1: H("Ghar ki chaabi dhoondh rahe hain…", "Looking for the house key…"),
  load2: H("Raghu gaon aa raha hai…", "Raghu is coming home…"),
  load3: H("Gaon ban raha hai…", "Building the village…"),
  load4: H("Taiyaar", "Ready"),
  error: H("Kuch gadbad ho gayi: ", "Something went wrong: "),

  intro: [
    H("Phir se... yahi gaon.", "Back here again... this village."),
    H("Naukri gayi. Babuji gaye.", "Lost the job. Lost Babuji."),
    H("Ab bas ye ghar bacha hai.", "This house is all that's left now."),
  ],
  sit: [
    H("Kitna sannata hai yahan.", "It's so quiet here."),
    H("Shehar mein kabhi itni khamoshi nahi hoti thi.", "The city was never this silent."),
  ],
  stand: H("Utho", "Stand up"),
  missYou: H("Aapki bohot yaad aati hai.", "I miss you so much."),

  door: H("Darwaza", "Door"),
  bed: H("Baitho", "Sit"),
  sleepBed: H("So jao", "Go to sleep"),
  trunk: H("Baksa", "Trunk"),
  trunkLines: [H("Babuji ka purana baksa. Taala laga hai.", "Babuji's old trunk. It's locked."), H("Chaabi... kahan hogi?", "Where would the key be?")],
  trunkShut: [H("Band hai.", "It's locked.")],
  lantern: H("Lalten", "Lantern"),
  lanternLines: [H("Babuji ki lalten. Abhi bhi mitti ke tel ki smell aati hai.", "Babuji's lantern. It still smells of kerosene.")],
  matka: H("Matka", "Clay pot"),
  matkaLines: [H("Paani thanda hai. Kisi ne bhar ke rakha hai... Kaki ne shayad.", "The water's cold. Someone filled it... Kaki, maybe.")],
  clock: H("Ghadi", "Clock"),
  clockLines: [H("Ghadi band hai. 7:15 pe ruki hui hai.", "The clock has stopped. Stuck at 7:15."), H("Pata nahi kab se.", "Who knows since when.")],
  babujiPhoto: H("Babuji ki photo", "Babuji's photo"),
  maaPhoto: H("Maa ki photo", "Maa's photo"),
  babujiLines: [
    H("Babuji...", "Babuji..."),
    H("Aakhri baar phone pe bhi theek se baat nahi ki maine.", "That last time on the phone, I didn't even talk to you properly."),
    H("Sorry, Babuji.", "I'm sorry, Babuji."),
  ],
  maaLines: [
    H("Maa.", "Maa."),
    H("Log kehte the aap chali gayi thi... mujhe chhod ke.", "People said you just left... left me behind."),
    H("Main chhe saal ka tha. Bas itna yaad hai ki aap chai bahut peeti thi.", "I was six. All I remember is how much you loved your chai."),
  ],
  bench: H("Bench", "Bench"),
  benchLines: [H("Ye bench... kitni purani hai.", "This bench... it's so old."), H("Bachpan mein yahan koi baithta tha... yaad nahi kaun.", "Someone used to sit here when I was small... I can't remember who.")],
  forest: [H("Kaala Van...", "Kaala Van... the black forest."), H("Bachpan se Babuji kehte the - us taraf kabhi mat jaana.", "Ever since I was small, Babuji said: never go that way.")],
  thela: H("Babuji ka thela", "Babuji's cart"),
  hay: H("Chaara uthao", "Pick up hay"),
};
