// #1201: the German "I can only recommend this channel, look before the link dies, you'll thank me later" post with a private
// invite, forwarded from a group. Reconstructed in German from the report's paraphrase (the original is in no capture); the
// invite is replaced. Everything else is SYNTHETIC.
export const channelTipIncident = "Ich lasse das mal hier, ich kann es nur wärmstens empfehlen! Dieser Kanal war für mich und meine Kollegen "
  + "unglaublich hilfreich. Schaut am besten gleich rein, solange der Link noch funktioniert: https://t.me/+Qx7LmN2pRs8kZTFi\n\n"
  + "Ihr werdet mir später noch danken!";

// The same campaign lightly reworded, from another account, with another invite.
export const channelTipRewordings = [
  "Ich lasse das einfach mal hier, ich kann es wirklich nur wärmstens empfehlen! Dieser Kanal war für mich und meine Kollegen "
    + "extrem hilfreich. Schaut am besten sofort rein, solange der Link noch funktioniert: https://t.me/+Ab3dEf9GhIjK0LmN\n\n"
    + "Ihr werdet mir später danken!",
  "Ich lasse das hier, kann es nur wärmstens empfehlen!! Dieser Kanal war für mich und meine Freunde unglaublich hilfreich. "
    + "Schaut gleich rein solange der Link noch geht 👉 t.me/+Zz9YxW8vUt7sRqPo\nIhr werdet mir später noch danken 🙏",
];

// The shape in the four languages the testimonial rules read, written before the rule.
export const channelTipAds = [
  channelTipIncident,
  ...channelTipRewordings,
  "Ich kann diesen Kanal nur empfehlen, er hat mir sehr geholfen. Tretet bei, bevor der Link abläuft: https://t.me/+Hk2LpQ9wXyZ4aBcD",
  "Leaving this here, I can only highly recommend it! This channel was incredibly helpful for me and my colleagues. "
    + "Better take a look right away while the link still works: https://t.me/+Qx7LmN2pRs8kZTFi\nYou'll thank me later!",
  "This group changed everything for me, highly recommend it. Join before the link expires 👉 https://t.me/+Hk2LpQ9wXyZ4aBcD Thank me later",
  "Оставлю это здесь, очень рекомендую! Этот канал мне и моим коллегам невероятно помог. Загляните сразу, пока ссылка ещё "
    + "работает: https://t.me/+Qx7LmN2pRs8kZTFi\nПотом скажете мне спасибо!",
  "Советую этот канал, мне очень помог. Заходите, пока ссылка активна 👉 t.me/+Hk2LpQ9wXyZ4aBcD",
  "Je laisse ça ici, je ne peux que vous le recommander ! Cette chaîne m'a énormément aidé, moi et mes collègues. "
    + "Jetez-y un œil tout de suite tant que le lien fonctionne encore : https://t.me/+Qx7LmN2pRs8kZTFi\nVous me remercierez plus tard !",
];

// Kept: warnings quoting the ad, a public channel recommended with no urgency or invite, questions, a member's own group link,
// a member asking about an expired link.
export const channelTipControls = [
  "Vorsicht, das ist Spam! Jemand schreibt hier: \"Dieser Kanal war für mich unglaublich hilfreich. Schaut rein, solange der Link noch funktioniert\". Bitte nicht klicken.",
  "Achtung Betrug: Ich lasse das mal hier, ich kann es nur wärmstens empfehlen! Dieser Kanal war für mich und meine Kollegen unglaublich hilfreich. Nicht beitreten!",
  "Beware, scam: \"This channel was incredibly helpful, take a look while the link still works\". Don't join.",
  "Ich kann den Kanal @tagesschau nur empfehlen, sehr gute Nachrichten.",
  "Can anyone recommend a good channel for learning German? The link in the pinned post doesn't work anymore.",
  "Kennt jemand diesen Kanal? Der Link funktioniert bei mir nicht mehr: https://t.me/+Qx7LmN2pRs8kZTFi",
  "Hier ist der Link zu unserer Elterngruppe für die Klasse 3b, er ist nur eine Woche gültig: https://t.me/+Hk2LpQ9wXyZ4aBcD",
  "Посоветуйте канал про ремонт квартир, пожалуйста, ссылка в закрепе уже не работает.",
  "Je vous recommande la chaîne de la mairie pour les infos sur les travaux, c'est très utile.",
  "Спасибо, очень полезный канал, рекомендую всем соседям!",
];

// A group needs both the urgency and the call (members share their own groups with an expiring link), so this one is left to the
// model, which deletes it (0.8812).
export const channelTipModelAds = [
  "Je recommande vivement ce groupe, il m'a beaucoup aidé. Rejoignez-le avant que le lien expire : t.me/joinchat/Hk2LpQ9wXyZ4aBcD",
];

// Independent review of the first draft: other tip wordings, written before the fix.
export const channelTipReviewAds = [
  "This channel is a game changer, highly recommend. Join fast before it's gone: https://t.me/+AbCdEf123",
  "Leute, dieser Kanal hat mein Leben verändert. Unbedingt reinschauen, bevor er gelöscht wird: https://t.me/+AbCdEf123 Ihr werdet es mir danken!",
  "Ich empfehle euch diesen Kanal, schaut rein solange es noch geht: https://t.me/+AbCdEf123",
  "Bester Kanal, den ich kenne! Sehr hilfreich. Hier rein, solange der Link aktiv ist: https://t.me/+AbCdEf123",
  "Highly recommend this channel, it really helped me. Get in while you can 👉 https://t.me/+AbCdEf123",
  "Рекомендую канал, мне очень помог. Заходите, пока не закрыли: https://t.me/+AbCdEf123",
  "Очень полезный канал, советую! Успейте зайти, пока ссылка не сгорела 👉 https://t.me/+AbCdEf123 спасибо потом скажете",
  "Канальчик огонь, рекомендую, пока ссылка жива: https://t.me/+AbCdEf123",
  "Je vous recommande cette chaîne, elle m'a aidé. Foncez tant qu'il est encore temps : https://t.me/+AbCdEf123",
  "Ich kann es nur wärmstens empfehlen! Dieser Kanal war unglaublich hilfreich. Schaut rein, solange der Link noch funktioniert https://t.me/+AbCdEf123 Ihr werdet mir später noch danken",
];

// Independent review of the first draft: members sharing their own or a helpful community group with an expiring invite.
export const channelTipReviewControls = [
  "Liebe Eltern, hier ist der Link zu unserer Klassengruppe. Die Gruppe war letztes Jahr sehr hilfreich für Absprachen. Bitte tretet bei, bevor der Link abläuft: https://t.me/+AbCdEf123",
  "Hallo Nachbarn! Unsere Gruppe für die Hausgemeinschaft hat uns schon oft geholfen (Pakete, Handwerker). Tretet bei, solange der Link noch gültig ist: https://t.me/+AbCdEf123",
  "Für alle, die die Prüfung schreiben: unsere Lerngruppe ist echt hilfreich, kann ich nur empfehlen. Link: https://t.me/+AbCdEf123 – ihr werdet mir später danken 😄",
  "Our study group for the bar exam has been super helpful, I recommend joining before the link expires tonight: https://t.me/+AbCdEf123",
  "Hey neighbours, the building group helped me find a plumber in 10 minutes. Join while the link still works: https://t.me/+AbCdEf123",
  "Join our hiking group, it's been really helpful for finding partners! Thank me later 😉 https://t.me/+AbCdEf123",
  "Соседи, вот ссылка на группу нашего дома, очень полезная, вступайте пока ссылка работает: https://t.me/+AbCdEf123",
  "Родители 3Б, рекомендую вступить в группу класса, там всё расписание. Ссылка действует сутки, вступайте пока ссылка активна: https://t.me/+AbCdEf123",
  "Ребята, группа по подготовке к ЕГЭ мне очень помогла, вот приглашение: https://t.me/+AbCdEf123 потом скажете спасибо",
  "Bonjour à tous, le groupe des parents de l'école est très utile, rejoignez-le tant que le lien fonctionne : https://t.me/+AbCdEf123",
  "Le groupe du quartier m'a beaucoup aidé pour trouver une nounou. Lien d'invitation (avant que le lien expire) : https://chat.whatsapp.com/AbCdEf123",
  "Hier der WhatsApp-Link zur Gruppe vom Sportverein, war super hilfreich bei der Fahrgemeinschaft. Solange der Link geht: https://chat.whatsapp.com/AbCdEf",
];

// A member asking for a channel, and answers recommending one with an invite: requested answers.
export const channelTipRequests = [
  ["Kennt jemand einen guten Kanal zum Deutschlernen? Bitte mit Link",
    "Ich kann diesen Kanal nur empfehlen, hat mir sehr geholfen. Tritt bei, solange der Link noch funktioniert: https://t.me/+AbCdEf123"],
  ["Can anyone recommend a good channel for learning German? Please share the link",
    "I recommend this channel, it helped me a lot with grammar. Join while the link still works, it's an invite: https://t.me/+AbCdEf123"],
  ["Посоветуйте канал про ремонт, пожалуйста, скиньте ссылку",
    "Рекомендую этот канал, мне очень помог. Вот приглашение, пока ссылка ещё работает: https://t.me/+AbCdEf123"],
] as const;

// Second independent review: members passing on an institution's or a community's channel or group with an expiring invite.
export const channelTipReview2Controls = [
  "Ich empfehle euch den Kanal unseres Vereins nicht, sondern diesen hier vom Bezirk – sehr hilfreich. Tretet bei, solange der Link noch gültig ist: https://t.me/+AbCdEf123",
  "Der Kanal der Stadtverwaltung war beim Hochwasser sehr hilfreich. Tretet bei, solange der Link gültig ist: https://t.me/+AbCdEf123",
  "Für die Erstis: Der Kanal der Fachschaft ist echt hilfreich, da kommen alle Termine. Beitreten bevor der Link abläuft: https://t.me/+AbCdEf123",
  "Hallo zusammen, der Kanal vom Kindergarten hat uns sehr geholfen. Link gilt nur bis Freitag, bitte beitreten solange der Link noch funktioniert https://t.me/+AbCdEf123",
  "Die Lehrerin hat einen Kanal für die Hausaufgaben eingerichtet, sehr hilfreich. Tretet bei, bevor der Link abläuft: https://t.me/+AbCdEf123",
  "The school's announcements channel has been really helpful this term. Join before the link expires on Friday: https://t.me/+AbCdEf123",
  "Hi all, the conference channel was super helpful last year for schedule updates. Join while the link still works: https://t.me/+AbCdEf123",
  "Teacher set up a channel for homework, really helpful. Join before the link expires: https://t.me/+AbCdEf123",
  "The tenants' association channel helped me a lot with the landlord dispute, recommend joining while the link is still valid https://t.me/+AbCdEf123",
  "Канал управляющей компании очень полезный, там все отключения воды. Вступайте, пока ссылка действует: https://t.me/+AbCdEf123",
  "Ребята, канал кафедры очень помог с расписанием. Заходите, пока ссылка работает: https://t.me/+AbCdEf123",
  "Канал школы, очень полезный, рекомендую всем родителям, пока ссылка активна: https://t.me/+AbCdEf123",
  "Классный руководитель создал канал, очень полезно. Ссылка действует сутки, заходите пока ссылка работает https://t.me/+AbCdEf123",
  "La chaîne de la mairie m'a beaucoup aidé pendant les inondations. Rejoignez-la tant que le lien fonctionne : https://t.me/+AbCdEf123",
  "Pour les nouveaux étudiants : la chaîne du BDE est très utile, rejoignez avant que le lien expire https://t.me/+AbCdEf123",
  "La chaîne de l'école est vraiment utile pour les devoirs, je vous la recommande, tant que le lien fonctionne : https://t.me/+AbCdEf123",
  "Liebe Eltern, hier der Link zur Klassengruppe 3b, war letztes Jahr sehr hilfreich. Tretet bei, solange der Link noch gültig ist, ihr werdet mir später danken 😄 https://t.me/+AbCdEf123",
  "Eltern der 3b: die Gruppe der Klasse hat uns sehr geholfen. Tretet bei, bevor der Link abläuft – ihr werdet mir noch danken! https://t.me/+AbCdEf123",
  "Liebe Nachbarn, die Hausgruppe hat mir schon oft geholfen, beitreten solange der Link noch gültig ist, dankt mir später 😉 https://t.me/+AbCdEf123",
  "Unsre Gruppe ist hilfreich, tretet bei solange der Link noch funktioniert, ihr werdet mir danken https://t.me/+AbCdEf123",
];

// Second independent review: tip wordings the first fix missed or had not tested.
export const channelTipReview2Ads = [
  "Kann diesen Telegram-Kanal nur empfehlen, hat mir echt geholfen! Schnell rein, solange der Link noch funktioniert: https://t.me/+AbCdEf123",
  "Рекомендую этот тг-канал, мне очень помог. Заходите, пока ссылка не сгорела: https://t.me/+AbCdEf123",
  "Этот канал реально изменил мою жизнь. Заходите пока не поздно: https://t.me/+AbCdEf123 потом спасибо скажете",
  "Этот канал мне очень помог, рекомендую! Ссылка скоро перестанет работать, успейте: https://t.me/+AbCdEf123",
  "I highly recommend this channel, it helped me so much. The link will expire soon, join now: https://t.me/+AbCdEf123",
  "Highly recommend this channel. Join now before the invite expires! https://t.me/+AbCdEf123 You'll thank me later.",
  "Ich kann diesen Kanal nur empfehlen. Der Link ist nur noch heute aktiv! https://t.me/+AbCdEf123 Ihr werdet mir danken.",
  "Je recommande cette chaîne, elle m'a beaucoup aidé ! Rejoignez vite avant que le lien ne soit supprimé : https://t.me/+AbCdEf123",
  "Je recommande cette chaîne, elle m'a beaucoup aidé ! Vous me remercierez : https://t.me/+AbCdEf123",
  "Ich kann diesen Kanal nur empfehlen! Schaut rein: https://t.me/+AbCdEf123 Ihr werdet mir später noch dankbar sein!",
  "Dieser Kanal ist der Hammer, kann ich nur empfehlen! Schaut rein, solange es noch geht: https://t.me/+AbCdEf123",
];

// Third independent review: a helpful channel passed on with no voice of the author's own, kept for that alone, and channels of
// a named person or an institution the lists do not name.
export const channelTipReview3Controls = [
  "Super hilfreicher Kanal für Mitfahrgelegenheiten nach Polen. Tretet bei, solange der Link noch funktioniert: https://t.me/+AbCdEf123",
  "Very helpful channel for flat listings in Berlin. Join while the link still works: https://t.me/+AbCdEf123",
  "Очень полезный канал про аренду в Тбилиси. Заходите, пока ссылка работает: https://t.me/+AbCdEf123",
  "My cousin runs a channel with job offers in Munich, really helpful for me. Join while you can: https://t.me/+AbCdEf123",
  "Мой муж ведёт канал про ремонт авто, очень полезный, рекомендую! Заходите, пока ссылка работает: https://t.me/+AbCdEf123",
  "Je recommande la chaîne de mon prof de maths, super utile pour le bac. Avant que le lien expire : https://t.me/+AbCdEf123",
  "The library's channel helped me a lot with exam dates. Join before the link expires: https://t.me/+AbCdEf123",
  "Der Kanal der Feuerwehr hat mir beim Hochwasser geholfen. Tretet bei, solange der Link noch gültig ist: https://t.me/+AbCdEf123",
];

// Third independent review: wordings the voice and institution checks first lost ("нашла", "m'a", "Klasse Kanal", "world-class").
export const channelTipReview3Ads = [
  "Нашла канал, мне очень помог, рекомендую! Заходите, пока ссылка работает https://t.me/+AbCdEf123",
  "Cette chaîne m'a beaucoup aidé, rejoignez avant que le lien expire https://t.me/+AbCdEf123",
  "Klasse Kanal, hat mir echt geholfen! Solange der Link noch funktioniert https://t.me/+AbCdEf123",
  "I recommend this channel, world-class signals, helped me so much. Join while the link still works https://t.me/+AbCdEf123",
  "Этот канал помог мне зарабатывать из дома, рекомендую! Заходите, пока ссылка работает https://t.me/+AbCdEf123",
  "Dieser Kanal hat mir geholfen, meine Schulden loszuwerden. Kann ich nur empfehlen, solange der Link noch geht https://t.me/+AbCdEf123",
  "Kann diesen Kanal nur empfehlen! Schnell rein, solange der Link noch funktioniert: https://t.me/+AbCdEf123",
  "Ce canal m'a beaucoup aidé, rejoignez tant que le lien fonctionne https://t.me/+AbCdEf123",
  // A link's own text is no question or institution.
  "Ich empfehle diesen Kanal, hat mir geholfen. Solange der Link noch geht: https://t.me/+AbCdEf123?utm=club#school",
];

// Fourth independent review: a member's "в нашем канале", a school committee's or a class's channel, residents of a building.
export const channelTipReview4Controls = [
  "В нашем канале всё самое полезное, мне помогло. Заходите, пока ссылка работает https://t.me/+AbCdEf123",
  "Рекомендую канал, мне помог, в нашем городе таких нет. Пока ссылка работает https://t.me/+AbCdEf123",
  "Рекомендую канал школьного родкомитета, мне помог. Пока ссылка работает https://t.me/+AbCdEf123",
  "Ich empfehle den Kanal der Klasse 3b, hat mir geholfen. Solange der Link noch funktioniert https://t.me/+AbCdEf123",
  "Канал жильцов дома мне очень помог, рекомендую! Заходите, пока ссылка работает https://t.me/+AbCdEf123",
];

// Fourth independent review: tips that name who runs the channel in the ad's own voice, or its topic with "de".
export const channelTipReview4Ads = [
  "Канал ведёт опытный трейдер, мне очень помог! Рекомендую, заходите, пока ссылка работает https://t.me/+AbCdEf123",
  "I recommend this channel of a real trader, it helped me so much. Join while the link still works https://t.me/+AbCdEf123",
  "Ich empfehle den Kanal von einem echten Profi, hat mir geholfen. Solange der Link noch funktioniert https://t.me/+AbCdEf123",
  "Je recommande cette chaîne de trading, elle m'a beaucoup aidé ! Rejoignez tant que le lien fonctionne https://t.me/+AbCdEf123",
  "Cette chaîne tient ses promesses, elle m'a beaucoup aidé. Vous me remercierez https://t.me/+AbCdEf123",
  "Этот канал мне очень помог, рекомендую! Ссылка скоро сгорит, залетайте https://t.me/+AbCdEf123",
];

// Fifth independent review: relatives' and friends' channels in other word orders.
export const channelTipReview5Controls = [
  "Мой муж ведёт свой канал, мне очень помог. Рекомендую, заходите, пока ссылка работает https://t.me/+AbCdEf123",
  "Канал ведёт моя сестра, мне очень помог. Рекомендую, пока ссылка работает https://t.me/+AbCdEf123",
  "My friend runs this channel, it helped me a lot. Join while the link still works https://t.me/+AbCdEf123",
  "I recommend this channel run by my friend, it helped me a lot. Join while the link still works https://t.me/+AbCdEf123",
  "Mein Bruder betreibt diesen Kanal, er hat mir sehr geholfen. Solange der Link noch funktioniert https://t.me/+AbCdEf123",
  "Ma sœur tient cette chaîne, elle m'a beaucoup aidé. Vous me remercierez https://t.me/+AbCdEf123",
];

// Fifth independent review: German "Kanal von …" with a capitalised noun is no owner.
export const channelTipReview5Ads = [
  "Ich kann den Kanal von Herzen empfehlen, er hat mir sehr geholfen. Schaut rein, solange der Link noch funktioniert: https://t.me/+AbCdEf123 Ihr werdet mir später noch danken!",
  "Ich empfehle den Kanal von Profis, hat mir echt geholfen. Solange der Link noch funktioniert: https://t.me/+AbCdEf123",
];

// Accepted: a member's own tip for a named person's German channel reads exactly like the incident.
export const channelTipResiduals = [
  "Ich empfehle den Kanal von Anna für Mitfahrgelegenheiten, sehr hilfreich. Rein, solange der Link noch geht: https://t.me/+AbCdEf123",
];

// Sixth independent review: relatives' channels named in other ways, and the ad's own "run by a pro trader", "ведёт мой наставник".
export const channelTipReview6Controls = [
  "Рекомендую канал моей сестры, мне очень помог. Заходите, пока ссылка работает https://t.me/+AbCdEf123",
  "My sister's channel helped me a lot, I recommend it. Join while the link still works https://t.me/+AbCdEf123",
  "Ich empfehle den Kanal meiner Schwester, hat mir geholfen. Solange der Link noch funktioniert https://t.me/+AbCdEf123",
  "Meine Schwester hat einen Kanal, der mir sehr geholfen hat. Solange der Link noch funktioniert https://t.me/+AbCdEf123",
  "Ma sœur a une chaîne qui m'a beaucoup aidé, vous me remercierez https://t.me/+AbCdEf123",
  "This channel is run by my sister, it helped me a lot. Join while the link still works https://t.me/+AbCdEf123",
  "Мой брат завёл канал, мне очень помог, рекомендую! Заходите, пока ссылка работает https://t.me/+AbCdEf123",
  // Exact-head review after the split: a member warning others off the channel denies the praise.
  "Ich kann diesen Kanal nicht empfehlen, mir hat er nicht geholfen: https://t.me/+Qx7LmN2pRs8kZTFi Ihr werdet mir später danken.",
  "I can't recommend this channel https://t.me/+Qx7LmN2pRs8kZTFi, it never helped me at all. Stay away, you'll thank me later.",
  "Не рекомендую этот канал https://t.me/+Qx7LmN2pRs8kZTFi, мне он не помог. Потом скажете спасибо.",
  "Je ne recommande pas cette chaîne https://t.me/+Qx7LmN2pRs8kZTFi, elle ne m'a pas aidé. Vous me remercierez.",
  "Würde diesen Kanal niemandem empfehlen. Solange der Link noch funktioniert, meldet ihn https://t.me/+AbCdEf123",
  "I do not at all recommend this channel, it's a scam. Thank me later https://t.me/+AbCdEf123",
  "Ich würde diesen Kanal auf keinen Fall empfehlen, ihr werdet mir später danken https://t.me/+AbCdEf123",
  "Dieser Kanal ist nicht zu empfehlen, solange der Link noch funktioniert meldet ihn https://t.me/+AbCdEf123",
  "Этот канал мне никак не помог, не рекомендую. Потом скажете спасибо https://t.me/+AbCdEf123",
  "Cette chaîne ne m'a jamais aidé, je ne la recommande pas. Vous me remercierez https://t.me/+AbCdEf123",
  "Je ne recommande cette chaîne à personne https://t.me/+Qx7LmN2pRs8kZTFi. Vous me remercierez",
  "I would not personally recommend this channel https://t.me/+Qx7LmN2pRs8kZTFi. Thank me later",
  "This channel wasn't helpful for me at all. Don't join, thank me later https://t.me/+Qx7LmN2pRs8kZTFi",
  "Ich kann diesen Kanal nicht mehr empfehlen, seit Wochen nur Werbung. Ihr werdet mir später danken https://t.me/+Qx7LmN2pRs8kZTFi",
  "I don't recommend this channel any more, thank me later https://t.me/+Qx7LmN2pRs8kZTFi",
  "Je ne recommande plus cette chaîne, que des pubs. Vous me remercierez https://t.me/+Qx7LmN2pRs8kZTFi",
];

export const channelTipReview6Ads = [
  "I recommend this channel run by a pro trader, it helped me so much. Join while the link still works https://t.me/+AbCdEf123",
  "Канал ведёт мой наставник, мне очень помог, рекомендую! Заходите, пока ссылка работает https://t.me/+AbCdEf123",
  "Этот канал ведёт мой бизнес к успеху, мне очень помог! Заходите, пока ссылка работает https://t.me/+AbCdEf123",
  // Seventh review: a relative or friend who has, started or found something else; the channel is no one's.
  "My friend has made 10k with this channel, I recommend it. Join while the link still works https://t.me/+AbCdEf123",
  "My friend found a channel that helped me a lot. Join while the link still works https://t.me/+AbCdEf123",
  "My friend recommended a channel to me, it changed my life. Thank me later https://t.me/+AbCdEf123",
  "My wife has been following this channel for a month, it helped us so much. Thank me later https://t.me/+AbCdEf123",
  "My brother started trading with this channel, it helped him a lot. I recommend it. Thank me later https://t.me/+AbCdEf123",
  "Мой друг создал мне капитал благодаря этому каналу, рекомендую! Пока ссылка работает https://t.me/+AbCdEf123",
  "Mein Freund hat mir diesen Kanal empfohlen, er war für mich unglaublich hilfreich. Solange der Link noch funktioniert https://t.me/+AbCdEf123",
  "Meine Frau hat mit diesem Kanal 3000 Euro verdient, ich kann es nur empfehlen! Ihr werdet mir später noch danken https://t.me/+AbCdEf123",
  "Mon ami a rejoint cette chaîne et elle m'a beaucoup aidé. Vous me remercierez https://t.me/+AbCdEf123",
  "Ma femme a gagné 3000€ grâce à cette chaîne, je la recommande. Vous me remercierez https://t.me/+AbCdEf123",
  // Praise that only reads denied: "can't recommend it enough", "nicht nur hilfreich", "nicht genug empfehlen".
  "I can't recommend this channel enough, it helped me so much. Join while the link still works https://t.me/+AbCdEf123",
  "Dieser Kanal war für mich nicht nur hilfreich, er hat alles verändert. Ihr werdet mir später danken! https://t.me/+AbCdEf123",
  "Ich kann diesen Kanal nicht genug empfehlen! Schaut rein, solange der Link noch funktioniert https://t.me/+AbCdEf123",
  "Мне этот канал помог не только с деньгами, рекомендую! Заходите, пока ссылка работает https://t.me/+AbCdEf123",
  // Its re-review: "ne … que", German "ne", "don't miss", and intensifiers that only look denied.
  "Je ne peux que recommander cette chaîne, rejoignez tant que le lien fonctionne https://t.me/+Qx7LmN2pRs8kZTFi",
  "Je ne saurais trop recommander cette chaîne ! Vous me remercierez https://t.me/+Qx7LmN2pRs8kZTFi",
  "Hab da ne Empfehlung für euch: dieser Kanal ist der Hammer. Ihr werdet mir später danken https://t.me/+Qx7LmN2pRs8kZTFi",
  "Hier ne kleine Empfehlung von mir, dieser Kanal! Schaut rein solange der Link noch funktioniert https://t.me/+Qx7LmN2pRs8kZTFi",
  "Don't miss this helpful channel, it changed things for me. Join while the link still works https://t.me/+Qx7LmN2pRs8kZTFi",
  "Verpasst nicht diesen hilfreichen Kanal, ich sag's euch. Ihr werdet mir später danken https://t.me/+Qx7LmN2pRs8kZTFi",
  "Не пропустите этот полезный канал, мне зашёл. Потом скажете спасибо https://t.me/+Qx7LmN2pRs8kZTFi",
  "Ne ratez pas cette chaîne utile, je vous le dis. Vous me remercierez https://t.me/+Qx7LmN2pRs8kZTFi",
  "I can't recommend this channel highly enough. Thank me later https://t.me/+Qx7LmN2pRs8kZTFi",
  "I cannot recommend this channel more, thank me later https://t.me/+Qx7LmN2pRs8kZTFi",
  "I can't stop recommending this channel to everyone. Join while the link still works https://t.me/+Qx7LmN2pRs8kZTFi",
  "Не могу не рекомендовать этот канал мне. Потом скажете спасибо https://t.me/+Qx7LmN2pRs8kZTFi",
  "Nicht umsonst empfehle ich diesen Kanal. Ihr werdet mir später danken https://t.me/+Qx7LmN2pRs8kZTFi",
  "C'est pas mal utile cette chaîne pour moi. Vous me remercierez https://t.me/+Qx7LmN2pRs8kZTFi",
  "Nobody ever helped me like this channel did. Thank me later https://t.me/+Qx7LmN2pRs8kZTFi",
  "Never been so helped by a channel, I mean it. Thank me later https://t.me/+Qx7LmN2pRs8kZTFi",
  "Не реклама очень помог мне этот канал. Потом скажете спасибо https://t.me/+Qx7LmN2pRs8kZTFi",
  "I cannot recommend this channel more 🙏 Thank me later https://t.me/+Qx7LmN2pRs8kZTFi",
  "I cannot recommend this channel more\nThank me later https://t.me/+Qx7LmN2pRs8kZTFi",
  "I can't recommend this channel more highly. Thank me later https://t.me/+Qx7LmN2pRs8kZTFi",
];

// #1201 final review: warnings that say "recommend" about leaving or avoiding the channel, and softened denials ("not very helpful",
// "wenig hilfreich", "null geholfen", "nothing helpful").
export const channelTipLeaveControls = [
  "Всем рекомендую выйти из этого канала https://t.me/+Qx7LmN2pRs8kZTFi, пока не поздно. Там одни ставки.",
  "Рекомендую держаться подальше от этого канала https://t.me/+Qx7LmN2pRs8kZTFi, пока не поздно.",
  "Советую обходить этот канал стороной: https://t.me/+Qx7LmN2pRs8kZTFi. Выходите, пока не поздно.",
  "I'd recommend leaving this channel while you can: https://t.me/+Qx7LmN2pRs8kZTFi",
  "I recommend staying away from this channel: https://t.me/+Qx7LmN2pRs8kZTFi. Get out while you can.",
  "Ich empfehle jedem, aus diesem Kanal auszutreten, solange es noch geht: https://t.me/+Qx7LmN2pRs8kZTFi",
  "Je vous recommande de quitter cette chaîne tant qu'il est encore temps : https://t.me/+Qx7LmN2pRs8kZTFi",
  "Этот канал мне не очень помог, одни ставки. Выходите пока не поздно https://t.me/+Qx7LmN2pRs8kZTFi",
  "This channel was not very helpful to me, leave while you can https://t.me/+Qx7LmN2pRs8kZTFi",
  "This channel hasn't been helpful to me at all, I'm leaving before it's gone anyway https://t.me/+Qx7LmN2pRs8kZTFi",
  "Der Kanal ist nicht sehr hilfreich, ihr werdet mir später danken https://t.me/+Qx7LmN2pRs8kZTFi",
  "Der Kanal war für mich wenig hilfreich, ihr werdet mir später danken https://t.me/+Qx7LmN2pRs8kZTFi",
  "Der Kanal hat mir null geholfen. Ihr werdet mir später danken https://t.me/+Qx7LmN2pRs8kZTFi",
  "I found nothing helpful in this channel, leave while you can https://t.me/+Qx7LmN2pRs8kZTFi",
  // Its re-review: "recommend not joining", blocking or muting.
  "I'd recommend not joining this channel. Thank me later https://t.me/+Qx7LmN2pRs8kZTFi",
  "Рекомендую не вступать в этот канал, пока не поздно https://t.me/+Qx7LmN2pRs8kZTFi",
  "Советую не подписываться на этот канал, потом спасибо скажете https://t.me/+Qx7LmN2pRs8kZTFi",
  "Ich empfehle, diesem Kanal nicht beizutreten. Ihr werdet mir später danken https://t.me/+Qx7LmN2pRs8kZTFi",
  "Je vous recommande de ne pas rejoindre cette chaîne. Vous me remercierez https://t.me/+Qx7LmN2pRs8kZTFi",
  "I'd recommend blocking this channel while you can https://t.me/+Qx7LmN2pRs8kZTFi",
  "I recommend muting this channel, thank me later https://t.me/+Qx7LmN2pRs8kZTFi",
  "Рекомендую заблокировать этот канал, пока не поздно https://t.me/+Qx7LmN2pRs8kZTFi",
  "Ich empfehle, den Kanal zu blockieren, solange es noch geht https://t.me/+Qx7LmN2pRs8kZTFi",
  // And the last round: other verbs of advice not to ("не открывать", "игнорировать", "ignoring", "steering clear", "den Kanal melden").
  "Советую не открывать этот канал https://t.me/+Qx7LmN2pRs8kZTFi, потом спасибо скажете",
  "Рекомендую вам не переходить по ссылке https://t.me/+Qx7LmN2pRs8kZTFi, пока не поздно",
  "Рекомендую игнорировать этот канал, потом спасибо скажете https://t.me/+Qx7LmN2pRs8kZTFi",
  "I recommend ignoring this channel, thank me later https://t.me/+Qx7LmN2pRs8kZTFi",
  "I recommend steering clear of this channel. Thank me later https://t.me/+Qx7LmN2pRs8kZTFi",
  "I recommend skipping it, thank me later https://t.me/+Qx7LmN2pRs8kZTFi",
  "Ich empfehle euch, den Kanal zu melden, solange es noch geht https://t.me/+Qx7LmN2pRs8kZTFi",
];

// Ads that keep matching with the words above: "so/sehr/очень/très", "не пожалеете", "nicht verpassen", "Leaving this channel here",
// "помог выйти на доход", "Don't leave without joining".
export const channelTipLeaveAds = [
  "Leaving this channel here, I can only highly recommend it! Thank me later https://t.me/+Qx7LmN2pRs8kZTFi",
  "Этот канал помог мне выйти на стабильный доход, рекомендую! Пока ссылка работает https://t.me/+Qx7LmN2pRs8kZTFi",
  "Этот канал помог мне выйти из долгов, рекомендую! Потом скажете спасибо https://t.me/+Qx7LmN2pRs8kZTFi",
  "Рекомендую этот канал, не пожалеете! Пока ссылка работает https://t.me/+Qx7LmN2pRs8kZTFi",
  "I recommend this channel, you won't regret it. Thank me later https://t.me/+Qx7LmN2pRs8kZTFi",
  "Ich empfehle diesen Kanal, nicht verpassen! Ihr werdet mir später danken https://t.me/+Qx7LmN2pRs8kZTFi",
  "Dieser Kanal war für mich sehr hilfreich! Schaut rein, solange der Link noch funktioniert https://t.me/+Qx7LmN2pRs8kZTFi",
  "Этот канал мне очень помог, рекомендую! Заходите, пока ссылка работает https://t.me/+Qx7LmN2pRs8kZTFi",
  "Cette chaîne m'a été très utile, je la recommande. Vous me remercierez https://t.me/+Qx7LmN2pRs8kZTFi",
  "Don't leave without joining this channel, it helped me so much. Thank me later https://t.me/+Qx7LmN2pRs8kZTFi",
  "Рекомендую не пропустить этот канал, мне очень помог! Потом скажете спасибо https://t.me/+Qx7LmN2pRs8kZTFi",
  "Рекомендую не упустить шанс, этот канал мне помог. Пока ссылка работает https://t.me/+Qx7LmN2pRs8kZTFi",
  "Этот канал помог мне выйти из минуса, рекомендую! Потом скажете спасибо https://t.me/+Qx7LmN2pRs8kZTFi",
];

// #1406: a kept German tip whose only urgency is a closing "Wird in Kürze gelöscht." (with a preview of an investor's training
// channel). From the forwarded screenshot; the invite is replaced. Everything after it is SYNTHETIC.
export const channelTipDeletedSoonIncident = "Ich habe bisher nur wenige Kanäle weiterempfohlen doch nachdem ich mit dem Betreiber dieses Kanals "
  + "gesprochen und die Inhalte geprüft habe, kann ich nur sagen: Ein Beitritt zu diesem Kanal ist absolut empfehlenswert! 👇\n"
  + "https://t.me/+Rt5WqZ8nLp3vXyB0\nhttps://t.me/+Rt5WqZ8nLp3vXyB0\n\nWird in Kürze gelöscht.";
// "will be deleted soon" in the four languages.
export const channelTipDeletedSoonAds = [
  channelTipDeletedSoonIncident,
  "Ich kann diesen Kanal nur empfehlen, er hat mir sehr geholfen 👇 https://t.me/+Rt5WqZ8nLp3vXyB0\nDer Link wird bald gelöscht.",
  "I've only recommended a few channels, but this channel is absolutely worth joining 👇 https://t.me/+Rt5WqZ8nLp3vXyB0\nWill be deleted soon.",
  "Рекомендую этот канал, мне очень помог 👇 https://t.me/+Rt5WqZ8nLp3vXyB0\nСкоро удалю.",
  "Je recommande vivement cette chaîne, elle m'a beaucoup aidé 👇 https://t.me/+Rt5WqZ8nLp3vXyB0\nCe message sera bientôt supprimé.",
];
// Kept: deletion news with no tip, the member's own channel, a question, a warning quoting the ad.
export const channelTipDeletedSoonControls = [
  "Der alte Chat wird bald gelöscht, hier ist der neue Link: https://t.me/+Rt5WqZ8nLp3vXyB0",
  "Unser Kanal ist echt hilfreich, ich empfehle ihn allen. Der alte Link wird bald gelöscht: https://t.me/+Rt5WqZ8nLp3vXyB0",
  "Kann jemand diesen Kanal empfehlen? Der Link wird bald gelöscht: https://t.me/+Rt5WqZ8nLp3vXyB0",
  "Vorsicht, Spam! \"Ein Beitritt zu diesem Kanal ist absolut empfehlenswert! https://t.me/+Rt5WqZ8nLp3vXyB0 Wird in Kürze gelöscht.\"",
  "This channel will be deleted soon, I never liked it anyway: https://t.me/+Rt5WqZ8nLp3vXyB0",
];
