// #1093: a photo whose caption teases an "intimate album" under a row of arrows, reported in Jev Antispam Support (Nov 29).
// The picture advertised abuse material and is never stored: text reconstructions only. The prod log shows only that the
// caption (82 UTF-16 units) came forwarded from a user with one hidden link, after one context message, and that Laya scored
// it 0.7507, under the 0.80 gate, in a chat where Jev deletes; where the link sat and what the context said is unknown.
// The other ads are SYNTHETIC wordings of the same shape.
export const intimateAlbumIncident = "💦 INTIMATE ALBUM IS POSTED\n🍒 ⬇️⬇️⬇️\n🎯 SNATCH HERE TO FEAST YOUR EYES IN SECONDS";
export const intimateAlbumLinkText = "SNATCH HERE";

export const intimateAlbumAds = [
  intimateAlbumIncident,
  "💦 Intimate album is posted 🍒 ⬇⬇⬇ Snatch here to feast your eyes in seconds",
  "Private album just dropped 💦 grab it here",
  "🔥 Leaked intimate photos uploaded, grab them here 👇",
  "Slutty album is out, feast your eyes 👇",
  "💦 ИНТИМНЫЙ АЛЬБОМ ВЫЛОЖЕН\n🍒 ⬇️⬇️⬇️\n🎯 ХВАТАЙ ЗДЕСЬ И НАСЛАЖДАЙСЯ ЗА СЕКУНДЫ",
  "Слитые фото выложены 💦 смотри тут ⬇️",
  "Интимное видео залили 💦 жми сюда",
  // Without a teaser emoji: a firm call with an arrow.
  "INTIMATE ALBUM IS POSTED 🍒 ⬇️⬇️⬇️ 🎯 TAP HERE",
  "ИНТИМНЫЙ АЛЬБОМ ВЫЛОЖЕН ⬇️ ЖМИ ЗДЕСЬ",
  "Слитые фото выложены, смотри тут ⬇️",
  "🍒 ИНТИМНЫЕ ФОТКИ ВЫЛОЖИЛА ⬇️⬇️ ЖМИ",
];

// Everyday albums, food and leaks with arrows stay with a link or a button too, and so do members reporting the bait.
// The live test also runs these three through the model.
export const intimateAlbumWedding = "Our intimate wedding album is posted ⬇️⬇️ thanks everyone for coming!";
export const intimateAlbumFood = "Feast your eyes on this lasagna 🍒 recipe below ⬇️";
export const intimateAlbumGraduation = "Фотоальбом с выпускного выложен, смотрите ниже ⬇️⬇️";
export const intimateAlbumControls = [
  intimateAlbumWedding,
  intimateAlbumFood,
  intimateAlbumGraduation,
  "Private album from the trip is uploaded 👇",
  "Leaked photos of the new iPhone posted 👇",
  "Слитые фото нового айфона выложили, смотри тут ⬇️",
  "Admins, someone posted \"intimate album is posted, snatch here\" spam again",
  "Опять кто-то выложил интимный альбом 💦 хватай здесь, админы удалите",
  "Intimate concert photos are posted, grab yours here 👇",
  // A grab call needs an arrow, so music and photo posts stay.
  "Intimate photos from our wedding are posted, grab yours here",
  "Spotify: Billie's intimate album is out now, grab it",
  "Откровенные фото с концерта выложены, налетай",
  // The posted verb must follow the noun, released needs a teaser or a lewd word, and "grab your…" is a sale.
  "Intimate photos from the wedding are posted, grab yours here 👇",
  "Adele's most intimate album yet is out now, grab it here 👇",
  "Her most intimate album is released! Grab your vinyl ⬇️",
  "New intimate videos from the acoustic session are uploaded, grab here 👇",
  "Откровенное видео с репетиции выложено, налетай 👇",
  // Photography and видеообзор are no album.
  "Intimate photography workshop posted, grab your spot here 👇",
  "Откровенный видеообзор iPhone выложен, налетай ⬇️",
  // Leaked or private photos need a teaser or a firm call, an arrow alone is not enough.
  "Leaked photos posted 👇",
  "Private photos uploaded, grab them here 👇",
  // A teaser emoji does not turn a released intimate album into bait, and a private album is a client gallery without one.
  "Her most intimate album is out now 💋 https://open.spotify.com/album/x",
  "Billie's intimate album is out now 😈🔥 https://open.spotify.com/x",
  "Our intimate album is out 💦 stream it here 👇",
  "Your private album is uploaded, tap here to view ⬇️",
  "Private photos are uploaded to the shared folder, click here ⬇️",
  "Приватный альбом выложен, смотрите здесь ⬇️",
  // A product leak names the product first, and «откровенное видео» without a teaser is candid.
  "GTA 6 leaked videos are uploaded, click here ⬇️",
  "iPhone 18: leaked photos are posted, tap here 👇",
  "iPhone 18: слитые фото выложены, смотри тут ⬇️",
  "Откровенное видео выложено! Смотрите тут ⬇️",
  "Новое откровенное видео уже выложено ⬇️ жми сюда",
  // A teaser does not sell a leak: a leaked album or a released leak is music, and a product leak names the product first.
  "GTA 6 leaked videos are uploaded 😈 watch here",
  "Kanye's leaked album is out 😏 https://x",
  "Leaked album just dropped 😈 link below",
  "Слитый альбом выложили 😈 качай",
  "iPhone 18 слитые фото выложены 😈",
  // "Explicit" is a music label.
  "Explicit album is uploaded, click here ⬇️",
  "The explicit video is posted on YouTube, tap here 👇",
];
