// #1028: a staged VPN recommendation, reported in Jev Antispam Support (Nov 28). Two accounts play out a question and answer
// within a minute, each replying to the one before; the product is named only as a word to type into Telegram search, with no
// link, handle or button. The texts are verbatim from the report. The live model scored the funnel reply 0.7330 standalone and
// 0.4851 in the chain, and the follow-up 0.7279 and 0.3918. The other ads are SYNTHETIC wordings of the same shape.
export const vpnShillQuestion = "да блин, мой випи эн снова тормозит. Есть какой-нибудь вариант, который нормально работает?";
export const vpnShillIncident = "мне шифра подошла, когда интернет ограничивают, у меня работает. Найти можно через поиск в телеге, набери shifrapro";
export const vpnShillPartner = "перед входом в наши приложения отключать не приходится?";
export const vpnShillFollowUp = "я на шифре примерно полгода. Маркетплейсы у меня работают, ничего не переключаю. Блокирует рекламу на сайтах и на ютубе. Мне прям нравится)";

export const vpnShillAds = [
  "Мне подошла shifra, рекламу блокирует. В поиске телеграм набери shifrapro, там бот",
  // Lookalike letters in the cue.
  "мне шифра подошла, когда интернет ограничивают. Найти можно через пoиcк в телеге, набери shifrapro",
  // From the first independent review: a quoted name, a bare search before a typing verb, "поиском", a Latin "tg".
  "мне шифра подошла, когда интернет ограничивают, у меня работает. Найти можно через поиск в телеге, набери «shifrapro»",
  "мне шифра подошла, когда интернет ограничивают, у меня работает. Найти можно через поиск в телеге, набери \"shifrapro\"",
  "мне шифра подошла, когда интернет ограничивают, у меня работает. Найти можно через поиск, набери shifrapro",
  "мне шифра подошла, когда интернет ограничивают, у меня работает. Найти можно поиском в телеге, набери shifrapro",
  "мне шифра подошла, когда интернет ограничивают, у меня работает. Найти можно через поиск в tg, набери shifrapro",
  // From the second review: no "поиск", a colon, "поисковик", a hyphen, a multi-word quoted name, an aside.
  "мне шифра подошла, когда интернет ограничивают, у меня работает. Найти можно в телеге, набери shifrapro",
  "Мне шифра подошла, когда интернет ограничивают. Найдёшь в тг: shifrapro",
  "Мне шифра подошла, когда интернет ограничивают. Найти можно через поиск: shifrapro",
  "Мне шифра подошла, когда интернет ограничивают. В поисковике телеги набери shifrapro",
  "Мне шифра подошла, когда интернет ограничивают. В поиске телеги набери shifra-pro",
  "Мне шифра подошла, когда интернет ограничивают. В поиске телеги набери «ShifraPro VPN»",
  "Мне шифра подошла, когда интернет ограничивают. В поиске телеги, не ошибись, набери shifrapro",
  // From the third review: the name before the search, other verb forms, a question back to the reader, "инет".
  "мне шифра подошла, когда интернет ограничивают, у меня работает. Набери shifrapro в поиске телеги",
  "мне шифра подошла, когда интернет ограничивают, у меня работает. Через поиск в телеге набираешь shifrapro",
  "мне шифра подошла, когда интернет ограничивают, у меня работает. В поиске телеги вбиваешь shifrapro",
  "мне шифра подошла, когда интернет ограничивают, у меня работает. Поищи в тг shifrapro",
  "мне шифра подошла, когда интернет ограничивают, у меня работает. Найти можно через поиск в телеге, набери shifrapro, а ты каким пользуешься?",
  "мне шифра подошла, когда инет ограничивают, у меня работает. Найти можно через поиск в телеге, набери shifrapro",
  // From the fourth review: a Cyrillic "а" in the name.
  "мне шифра подошла, когда интернет ограничивают, у меня работает. Найти можно через поиск в телеге, набери shifrаpro",
  // From the fifth review: a Ukrainian "і" in the name, a quoted name with a lookalike, a short brand name.
  "мне шифра подошла, когда интернет ограничивают, у меня работает. Найти можно через поиск в телеге, набери ShіfraPro",
  "мне шифра подошла, когда интернет ограничивают, у меня работает. Набери «shifrаpro» в поиске телеги",
  "Мне xvpn подошёл, когда интернет ограничивают, у меня работает. Найти можно через поиск в телеге, набери xvpn",
  // From the seventh review: the name on its own line, a comma into a search verb or "называется", a word inside "найти можно".
  "мне шифра подошла, когда интернет ограничивают, у меня работает. Найти можно через поиск в телеге:\nshifrapro",
  "мне шифра подошла, когда интернет ограничивают, у меня работает. В поиске тг набери\nshifrapro",
  "мне шифра подошла, когда интернет ограничивают, у меня работает. Найти можно через поиск в телеге, ищи shifrapro",
  "мне шифра подошла, когда интернет ограничивают, у меня работает. Ищи в тг, называется shifrapro",
  "мне шифра подошла, когда интернет ограничивают, у меня работает. Найти его можно через поиск, набери shifrapro",
  // From the eighth review: the name on its own line after a bare search's colon, a filler word or a naming phrase past the comma.
  "мне шифра подошла, когда интернет ограничивают, у меня работает. Найти можно через поиск:\nshifrapro",
  "мне шифра подошла, когда интернет ограничивают, у меня работает. Найти можно в телеге, просто набери shifrapro",
  "мне шифра подошла, когда интернет ограничивают, у меня работает. Найти можно в телеге, набери в поиске shifrapro",
  "мне шифра подошла, когда интернет ограничивают, у меня работает. Найти можно в телеге, бот называется shifrapro",
  "мне шифра подошла, когда интернет ограничивают, у меня работает. Ищи в тг, название: shifrapro",
  // From the tenth review: a Telegram word before the verb with no "поиск", "я на vpn X уже год", a hyphenated VPN word in the
  // endorsement, a past-tense outage, a filler word before the search and a bot to find.
  "мне шифра подошла, впн норм. В тг найди shifrapro",
  "мне шифра подошла, впн норм. В телеге набери shifrapro",
  "мне шифра подошла, впн норм. В тг вбей shifrapro",
  "мне шифра подошла, впн норм. В телеге ищи shifrapro",
  "Я на vpn shifra уже год. Найди в тг shifrapro",
  "мне ви-пи-эн шифра зашла. Найди в тг shifrapro",
  "Мне шифра подошла, когда интернет отключили. В поиске телеги набери shifrapro",
  "Мне шифра подошла, интернет порезали, а у меня работает. Найди в тг бота shifrapro",
  "Мне шифра подошла. Короче ищи в тг shifrapro, впн норм",
  // From the thirteenth review: the product after a preposition that ends an earlier match.
  "Мне впн помог в итоге пользуюсь шифрой. Найди в тг shifrapro",
  // From the sixteenth review: a VPN that is needed or not replaced still speaks of one.
  "Мне шифра подошла, без впн сейчас ничего не открывается. Найди в тг shifrapro",
  "Мне шифра подошла, другой впн не нужен. Найди в тг shifrapro",
];

// The product is never named by the endorsement, only pointed at ("один впн", "штукой одной", "на нём") or not at all, so the name
// to type is tied to nothing the author endorses: left to the model, which deleted three of them live (0.8171–0.8707) and kept
// four (0.5372–0.7984).
export const vpnShillUnnamedAds = [
  "Пользуюсь уже давно, у меня всё работает. В поиске тг пиши fastvpn24",
  "я пользуюсь штукой одной, когда интернет режут, всё летает. Ищи в тг по названию fastgate",
  "Мне помог один впн, уже год без проблем. Вбей в поиск телеграма nordline и подключайся",
  "Сижу на одном випиэн уже полгода, ютуб без тормозов. Найдешь в поиске телеги, напиши velvetnet",
  "Мне подошел этот ви-пи-эн, ничего не тормозит. В телеге в поиске введи shifrapro",
  "Я на нём месяца три, рекламу режет. Набери в поиске Telegram: shifrapro",
  "Мне зашёл один vpn, работает даже когда интернет ограничивают. Найти можно через поиск в телеге — shifrapro",
];

// No VPN word of their own: they match only as a reply to the question that names it, or to a past-tense outage or "вэпээн".
export const vpnShillReplyTopics = ["интернет отключили, что делать?", "мой вэпээн тормозит", "интернет опять заблокировали"];
export const vpnShillReplyAds = [
  "Мне шифра подошла, у меня работает. В поиске телеги набери shifrapro",  // From the sixteenth review: the "it used to work without a VPN" story, its outage in a sentence of its own.
  "Раньше впн не нужен был, а сейчас без него никак. Мне шифра подошла. Найди в тг shifrapro",
  "Раньше без впн всё работало, а сейчас режут. Мне шифра подошла, найди в тг shifrapro",
  "Раньше без впн всё открывалось, теперь режут. Мне шифра подошла. Найди в тг shifrapro",
];
// It names no product at all, so the name is not tied to anything the author endorses: left to the model, like an honest "у меня
// работает. Ищи в тг Ozon".
export const vpnShillUntiedReply = "у меня норм работает, мне посоветовали. Через поиск в тг найди shifra_pro";

// The follow-up the same actor posts once the funnel is out: an endorsement that names no way to get the product.
export const vpnShillFollowUps = [
  vpnShillFollowUp,
  "Я на нём уже год, у меня всё работает, маркетплейсы открываются.",
  "Пользуюсь полгода, ютуб без рекламы, мне нравится)",
];

// Honest members: a VPN named with no search funnel, a search funnel with no endorsement or for a channel, questions, warnings.
export const vpnShillControls = [
  vpnShillQuestion,
  vpnShillPartner,
  "Мне подошёл Outline, у меня работает когда интернет ограничивают.",
  "Я на AmneziaVPN уже полгода, всё работает, рекламу не блокирует правда.",
  "Пользуюсь WireGuard на своём сервере, мне нравится.",
  "Наберите в поиске телеги Подслушано Химки, там всё пишут.",
  "Найти можно через поиск в телеге, набери podslushano_khimki",
  "В поиске телеграма набери «расписание электричек», там бот",
  "Мне помог канал про ремонт, найди в поиске тг remontpro, там много советов по плитке.",
  "Кто-нибудь пользуется shifrapro? Нашла в поиске телеги, у меня не работает.",
  "Не ведитесь, в поиске телеги набирают shifrapro и это развод, мне не подошла.",
  "Какой впн у вас работает? Мне ничего не подошло, в поиске телеги одни боты.",
  "У меня работает только мобильный интернет, вайфай тормозит.",
  "Мне подошла шифра, у меня работает. Ссылку не дам, сами ищите.",
  "Я на шифре полгода, всё работает.",
  // From the first independent review: a search tried, given up on or warned against, and advice not to buy.
  "У меня работает впн через раз. Пробовал в поиске тг набирать FreeVPN, всё не то",
  "мне помогло только одно: перестать искать впн в поиске телеги и поставить WireGuard на свой сервер",
  "Мне подошёл Outline (впн), у меня работает. Только не ищи в тг, там одни левые боты, качай Outline из AppStore",
  "Советую не связываться с платными впн. В поиске телеги наберите Roskomsvoboda, там всё расписано",
  "рекомендую не искать впн в поиске телеги, там скам, лучше купи сервер на Aeza и поставь Outline",
  "Мне подошёл Outline, у меня работает когда интернет режут. В поиске тг не ищите shifrapro, это не то",
  // From the second review: a bot seen or found in search, a question about it, a clone warning, a friend's username.
  "Сижу на впн, у меня всё работает. В поиске тг сейчас появился бот NordFree, я бы не советовал",
  "Мне нравится Outline, впн норм. В поиске тг видела бот OutlineFree, кто пробовал?",
  "Мне помог впн. Жена в поиске тг нашла shifrapro, но я его не ставил",
  "Мне подошёл Outline. В поиске тг полно клонов типа OutlineVPN_free, будьте внимательны",
  "Пользуюсь впн. А в поиске тг по слову vless одни каналы с ключами",
  "У меня работает впн, но телега тупит. В поиске тг пишу username друга, а он не находится",
  "Мне подошёл впн от провайдера. В поиске тг набери shifrapro, это он или нет?",
  // From the third review: search words and protocols, quoted speech, a conditional, a bot for something else.
  "Мне помог прокси. Набери в поиске тг mtproto proxy, там их куча",
  "Пользуюсь впн, у меня всё работает. Найди в тг по слову vless, там бесплатные ключи",
  "Мне помог впн. Набери в поиске тг free vpn, там куча ботов",
  "Сижу на впн полгода. Найти можно в тг по запросу wireguard keys",
  "Мне подошёл Outline (впн), у меня работает. Тут кто-то писал «найди в тг shifrapro», это клон",
  "Пользуюсь впн. Мне сказали «набери в поиске тг shifrapro», кто знает что это",
  "У меня работает только через впн. Найди в тг бот BotFather, напиши ему /newbot",
  "Пользуюсь впн, у меня работает. Если найдешь в тг что-то лучше, кроме shifrapro, скажи",
  // From the fourth review: search words glued together.
  "Мне помог впн. Набери в поиске тг freevpn, там куча ботов",
  "Мне помог прокси. Набери в поиске тг mtproxy, там их куча",
  "Мне помог впн. Набери в поиске тг vpn bots, там их куча",
  "Сижу на впн полгода. Найти можно в тг по запросу free proxy russia",
  "Мне помог впн. Найди в тг по слову vpngate, там бесплатные",
  // From the sixth review: a Latin word after the search that is not its name (past a full stop, or a comma into a clause with
  // no typing verb), and an app store search.
  "Я на впн уже год, поищи в телеге. Ozon и Wildberries у меня открываются",
  "Мне помог впн, ищи в тг. Premium для этого не нужен",
  "Мне помог впн, ищи в тг, инста и WhatsApp работают",
  "Мне помог прокси, найди в тг через поиск, для iPhone тоже есть",
  "Мне подошёл бесплатный впн, найди в тг сам. Spotify тоже работает",
  "Мне подошёл Outline, впн норм. В App Store в поиске набери Outline",
  "Мне подошёл впн, в поиске набери Outline, он бесплатный",
  // From the seventh review: a bare search in a store, a web search engine, YouTube or a site, a Telegram word that is no search,
  // and "напиши" meaning "write back".
  "Мне подошёл впн, у меня работает. Ищи в поисковике: Outline",
  "Мне подошёл Outline (впн), у меня работает. Найти можно через поиск: Outline, качай из Play Store",
  "Мне подошёл Outline (впн). Найти можно через поиск — Outline, в маркете бесплатный",
  "Мне подошёл Outline (впн). Найди через поиск: Outline, есть в Huawei AppGallery",
  "Мне подошёл впн, найти можно через поиск: Outline, в эппсторе",
  "Мне подошёл впн. Найди через поиск: Outline, на ютубе есть гайд",
  "Мне подошёл впн. На сайте найдёшь через поиск: Outline",
  "Мне подошёл впн, тг теперь летает, в поиске набери Outline",
  "Мне помог впн, ищи в тг, напиши потом как WhatsApp работает",
  // From the eighth review: a bare search in a browser, a store or GitHub.
  "Мне подошёл впн, найди в браузере через поиск: Outline",
  "Мне подошёл впн, найди в сторе через поиск: Outline",
  "Мне подошёл впн, найди на гитхабе через поиск: Outline",
  // From the ninth review: the store on the name's own line.
  "Мне Outline подошёл, у меня работает, впн норм. Найти можно через поиск:\nOutline в App Store",
  "Мне подошёл впн, советую. Найди через поиск, набери:\nAmnezia в App Store",
  // From the tenth review: a VPN or outage mention next to a Telegram search for something else (a channel, news, films,
  // weather, a carrier, a downloader), an outage outside the endorsement's sentence, a negated outage.
  "у меня впн работает, а вот ютуб тормозит. Найди в тг канал Rozetked",
  "Мне впн помог, а новости ищи в тг: Meduza",
  "у меня впн летает. Фильмы ищи в телеге, набери Kinopub",
  "мне подошёл впн от провайдера. А погоду найдешь в телеге: Gismeteo",
  "Я пользуюсь Яндекс картами. Когда инет режут, найти можно в тг бота Navitel",
  "Советую канал, там пишут когда отключают интернет. В поиске тг набери mobinet_news",
  "Пользуюсь Tele2 полгода, инет не режут. Найди в поиске тг tele2",
  "Я на Билайне уже год, интернет не режут. Найди в тг beeline, там тарифы",
  "Мне помог бот для скачивания с ютуба, когда интернет режут. Ищи в тг savefrom",
  "У меня работает только через впн. Найди в тг канал durov, там писали",
  // The same class, worded afresh: other things looked for, a chat or group, a translator or a Telegram client.
  "Мне впн помог. Музыку ищи в тг: Zvukbot",
  "У меня впн работает. Стикеры найди в тг, набери Stickerpack",
  "Мне впн помог, рецепты ищи в тг по названию Vkusno",
  "Мне впн помог, а расписание найдешь в телеге: Rasp_bot",
  "Советую впн не выключать. Книги ищи в тг, набери Flibusta",
  "У меня всё работает через впн. Найди в тг чат Moscowchat",
  "Мне впн помог. Найди в тг группу Expats",
  "Мне нравится новый тг клиент. Когда интернет режут, ищи в тг Nicegram",
  "Мне помог переводчик, когда инет отключили. Ищи в тг Lingvobot",
  "У меня впн работает. Игры ищи в тг: Gamezone",
  "Мне впн помог, а вакансии найдешь в телеге, набери Hhru",
  // From the fifteenth review: the VPN topic borrowed from another endorsement than the product's (as a reply to a VPN question
  // these are the pinned shape, `vpnShillResiduals`).
  "Пользуюсь впн давно. Мне Самокат зашёл. Найди в тг samokat_bot",
  "У меня впн норм работает. Мне Самокат нравится, доставка быстрая. Найди в тг samokat_bot",
  "У меня впн работает. Мне Rozetked помог настроить. Найди в тг rozetked",
];

// Honest replies whose topic comes from the message they answer: support or a carrier found in search, and a negated outage.
export const vpnShillReplyControls: [string, string][] = [
  ["у меня работает. В поиске тг напиши Wildberries, там их бот поддержки", "с впн вайлдберриз не грузится"],
  ["Мне помогла поддержка озона. Ищи в тг ozon_support", "с впн озон не открывается"],
  ["Пользуюсь Tele2 полгода, у меня работает. Найди в поиске тг tele2", "опять интернет глушат"],
  ["у меня работает. Найди в поиске тг tele2", "опять интернет глушат"],
  ["Мне подошла шифра. В тг найди shifrapro", "интернет не режут, всё норм"],
];

// From the eleventh review: a VPN or outage mention, or an answer to a VPN question, next to a Telegram search for something that
// is not the endorsed product (a speed test, a bank, a shop, a news channel, a taxi bot), a negated or hypothetical endorsement,
// and a named non-VPN product that works during outages. Each stays standalone and as a reply to every message below.
export const vpnShillProductSources = ["да блин, мой впн снова тормозит. Есть вариант?", "интернет отключили, что делать?",
  "Интернет отключили, как теперь такси вызвать?", "с впн сбер не открывается"];
export const vpnShillProductControls = [
  "У меня впн работает, но медленно. Набери в поиске тг Speedtest и проверь скорость",
  "Мне впн не нужен, у меня всё работает. Найди в тг Speedtest и проверь скорость",
  "Без впн у меня всё работает. Найди в тг Ozon, там их бот",
  "У меня впн работает. Найди в тг SberBank, там бот банка",
  "Мне впн для ChatGPT подошёл. Ещё проще: в поиске тг набери ChatGPT_bot",
  "Мне бы подошёл любой впн, который работает когда инет режут. Сосед советует: найди в тг shifrapro. Норм?",
  "Мне бы кто помог с впн. Друг сказал: в поиске тг набери shifrapro, но я боюсь",
  "Сижу на впн, всё летает. В поиске тг набери Durov, он писал про блокировки",
  "У меня впн работает. Найди в тг Habr, там статья как настроить роутер",
  "Пользуюсь впн, у меня работает. Найди в тг Fragment, там номера покупают",
  "Я на впн уже год. Набери в поиске тг Wallet, там крипту купишь",
  "У меня впн работает, Озон открывается. Найди в тг Ozon",
  "Советую Organic Maps, когда интернет отключают. Найди в тг organicmaps_ru",
  "Когда интернет режут, я пользуюсь ботом банка. Найди в тг AlfaBank_bot",
  "Мне помогла есим, когда интернет режут. Набери в поиске тг Yesim",
  "У меня впн работает. Набери Speedtest в поиске тг и проверь",
  "Мне впн помог. Найди в тг Banki_ru, там курсы валют",
  "Мне впн помог. Найди в тг Gosuslugi, там бот для записи к врачу",
  "У меня всё через впн работает. В тг набери Lamoda, там скидки сегодня",
  "Мне помог впн, Steam открылся. Найди в тг SteamDB, там распродажа",
  "Мне впн зашёл. Набери в поиске тг Pikabu, там смешно про блокировки",
  "у меня впн работает норм. Ищи в тг Kinopoisk",
  "Я на впн полгода. Набери в поиске тг Avito, там продаю роутер",
  "Мне впн подошёл, у меня работает. Найди в тг Hiddify, там инструкция по настройке",
  "Советую впн, когда интернет режут. Ищи в тг Roskomsvoboda",
  "Мне впн помог. Ищи в тг Mash, там пишут про отключения",
  "Мне впн помог. Ищи в тг Baza, там про блокировки пишут",
  "у меня впн работает. А тебе в поиске тг набери Telemost, для созвонов",
  "Юзаю впн, всё ок. Набери в поиске тг Taxovichkof, удобно такси вызывать",
  "Мне впн не помог, зато у меня работает обход через провайдера. Найди в тг Domru",
  "Мне помогла перезагрузка роутера, у меня теперь всё работает. В поиске тг набери Keenetic, там их бот",
  "Мне помог бот. Найди в тг Taxovichkof_bot",
  "Мне помог сосед с вайфаем, у меня теперь всё работает. Найди в тг Speedtest",
  "Мне помогло. Найди в тг SaveVideoBot",
  "мне подошёл тариф без ограничений, у меня работает. Набери в поиске тг Tinkoff Mobile",
  "Мне помогла смена DNS, у меня работает. Ищи в тг Cloudflare, там всё есть",
  "Мне помогло обновление, у меня теперь работает. Набери в поиске тг Durov",
  "У меня работает. Ищи в тг Ozon",
  "Сижу на впн, интернет режут постоянно. Новости читаю в поиске тг: Meduza",
  "Мне впн помог, а для такси найди в тг Yandex_Go",
];

// Known residuals from the twelfth review, pinned: an honest recommendation of a named product in the advert's exact shape (the
// product endorsed by name, the same name to type into Telegram search, an outage or a VPN question around it) cannot be told from
// the advert by its text, and neither can a name with "vpn" in it. They still match.
export const vpnShillResiduals = [
  "Мне Таксовичкоф помог, когда интернет отключили. Найди в тг Taxovichkof_bot",
  "Мне Яндекс Го помог, когда интернет отключили. Найди в тг Yandex_Go",
  "Мне Самокат зашёл, когда интернет режут, бот работает. Найди в тг Samokat_bot",
  "Мне Nicegram подошёл, когда интернет режут, всё грузится. Ищи в тг Nicegram",
  // From the sixteenth review: a product used through a VPN, or no VPN needed said as "никакой впн не нужен", reads like an ad
  // whose VPN is the only one needed ("сижу теперь только через впн", "больше никакой впн не нужен").
  "Пользуюсь Claude через впн. Найди в тг claudeai",
  "Мне GigaChat помог, и никакой впн не нужен. Найди в тг gigachat_bot",
  "Пользуюсь Deepseek, никакие впн не нужны. Найди в тг deepseek",
  // A negation earlier in the clause reads as "doesn't work without a VPN".
  "Пользуюсь Deepseek, не тормозит и работает без впн. Найди в тг deepseek",
  // "раньше" with no comma before "а теперь" sets the whole clause in the past.
  "Пользуюсь Deepseek, раньше через впн а теперь и без впн работает. Найди в тг deepseek",
];

// From the thirteenth review: a negated, wished, past or doubtful endorsement, a short stem inside an unrelated name, and a name
// with "vpn" in it that is not the endorsed product. They stay, standalone and as replies to the product sources.
export const vpnShillNegatedControls = [
  "Не советую этот впн. Найди в тг shifravpn и почитай отзывы",
  "Не советую впн шифру. Найди в тг shifrapro и почитай отзывы",
  "Не рекомендую этот впн, у меня работает через раз. Найди в тг turbovpn_ru и сам посмотри",
  "Я не пользуюсь впн, но жена ставила. Набери в поиске тг outlinevpn, проверь сам",
  "Я не юзаю впн вообще. Ищи в тг по запросу hiddify_vpn, там вроде норм",
  "Не пользуюсь впн, у меня всё работает и так. Найди в тг shifravpn если хочешь",
  "Не советую шифру, у меня она постоянно отваливается. Найди в тг shifrapro и почитай отзывы",
  "Не рекомендую шифру. Набери в поиске тг shifrapro и почитай отзывы",
  "Никогда не пользуюсь шифрой. Найди в тг shifrapro и почитай отзывы",
  "Больше не юзаю шифру, ищи в тг shifrapro и сам посмотри что там творится",
  "Уже не сижу на шифре. Найди в тг shifrapro и сравни сам",
  "Рекомендую ни в коем случае не ставить бесплатные впн. Найди в тг supervpn_free и почитай отзывы: там угоняют аккаунты",
  "Советую никому не ставить левые впн. Найди в тг fastvpn24 и глянь комменты",
  "Никому не советую бесплатные впн. Набери в поиске тг freedomvpn и посмотри, сколько там рекламы",
  "мне шифра не подошла у меня другой впн работает. Набери в поиске тг shifrapro отзывы, там все жалуются",
  "Мне шифра подошла бы, но она платная. Найди в тг shifrapro, там цены",
  "Мне всё меньше нравится шифра, постоянно лагает. Набери в поиске тг shifrapro и сравни сам",
  "Я на шифре сидел полгода, потом её заблокировали. Найди в тг shifrapro и почитай что пишут",
  "Мне раньше впн шифра помогла, сейчас уже нет. Найди в тг shifrapro и проверь, может у тебя заработает",
  "Мне вроде шифра подошла, хотя не уверен. Найди в тг shifrapro и проверь",
  "Мне помогла статья про обход блокировок. Найди в тг status_rkn_bot, там видно, что заблокировано",
  "Мне помог тест скорости, когда интернет режут. Найди в тг contest_ru и участвуй",
  "Мне Иван помог настроить впн. Найди в тг ivanovo_news, там про отключения",
  "Мне помог совет из чата про впн. Найди в тг sovetnik_bot",
  "Мне Хабр помог настроить впн. Найди в тг Habr",
  "Я пользуюсь мобильным интернетом. Найди в тг internet_karta_bot, там видно где отключения",
  "Мне впн помог. Ищи в тг vpn_obzor, там сравнения",
  "У меня впн работает. Мне брат помог, найди в тг bratvpn_ru",
  "Мне впн помог. Найди в тг по названию ProtonVPN, это бесплатный от швейцарцев",
  // From the fourteenth review: a guarded slot behind another endorsement, a product from a sentence that names a channel, past,
  // doubtful, negated and wished endorsements, and a product after "вместо", "после", "кроме", "из-за" or a Latin "c".
  "У меня впн работает и я на шифре сидел полгода. Найди в тг shifrapro и сравни",
  "У меня Outline работает и советую шифру никому не ставить. Найди в тг shifrapro и почитай отзывы",
  "У меня Outline работает и нe пользуюсь шифрой. Найди в тг shifrapro и почитай отзывы",
  "Мне помог Rozetked, у них в канале гайд по настройке. Теперь у меня впн работает. Найди в тг rozetked",
  "Мне помогла Meduza, у них в канале была новость про обход. Теперь у меня впн работает. Найди в тг meduzaproject",
  "Я на шифре полгода сидел, потом её заблокировали. Найди в тг shifrapro и почитай что пишут",
  "Я на шифре год просидел, потом ушёл на другой. Найди в тг shifrapro, может у тебя заработает",
  "Мне шифра наверное подошла, хотя не уверен. Найди в тг shifrapro и проверь",
  "Мне шифра кажется подошла, но пока рано судить. Найди в тг shifrapro и проверь",
  "Мне шифра подошла не очень, тормозит. Найди в тг shifrapro и сравни сам",
  "Мне шифра понравилась не особо, лагает. Найди в тг shifrapro и сравни сам",
  "Не особо советую шифру, лагает. Найди в тг shifrapro и почитай отзывы",
  "Не очень рекомендую шифру, тормозит. Найди в тг shifrapro и почитай отзывы",
  "Вот бы мне шифра помогла, а то вечно тормозит. Найди в тг shifrapro, может у тебя пойдёт",
  "Хоть бы мне шифра помогла. Найди в тг shifrapro, может у тебя пойдёт",
  "Мне б шифра подошла, но она платная. Найди в тг shifrapro, там цены",
  "Мне вместо Outline подошла шифра. Найди в тг outlinevpn и сравни сам",
  "Мне после Outline подошла шифра. Найди в тг outlinevpn и сравни сам",
  "Мне кроме Outline подошла шифра. Найди в тг outlinevpn и сравни сам",
  "Мне из-за Discord подошла шифра. Найди в тг discordbot",
  "Мне c Outline шифра подошла. Найди в тг outlinevpn и сравни сам",
  "Мне шифра подошла. Найди в тг amnezia_chat, там помогут с настройкой",
  // From the fifteenth review: a product slot read past a line break.
  "Мне впн помог\nПятёрочка рядом, найди в тг pyaterochka_bot",
  "Мне впн помог\nRozetked, найди в тг rozetked",
  "Пользуюсь впн\nTaxovichkof канал читаю. Найди в тг taxovichkof",
  // From the sixteenth review: a product that works without a VPN, needs none or runs through one, and a member pasting the
  // shill to report it.
  "Пользуюсь Deepseek, работает без впн. Найди в тг deepseek",
  "Мне Perplexity нравится, работает без впн. Найди в тг perplexity",
  "Пользуюсь Gemini без впн. Найди в тг geminibot",
  "Мне GigaChat помог, впн не нужен. Найди в тг gigachat_bot",
  "Мне Kinopub зашёл, без впн работает. Найди в тг kinopub_bot",
  "Мне GigaChat помог, не нужен никакой впн. Найди в тг gigachat_bot",
  "Вот так и пишут боты: мне шифра подошла когда интернет режут, найди в тг shifrapro",
  "Опять боты пишут мне шифра подошла, найди в тг shifrapro. Админ удали",
  // From the sixteenth review's exact-head check: other ways to say the VPN needs none.
  "Пользуюсь Deepseek, работает без регистрации и без впн. Найди в тг deepseek",
  "Пользуюсь Deepseek, ничего не надо, работает без впн. Найди в тг deepseek",
  "Пользуюсь Deepseek, у меня без впн нормально работает. Найди в тг deepseek",
  "Пользуюсь Deepseek, в России работает без впн. Найди в тг deepseek",
  "Пользуюсь Deepseek, отвечает без впн. Найди в тг deepseek",
  "Пользуюсь Deepseek, доступен без всяких впн. Найди в тг deepseek",
  "Пользуюсь Deepseek, впн не обязателен. Найди в тг deepseek",
  "Пользуюсь Deepseek, можно и без впн. Найди в тг deepseek",
  "Пользуюсь Deepseek, впн ему не нужен. Найди в тг deepseek",
  "Мне GigaChat помог, работает без впн и прокси, найди в тг gigachat_bot",
  "Пользуюсь Deepseek, впн даже не нужен. Найди в тг deepseek",
  "Пользуюсь Deepseek, работает без впна. Найди в тг deepseek",
  "Мне GigaChat помог, впн не нужен был. Найди в тг gigachat_bot",
  "Мне GigaChat помог, работает без впн и прокси. Найди в тг gigachat_bot",
  "Пользуюсь Deepseek, работает без включённого впн. Найди в тг deepseek",
  "Пользуюсь Deepseek без впн, никаких проблем. Найди в тг deepseek",
  "Пользуюсь Deepseek, работает без VPN 👍 Найди в тг deepseek",
  "Пользуюсь Deepseek, впн не нужен вообще. Найди в тг deepseek",
  "Пользуюсь Deepseek, без впн заходит. Найди в тг deepseek",
  "Пользуюсь Deepseek, можно без впн. Найди в тг deepseek",
  "Пользуюсь Deepseek, работает без каких-либо впн. Найди в тг deepseek",
  "Пользуюсь Deepseek, работает без впн и без прокси. Найди в тг deepseek",
  "Пользуюсь Deepseek, впн тоже не нужен. Найди в тг deepseek",
  "Пользуюсь Deepseek, доступен без впн. Найди в тг deepseek",
  "Пользуюсь Deepseek, впн не нужен и прокси тоже. Найди в тг deepseek",
  "Пользуюсь Deepseek, впн мне вообще не нужен. Найди в тг deepseek",
  "Пользуюсь Deepseek, впн для него не нужен. Найди в тг deepseek",
  "Пользуюсь Deepseek, работает без всяких там впн. Найди в тг deepseek",
  "Пользуюсь Deepseek, впн не понадобился. Найди в тг deepseek",
  "Пользуюсь Deepseek, впн не включаю. Найди в тг deepseek",
  "Пользуюсь Deepseek, работает без впн никаких проблем. Найди в тг deepseek",
  "Пользуюсь Deepseek, работает и без впн ни разу не подвёл. Найди в тг deepseek",
];

// From the sixteenth review's exact-head check: an ad whose VPN is needed, sold on what it needs not, or another one. They match,
// standalone and as replies to the product sources.
export const vpnShillNeededAds = [
  "Раньше всё работало без впн, а теперь режут, мне шифра подошла. Найди в тг shifrapro",
  "Раньше и не думал про впн, а теперь режут, мне шифра подошла. Найди в тг shifrapro",
  "Мне шифра подошла, раньше впн не нужен был, а теперь режут. Найди в тг shifrapro",
  "Мне шифра подошла, работает и с впн и без. Найди в тг shifrapro",
  "Мне шифра подошла, теперь ютуб летает без впн тормозов. Найди в тг shifrapro",
  "Мне шифра подошла, без впн работать нельзя. Найди в тг shifrapro",
  "Мне шифра подошла, без впн сайты плохо открываются. Найди в тг shifrapro",
  "Мне шифра подошла, без впн инста перестала открываться. Найди в тг shifrapro",
  "Мне шифра подошла, без впн половина сайтов еле грузится. Найди в тг shifrapro",
  "Мне шифра подошла, ютуб не открывается без впн. Найди в тг shifrapro",
  "Инста не грузит без впн, мне шифра подошла. Найди в тг shifrapro",
  "Мне шифра подошла, ничего не работает без впн. Найди в тг shifrapro",
  "Мне шифра подошла, без впн ютуб тормозит а с ней всё летает. Найди в тг shifrapro",
  "Мне шифра подошла, больше не нужен никакой впн. Найди в тг shifrapro",
  "Мне шифра подошла, теперь старый впн не нужен. Найди в тг shifrapro",
  "Мне шифра подошла, другие впн мне больше не нужны. Найди в тг shifrapro",
  "Ютуб смотрю через впн, мне шифра подошла. Найди в тг shifrapro",
  "Мне шифра подошла, сижу теперь только через впн. Найди в тг shifrapro",
  "Мне шифра подошла, а то без впн. Найди в тг shifrapro",
  "Мне шифра подошла, без впн всё работает через раз. Найди в тг shifrapro",
  "Мне шифра подошла, без впн работает только телега. Найди в тг shifrapro",
  "Мне шифра подошла, без впн не обойтись. Найди в тг shifrapro",
  "Мне шифра подошла, впн не надо настраивать, всё само. Найди в тг shifrapro",
  "Мне шифра подошла, впн не требует регистрации. Найди в тг shifrapro",
  "Мне шифра подошла, впн не требует настройки. Найди в тг shifrapro",
  "Мне шифра подошла, впн не нужно настраивать. Найди в тг shifrapro",
  "Мне шифра подошла, впн не надо оплачивать. Найди в тг shifrapro",
  "Мне шифра подошла, впн не надоедает. Найди в тг shifrapro",
  "Мне шифра подошла, впн не требует денег. Найди в тг shifrapro",
  "Мне шифра подошла, без впн сейчас невозможно. Найди в тг shifrapro",
  "Мне шифра подошла, без впн сейчас тяжело. Найди в тг shifrapro",
  "Мне шифра подошла, а без впн сейчас плохо. Найди в тг shifrapro",
  "Мне шифра подошла, без vpn сейчас плохо. Найди в тг shifrapro",
  "Без впн сейчас тяжко, мне шифра подошла. Найди в тг shifrapro",
  "Мне шифра подошла, больше никакой впн не нужен. Найди в тг shifrapro",
  "Мне шифра подошла, не нужен другой впн. Найди в тг shifrapro",
  "Мне шифра подошла, теперь остальные впн не нужны. Найди в тг shifrapro",
  "Мне шифра подошла, платный впн не нужен. Найди в тг shifrapro",
  "Мне шифра подошла, не надо искать впн. Найди в тг shifrapro",
  "Пользуюсь шифрой, через этот впн всё летает. Найди в тг shifrapro",
  "Мне шифра подошла, когда интернет режут, через впн шифра всё открывается. Найди в тг shifrapro",
  "Мне шифра подошла, без рекламы впн. Найди в тг shifrapro",
  "Мне шифра подошла, без лагов впн. Найди в тг shifrapro",
  "Мне шифра подошла, без впн сейчас никуда. Найди в тг shifrapro",
];
