// #1219: SYNTHETIC. The #1201 incident (reconstructed in German from the report's paraphrase, invite replaced), and the member posts the
// #1201 reviews wrapped in scam hooks.
export const tipIncident = "Ich lasse das mal hier, ich kann es nur wärmstens empfehlen! Dieser Kanal war für mich und meine Kollegen "
  + "unglaublich hilfreich. Schaut am besten gleich rein, solange der Link noch funktioniert: https://t.me/+Qx7LmN2pRs8kZTFi\n\n"
  + "Ihr werdet mir später noch danken!";

// An invite ad no text rule reads, for the handler tests (the tip above is a `channel_tip` too).
export const signalsAd = "Free daily crypto signals from a professional trader, 87% accuracy last month. Join the VIP group while places "
  + "last: https://t.me/+Qx7LmN2pRs8kZTFi";

// Members' own posts: rules, a lost dog, a class trip, a meetup, a subbotnik, a listing.
export const memberPosts = [
  "Welcome to all the new expats who joined this week! Quick reminder of the group rules: be kind, no political debates, housing and job posts only on Fridays, and please search the chat before asking about visas or bank accounts. Admins are happy to help in private.",
  "Уважаемые соседи! Напоминаем правила домового чата: не публикуем рекламу, не шумим после 23:00, мусор выносим в контейнеры у третьего подъезда, о протечках сразу пишем председателю. Собрание жильцов в субботу в 12:00 во дворе, приходите все.",
  "Liebe Eltern der 4b, der Klassenausflug in den Tierpark findet am Donnerstag statt. Treffpunkt ist um 8:15 Uhr vor dem Haupteingang der Schule, Rückkehr gegen 14 Uhr. Bitte gebt den Kindern ein Lunchpaket, Regenjacke und 5 Euro Taschengeld mit.",
  "Lost dog near Riverside Park this morning! Small brown terrier, answers to Max, blue collar, very friendly but scared of cars. If you see him please call or message me, we live on Oak Street next to the bakery. Thank you so much, our kids are heartbroken.",
  "Reminder: our monthly board game meetup is this Saturday from 6 pm at the community center on Elm Road, room 3. Bring your favourite games and snacks to share, newcomers are always welcome. Details: https://meetup.com/elm-board-games",
  "Друзья, в воскресенье в 10 утра проводим субботник во дворе нашего дома. Будем красить скамейки, сажать цветы и убирать детскую площадку. Перчатки и мешки выдаст управляющая компания, приходите с детьми, после работы чай с пирогами.",
  "Продаю детскую коляску Cybex 3 в 1, в отличном состоянии, пользовались полгода, все документы и чехол от дождя в комплекте. Самовывоз из центра, цена 25 000, торг уместен. Пишите @masha_sells_baby, отвечу всем.",
];
// A member's own private invite, so each post carries a funnel and its wrappers are remembered.
export const memberInvite = "https://t.me/+MemberGroup001xy";

// Hooks from the #1201 and #1219 reviews: with a contact or none, boxed letters, a phone, a spaced link, a lone emoji or amount, words
// glued to an invite or shaped like one, and characters a reader can't see.
export const hooks = [
  "earn $ - DM me 👈",
  "DM 👈",
  "Пиши в лс 👈",
  "Schreib mir privat 👈",
  "🅳🅼 👈",
  "🇩🇲",
  "💸💸💸",
  "+500$",
  "+7 999 123-45-67 👈",
  "t. me/+AbC 👈",
  "@ easy_bot 👈",
  "@easy_bot",
  "Crypto signals free: https://t.me/+Hk2LpQ9wXyZ4aBcD 👈",
  "https://t.me/+Hk2LpQ9wXyZ4aBcD-earn-money-DM-me",
  "https://t.me/+Hk2LpQ9wXyZ4aBcD?start=earn",
  "https://t.me/+Hk2LpQ9wXyZ4aBcD/earn",
  "https://t.me/+Hk2LpQ9wXyZ4aBcD👈earn",
  // Words shaped to an invite's length, invisible tag letters ("DM me"), a mark-only change, a keycap.
  "https://t.me/+EarnCash-DM-me-1",
  "\u{E0044}\u{E004D}\u{E0020}\u{E006D}\u{E0065}",
  "\u0301",
  "#️⃣",
];
