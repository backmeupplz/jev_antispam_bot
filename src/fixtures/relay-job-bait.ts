// #1410: short job bait an account forwarded into a group from three other accounts (Dec 6–7, from Nikita's screenshot). The
// 10:01 copy of the side gig scored 0.3196 with its sender's profile and was kept. Everything after the incidents is SYNTHETIC.
export const relayCrewIncident = "Кто может помочь в ближайшее время? Всё необходимое уже есть, осталось найти людей. По 4500 каждому.";
export const relayGigIncidents = ["Подработка в удобное время. Обращайся", "Подработка в удобное время, обращайся"];

export const relayCrewAds = [
  relayCrewIncident,
  "Кто сможет помочь сегодня? Осталось найти людей. По 5000 каждому",
  "Нужны люди на пару часов, кто поможет? По 5 тыс каждому.",
  "Всё готово, ищем людей. По 4800 на человека!",
];
// Kept: a collection, a payout already made, a cost, a rate asked about, a named task and place, a closed request, a seeker.
export const relayCrewControls = [
  "Кто может помочь с подарком учительнице? По 4500 каждому.",
  "Кто может помочь — скидываемся. По 4500 каждому.",
  "Спасибо всем, кто помог! Выдали по 4500 каждому.",
  "Кто поможет с билетами? Билеты по 4500 каждому.",
  "Нужны люди на разгрузку. По 4500 каждому, нормально?",
  "Кто может помочь вынести диван в субботу? По 4500 каждому.",
  "Кто может помочь в ближайшее время? Осталось найти людей. По 1500 каждому.",
  "Кто может помочь в ближайшее время? Уже не актуально, всех нашли. По 4500 каждому.",
  "Ищу подработку, кто может помочь? По 4500 каждому за смену норм.",
];

export const relayGigAds = [
  ...relayGigIncidents,
  "Подработка в свободное время, пиши",
  "Подработка онлайн, обращайтесь!",
  "Подработка с телефона, без опыта. Пишите",
  "Нужна подработка в удобное время? Пиши",
  "Заработок из дома, пиши в лс",
];
// Kept: a seeker, a question to the chat, the author's own job, a doubt, a warning, a long message about one's work.
export const relayGigControls = [
  "Ищу подработку в удобное время, пишите",
  "Кто знает подработку в удобное время? Напишите",
  "Где найти подработку онлайн? Пишите",
  "Подработка в удобное время, обращайся — так пишут мошенники, не ведитесь",
  "Опять спам: «Подработка в удобное время, обращайся». Не пишите им",
  "У меня подработка онлайн, но платят копейки",
  "Вчера коллега рассказал, что у них подработка в удобное время для студентов есть, график свободный, кому интересно, спрошу подробности и напишу",
];

// Dec 22 (Nikita's screenshot, forwarded): earnings with no job named, and a call to a handle. The rest is SYNTHETIC.
export const fastCashIncident = "Быстрые деньги без вложений и привязки к графику. Пиши @Matvey_Work2";
export const fastCashAds = [
  fastCashIncident,
  "🔥 Лёгкие деньги без вложений, пиши в лс",
  "Есть быстрые деньги, свободный график. Пишите @anna_work",
  "Подработка из дома, пиши @anna_work",
];
// Kept: a seeker, a doubt, warnings, a question to the chat, a pasted ad.
export const fastCashControls = [
  "Нужны быстрые деньги без вложений, пишите",
  "Быстрые деньги без вложений? Не пишите таким",
  "Быстрые деньги без вложений — развод, не пишите",
  "Быстрые деньги без вложений не бывают, не пиши @anna_work",
  "Как получить быстрые деньги без вложений? Напишите",
  "Опять спам: быстрые деньги без вложений, пиши @anna_work",
];
