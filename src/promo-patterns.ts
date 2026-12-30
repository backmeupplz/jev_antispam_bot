import type { ModerationMessage } from "./spam";

// Nikita #126 option B: two ad shapes Laya keeps under the gate. The rules match
// the structure of the ad (offer + pay per period + move-to-DM call; a first-person
// "I took the test in @…bot" endorsement), not its wording. Data: docs/promo-patterns.md.
// #142 adds a third: an unsolicited P2P crypto trade ask (buy/sell intent + a crypto asset + a deal cue).
// #145 adds a fourth: explicit adult-content promotion (explicit porn/XXX content + a funnel to a button, site, bot or DM).
// #153 adds a fifth: free-copy bait (a first-person book or course review + an offer to send a copy + an interest or DM cue).
// #470 adds a sixth, judged on the sender's profile rather than the text: see profile-funnel.ts.
// #465 adds a seventh: an investment-profit testimonial (a first-person claim that a stake grew + a contact call + an invite or contact link).
// #468 reads its claims and calls in French and German too.
// #716 adds its amount-free variant (`payout_testimonial`): the author's own withdrawal that went fine + an investing or platform
// word + a call toward a private, investing-named or credited destination.
// #611 adds an eighth: the funnel-less "your mindset sets your limits?" warm-up post (a film or book opener + a second-person
// mindset claim + a closing rhetorical question to the reader).
// #624 adds a ninth: short Russian money bait (a quick-money offer with a call, or an unsolicited offer to help with debts), and
// links the same actor's vague odd-job opener to it (`odd_job_linked`, decided in src/bot.ts).
// #634 adds Chinese part-time-job recruitment (`cjk_job_spam`) and the bot-summon opener (`bot_summon`: a message of nothing but
// two or more bot mentions), and links the same actor's next link or handle to a confirmed opener (`bot_summon_linked`, src/bot.ts).
// #725 adds coded courier recruitment (`courier_recruitment`): a need for a driver or courier dressed in road romance or a dismissal
// of money ("Нам нужен надежный водитель с тонким чувством прекрасного… встречать рассветы и провожать закаты"), naming no task,
// date, place, vehicle, licence or employer.
// #777 adds crew recruitment (`crew_recruitment`): a greeting to the chat, a need for two or more people and a flat pay of at
// least CREW_MIN_PAY a head ("Привет всем… нужно 3-4 человека, оплачу по 5200"), naming no address, time, item or contact.
// #668 adds the "chat is moving" lure (`chat_moved_lure`): the chat or group is said to move, and the reader is told to tap this
// text, press Start, or open a bot's ?start= link, the guest-bot reply a hijacked member's bot summon brings in.
// #779 adds search-code bait (`search_code_bait`): a code to type into Telegram search ("в поиске PLG135") in a message disguised
// letter by letter (mixed scripts, stray accents, a zero for o), or in plain free child or adult content wording.
// #1028 adds the VPN search shill (`vpn_search_shill`): a first-person VPN endorsement naming the product only as a word to
// type into Telegram search ("мне шифра подошла… набери shifrapro"); bot.ts deletes the same actor's next endorsement too
// (`vpn_shill_linked`).
// #1201 adds the channel tip (`channel_tip`): a private invite to a channel or group recommended or praised, with urgency about the
// link or a "thank me later" call.
// #1970 adds the AI API resale (`ai_api_resale`): a price list of AI models with multipliers ("GPT x0.03 / Claude x0.4"), a word for
// the service, and a pointer to the author's bio or DMs.
export type PromoPattern =
  | "chat_moved_lure"
  | "side_gig_offer"
  | "bot_testimonial"
  | "crypto_trade_ask"
  | "adult_content_promo"
  | "book_copy_offer"
  | "profit_testimonial"
  | "payout_testimonial"
  | "mindset_hook"
  | "money_bait"
  | "courier_recruitment"
  | "crew_recruitment"
  | "search_code_bait"
  | "vpn_search_shill"
  | "channel_tip"
  | "ai_api_resale"
  | "vpn_shill_linked"
  | "odd_job_linked"
  | "cjk_job_spam"
  | "cjk_job_mention"
  | "bot_summon"
  | "bot_summon_linked"
  | "profile_channel_funnel"
  | "known_spam_copy";
// A match deletes only when the model sees some spam signal too: under this
// score the model is confident the post is benign and the rule stays silent.
export const PATTERN_MIN_SCORE = 0.2;
// #634: a Chinese offer line ending on a bare @mention ("兼职日结 @x") is an ad or a remark to a friend ("兼职太累 @x"), so it
// needs the model halfway there; the Nov 12 incident scored 0.68–0.88 and real ones of this shape in the Oct capture score ≥ 0.8.
export const CJK_MENTION_MIN_SCORE = 0.5;
// #1219: the same text as spam the model confirmed on its own goes when the model is halfway there with this sender's context.
export const KNOWN_COPY_MIN_SCORE = 0.5;
export const patternMinScore = (pattern: PromoPattern): number =>
  pattern === "cjk_job_mention" ? CJK_MENTION_MIN_SCORE : pattern === "known_spam_copy" ? KNOWN_COPY_MIN_SCORE : PATTERN_MIN_SCORE;

// Lookalike letters fold to one form in both the text and the patterns, so a
// swapped Latin/Cyrillic letter matches either way.
const HOMOGLYPHS: Record<string, string> = {
  а: "a", в: "b", е: "e", ё: "e", к: "k", м: "m", н: "h", о: "o", р: "p", с: "c", т: "t", у: "y", х: "x",
  і: "i", ї: "i", ј: "j", ѕ: "s", ԁ: "d", ӏ: "l", ο: "o", α: "a", ε: "e", ρ: "p", τ: "t", υ: "u", ν: "v", ι: "i", κ: "k",
};
const glyphs = (text: string) => [...text].map((char) => HOMOGLYPHS[char] ?? char).join("");

// Case, accents, format characters, emoji and lookalikes never change a match.
// The breve of й survives (NFKD would split it off and turn й into и).
export function promoText(text: string): string {
  return promoLayout(text, true);
}
// The same text without lookalike folding ("шифра" keeps its "р"), index for index: folding maps one letter to one letter.
function promoLayout(text: string, lookalikes: boolean): string {
  const folded = text.replace(/й/giu, "\u0000").normalize("NFKD").toLowerCase()
    .replace(/[\p{Cf}\p{M}]/gu, "").replace(/\u0000/g, "й");
  return (lookalikes ? glyphs(folded) : folded)
    .replace(/[^\p{L}\p{N}\p{Sc}\s.,!?;:«»"“”„'’@/%+\-–—_]/gu, " ")
    // A letter o typed for a zero inside a number: 5ooo, 1o 000.
    .replace(/(?<![\p{L}\p{N}])(?=[\do]*\d)[\do]+(?![\p{L}])/gu, (n) => n.replaceAll("o", "0"))
    // A line break ends a sentence (multi-line ads rarely punctuate), so only horizontal space collapses.
    .replace(/[^\S\n\r\u2028\u2029]+/gu, " ").replace(/ ?[\n\r\u2028\u2029]\s*/gu, "\n").trim();
}

// Sources are lowercase plain text; `‹`/`›` mark word starts/ends (\b is ASCII-only).
const re = (source: string, flags = "iu") => new RegExp(glyphs(source)
  .replaceAll("‹", "(?<![\\p{L}\\p{N}])").replaceAll("›", "(?![\\p{L}\\p{N}])"), flags);
const any = (...sources: string[]) => re(sources.join("|"));

// Quoted spans are someone else's words, e.g. a warning that quotes the ad.
// Spans are bounded so unclosed quotes stay linear on long input.
const QUOTED = /«[^»]{8,600}»|“[^”]{8,600}”|„[^“”]{8,600}[“”]|‘[^’]{8,600}’|"[^"]{8,600}"/gu;
// "Имя Фамилия: …" is a copied message with its author: the shape of a moderator's repost. Only a
// name counts (capitalised, then lowercase: "Анна-Мария", "О'Нил", "McDonald"), so "СРОЧНО НУЖНЫ ЛЮДИ:"
// stays an ad header, and so does a capitalised header word ("Hiring Now:", "Легкие Деньги:").
const NAME = "(?=\\p{Lu}['’]?\\p{Lu}?\\p{Ll})\\p{Lu}['’]?\\p{Ll}*(?:\\p{Lu}\\p{Ll}+)?(?:-\\p{Lu}?\\p{Ll}+)?";
const ATTRIBUTED = new RegExp(`^${NAME}(?:\\s${NAME}){1,2}(?=\\s?:\\s)`, "u");
const JOB_WORD = re("‹(?:работ|jobs?›|work)");
const HEADER = any("‹(?:срочн|внимани|важн|новост|объявлени|акци|набор|деньг|легк|быстр|бонус|оплат|зарплат|ежедневн|удал[её]нн|онлайн|urgent|attention|important|now›|today|new›|hot›|alert|news|offer|info|update|money|cash|easy|fast|quick|bonus|pay›|daily|remote|online)");
// "Внимание!" and "warning" open ads as often as warnings, so they are not report words on their own.
const MESSAGE = "(?:сообщени|смс|sms|письм|предложени|рассылк)";
// Where it arrived: "в личку", "на почту", "в вотсап".
const PLACE = " (?:в|на) (?:чат|группу|лс|личк\\p{L}*|личные|директ|вотсап|ватсап|whatsapp|телег\\p{L}*|тг|вк|инст\\p{L}*|почту|смс)›";
const OTHERS = "(?:детям|ребенк\\p{L}*|сыну|дочк\\p{L}*|дочер\\p{L}*|жене|мужу|маме|папе|брату|сестре|подруг\\p{L}*|друг[уа]|другу|коллег\\p{L}*|сосед\\p{L}*|знаком\\p{L}*|бабушк\\p{L}*|дедушк\\p{L}*|многим|всем нам)";
const RECIPIENT = `(?:мне|нам|${OTHERS.slice(3)}`;
// Money arrives too: "Вот что мне пришло: 15000 за неделю!" boasts, while "Опять пишут: 5000 в день, …" quotes
// an ad. So with nothing else marking a report, an "arrived" verb before a colon and an amount is a boast.
const NO_AMOUNT = "(?!\\s?[\\d\\p{Sc}])";
const ARRIVED = "(?:приходят|приходит|приходили|пришл[оаи]›|пришел›|получил[аи]?)";
const RECEIVED = "(?:приходят|приходит|приходили|пришл[оаи]›|пришел›|присылают|присылали|прислали|прислал[аи]?|написали|написал[аи]?|пишут|получил[аи]?)";
const COLON = `(?:${ARRIVED}\\s?:${NO_AMOUNT}|(?!${ARRIVED})${RECEIVED}\\s?:)`;
const REPORT = any("‹(?:осторожн|остерега|предупрежд|развод›|разводил|разводят|мошен|кидал|скам|спам|фейк|не ведит|не отвечайт|не пишит|не переходит|жалоб|пример спам)",
  // Recruiting into crime: "Это вербовка в закладчики!".
  "‹(?:вербов|вербу[юе]т|закладчик|закладк|наркот|дропп|дроповод)",
  // A message someone received, reported to the chat: "Детям приходят сообщения: …", "Вот такое пришло:",
  // "Ребенку написали: …", "мне пришло такое предложение". An ad telling readers what they will get
  // ("получаешь сообщение с заданием", "пришлите сообщение") is no report.
  // An ad boasting what the author got ("Мне пришло 5000 за день", "Я получил: 15000", "Деньги приходят:")
  // names no message, so a received message needs a message word, a demonstrative or a named recipient.
  `‹${RECEIVED}(?: (?:вот|такое|такие|это|${MESSAGE}\\p{L}*)|${PLACE}){1,3}\\s?:`,
  // "Мне в личку пришло:", "Нам в лс пишут:", "Опять пишут:".
  `‹${PLACE.slice(1)} (?:[\\p{L}-]+ )?${RECEIVED}\\s?:`,
  `‹(?:опять|снова|постоянно|тут|сюда) (?:[\\p{L}-]+ )?${COLON}`,
  // "Вот такое прислали:"; without a colon "Вот такие выплаты приходят каждый день!" is an earnings boast.
  // "Вот такое пришло мне: $500 за неделю!" boasts: money that arrived to the author.
  `‹(?:вот )?(?:такое|такие|это) (?:${MESSAGE}\\p{L}* )?(?:${RECIPIENT} )?(?:${RECEIVED}(?: ${OTHERS})?\\s?:|${ARRIVED} (?:мне|нам)\\s?:${NO_AMOUNT}|(?!${ARRIVED})${RECEIVED} (?:мне|нам)\\s?:)`,
  `‹(?:вот )?что (?:${RECIPIENT} )?(?:(?:${RECEIVED}) ${RECIPIENT}\\s?:${NO_AMOUNT}|${COLON})`,
  // A named recipient: "Ребенку написали: …", "мне пришло такое предложение", "Мужу написали в телеграме".
  // "Мне пишут в лс каждый день" boasts, so a place counts only in the past tense.
  `‹${OTHERS} (?:[\\p{L}-]+ )?${RECEIVED}(?: [\\p{L}-]+)?\\s?:`,
  `‹(?:мне|нам) (?:[\\p{L}-]+ )?(?:${COLON}|(?:${ARRIVED}) [\\p{L}-]+\\s?:${NO_AMOUNT}|(?!${ARRIVED})${RECEIVED} [\\p{L}-]+\\s?:)`,
  `‹${RECIPIENT} (?:[\\p{L}-]+ )?${RECEIVED} (?:[\\p{L}-]+ )?(?:вот|такое|такие|это|${MESSAGE})`,
  `‹${RECIPIENT} (?:[\\p{L}-]+ )?(?:пришл[оаи]|пришел|прислали|написали|написал[аи]?)${PLACE}(?! (?:уже )?\\d)`,
  `‹(?:такое|такие|это|подобн\\p{L}*|странн\\p{L}*|очередн\\p{L}*) (?:[\\p{L}-]+ )?${MESSAGE}\\p{L}* (?:[\\p{L}-]+ )?${RECEIVED}`,
  // Impersonal only: "Получила такое предложение и не пожалела!" is an ad's testimonial.
  `‹(?!получил)${RECEIVED} (?:[\\p{L}-]+ )?(?:такое|такие|это|подобн\\p{L}*|странн\\p{L}*|очередн\\p{L}*)›`,
  // An admin addressed at the start of a sentence or asked to act: "Админ, удали пожалуйста: …", "забаньте его".
  // Ads recruit admins and moderators ("Нужен админ, …", "We need mods!"), so a mention alone is no report.
  "(?:^|[.!?\\n]\\s?)(?:уважаем\\p{L}* )?(?:админ|модер)\\p{L}{0,6}\\s?(?:,(?!\\s?(?:(?:привет|здравствуйте|добр\\p{L}* (?:день|вечер|утро))[!,.]?\\s?)?(?:мы|нужны|требуются|срочно|набира\\p{L}*|ищем)›)|!+\\s?(?:опять|снова|тут|гляньте|посмотрите|удалите)›)|‹(?:удали(?:те)?|забан\\p{L}*|кикни(?:те)?|заблокируйте) (?:пожалуйста|плиз|это|этого|эту|его|е[её]|их|сообщени\\p{L}*|пост\\p{L}*|спам\\p{L}*|бот\\p{L}*)›|‹(?:сообщил|написал|пожаловал)\\p{L}* (?:[\\p{L}-]+ )?(?:админ|модер)",
  "‹(?:scam|spam|fake|beware|careful|report|don'?t (?:reply|respond|answer|click)|drugs?›(?!-free)|money mule|trafficking)",
  "(?:^|[.!?\\n]\\s?)(?:admins?|mods?|moderators?)\\s?,(?!\\s?(?:(?:hi|hello|hey)[!,.]?\\s?)?(?:we|we're|hiring|join)›)|‹(?:sent|forwarded) me (?:this|these)(?: [\\p{L}]+)?\\s?:|‹(?:will|can|could|would|please|pls|plz|should) (?:the )?(?:admins?|mods?|moderators?) (?:\\p{L}+ ){0,2}?(?:delete|remove|ban)›|‹(?:please|pls|plz) (?:remove|delete|ban)›|(?:^|[.!?\\n]\\s?)(?:ban|delete|remove) (?:this|him|her|them)›",
  "‹(?:got|getting|received|receiving) (?:[\\p{L}-]+ ){0,2}?(?:messages|texts|emails|offers) (?:like|saying|about|from)›",
  "‹(?:got|received) (?:this|these)(?: [\\p{L}]+)?\\s?:|‹(?:got|getting|received|receiving) (?:this|these|a|the following)(?: (?:weird |strange |random )?(?:message|text|dm|email|sms|offer)s?)?\\s?:|‹(?:got|received) (?:this|these) (?:message|text|dm|email|sms)s?›");
// An ad someone saw ("Видела объявление: …"), unless the author recruits from it ("…теперь 5000 в день, хочешь так же").
const SEEN_AD = any("‹(?:видела?|увидела?|наткнул(?:ся|ась)) (?:[\\p{L}-]+ )?(?:объявлени|реклам|пост)");
const RECRUIT_CALL = any("‹(?:хоч(?:ешь|ете|ет) (?:так же|также|тоже)|кому интересно|в команд|присоединя)");
// Ads deny being what they are ("не развод", "без обмана и спама", "никаких наркотиков"); a denial is no report.
const DENIAL = re("‹(?:не|ни|без|никак\\p{L}*|no|not(?: a)?|zero)\\s(?:\\p{L}+\\s(?:и|или|and|or)\\s)?(?:развод|скам|спам|обман|лохотрон|мошен|фейк|кидал|наркот|заклад|криминал|scam|spam|fake|fraud|drugs?›)\\p{L}*", "giu");
// Calling a job offer a con is a warning. Job offers only: "развод" is also a divorce in a personal story.
const CON = re("‹(?:обман|лохотрон|развод|fraud)\\p{L}*", "giu");
// Ads deny it in more ways than DENIAL lists: "никакого обмана", "обмана нет", "без вложений, предоплат и обмана".
// The negation must govern the word itself, so a warning's own advice ("не верьте, это обман") stays a warning.
// A list must end in "и/или" ("без вложений, предоплат и обмана"), so "ни денег, ни работы, обман" stays a warning.
const CON_DENIED_BEFORE = re("‹(?:(?:без(?!\\sсомнени|\\sвопрос)|нет|никак\\p{L}*|no|without)\\s(?:(?:\\p{L}+,\\s){0,2}\\p{L}+\\s(?:и|или|and|or)\\s)?|(?:не|ни|not|zero)\\s)$");
const CON_DENIED_AFTER = any("^\\s?(?:нет|нету|исключ\\p{L}*)›");
function callsItACon(text: string): boolean {
  return [...text.matchAll(CON)].some((match) => !CON_DENIED_BEFORE.test(text.slice(Math.max(0, match.index - 80), match.index))
    && !CON_DENIED_AFTER.test(text.slice(match.index + match[0].length)));
}

// --- Side-gig recruitment: a work/earnings offer + pay per period + a move-to-DM call. ---
// The word "работа"/"job" alone is no offer ("электрик сделал всю работу", "did a great job"): the job
// must be offered, sought for, or be a side gig.
const ROLE = "(?:сотрудник|персонал|исполнител|курьер|грузчик|промоутер|помощни|упаковщик|работник|работниц|водител|оператор|менеджер|модератор|администратор)";
// A third-person hiring verb ("берут на работу курьеров") is judged by HIRES alone.
// The author's own move to a job: "Перешла на удалённую работу", "Устроился на работу курьером".
const MOVED = "(?:взял\\p{L}*|(?:берут|возьмут|примут|принимают|устроят)|перешл\\p{L}*|перешел|ушл\\p{L}*|ушел|пошл\\p{L}*|пошел|устроил\\p{L}*|вышл\\p{L}*|вышел)";
const GIG = any(
  "‹(?:подработ|под работк|работк|ваканси|заработ|доход|занятост)",
  "‹(?:возьму|возьм[её]м|бер[её]м|прим[уе]м|принима[ею]м|зов[её]м|зову|устрою|устроим|приглаша\\p{L}*) (?:[\\p{L}-]+ ){0,2}?на (?:[\\p{L}-]+ )?работу›",
  // "Надеюсь, найдётся работа", "Если есть работа — пишите" hope for one.
  "(?<!(?:надеюсь,?|если|может|вдруг|когда)(?: у кого(?:-то|-нибудь|-либо)?)?\\s)‹(?:предлага\\p{L}*|предложить|дам|да[её]м|есть|найд[её]тся|найдутся|будет|будут|появилась) (?:[\\p{L}-]+ ){0,2}?работ[ауые]?›",
  // A "Работа:" header, not a sentence about one's job ("Работа на заводе, устал").
  `(?:^|\\n)\\s?работа(?: [\\p{L}-]+)?\\s?(?:[:!\\n—–-]|$)|(?:^|\\n)\\s?работа (?:на|в|для|с|без)›|(?<!${MOVED} на\\s)‹удал[её]нн\\p{L}* работ`,
  `(?<!${MOVED} на\\s)‹работ[ауые]? (?:[\\p{L}-]+ )?${ROLE}`,
  "‹(?:нужн[аы]|ищет|ищете|ищешь) (?:\\p{L}+ ){0,2}?работ[ауые]?›",
  "‹работ[ауые]? (?:онлайн|на дому|из дома|удал[её]нн\\p{L}*|в интернете|с телефона|для (?:всех|студент|девуш|мам|школьник))",
  // A role counts only when hired at scale: "требуется водитель", "нужны модераторы", "набираем курьеров".
  // "Нужен водитель на свадьбу" or "ищу помощницу по хозяйству" is a member's one-off hire.
  `‹(?:нужны|требу\\p{L}*|ищем|набира\\p{L}*|набор|приглаша\\p{L}*|возьм[её]м) (?:[\\p{L}\\d]+ ){0,3}?${ROLE}`,
  // Plural or counted: "Нужна девушка посидеть с ребенком" is a one-off hire.
  "‹нужн[ыо]? (?:\\d+ |\\p{L}+ ){0,2}(?:людей|люди|человек|ребят|девуш|парн|девочк|мальчик)",
  "‹(?:требу[ею]тся|набира(?:ю|ем|ют)›|набор (?:людей|сотрудник|персонал)|ищем (?:людей|сотрудник|человек|ребят|девуш|парн)|приглаша[ею]м (?:на работ|на подработ|людей))",
  "‹(?:side[ -]?(?:job|gig|hustle|income)|part[ -]?time|full[ -]?time|hiring|vacanc|earn|earning|income|need(?:ed)? (?:\\p{L}+ ){0,2}(?:people|workers|staff|helpers?)|looking for (?:\\p{L}+ ){0,2}(?:people|workers|staff))›",
  "‹(?:remote|online|easy|simple|home|daily|flexible|extra|paid) (?:[\\p{L}-]+ )?(?:jobs?|work|gigs?)›|‹(?:jobs?|work) (?:from home|online|remotely|opportunit\\p{L}*|offers?|available)›|‹(?:offering|offer you|we have) (?:a |some )?(?:jobs?|work)›",
  "‹(?:need|want|looking for) (?:a |some )?(?:[\\p{L}-]+ )?(?:jobs?|work)›",
);
const CUR = "(?:\\p{Sc}|руб\\p{L}*|р\\.|р›|usdt?|eur›\\.?|долл\\p{L}*|бакс\\p{L}*|грн|гривен\\p{L}*|тг|тенге|сум(?:ов|а|ы)?›|byn|dollars?›|bucks›|euros?›|евро›|евр›\\.?|злот\\p{L}*|фунт\\p{L}*|pln|gbp)";
const MULT = "(?:тыс\\p{L}*\\.?|т\\.|т›|k›|к›)";
// An amount needs a currency, a multiplier or at least three digits, so "1 day" or "2 раза" never count.
// Runs are bounded and start at a number's first digit, so long digit strings stay linear.
const AMOUNT = `(?<!\\d)(?:\\p{Sc}\\s?\\d[\\d\\s.,]{0,10}\\d|\\p{Sc}\\s?\\d|\\d[\\d.,]{0,8}\\s?${MULT}(?:\\s?${CUR})?|\\d[\\d\\s.,]{0,10}\\s?${CUR}|\\d{1,3}(?:[\\s.,]\\d{3}){1,3}|\\d{3,9})`;
// Cash needs a currency, so a count ("ежедневно 200 звонков", "weekly 500 words", "10к шагов") is no pay.
const CASH = `(?<!\\d)(?:\\p{Sc}\\s?\\d[\\d\\s.,]{0,10}\\d|\\p{Sc}\\s?\\d|\\d[\\d.,]{0,8}\\s?${MULT}\\s?${CUR}|\\d[\\d\\s.,]{0,10}\\s?${CUR})`;
const RANGE = `${AMOUNT}(?:\\s?[-–—]\\s?(?:${AMOUNT}|\\d{1,9}))?`;
// "800 евро еженедельно", "€800 weekly", "800 евро, выплаты еженедельно" (#561).
const PERIODIC = "(?:daily|weekly|monthly|ежедневно|еженедельно|ежемесячно)›";
// A payout word ("800 евро, выплаты еженедельно") follows cash only: after a bare number it counts payments ("200 оплат
// в день", "300 payments a day"), which is no pay.
const PAID = "(?:,?\\s(?:выплат\\p{L}*|оплат\\p{L}*|платим|paid|payouts?|payments?))";
const CASH_RANGE = `(?:${AMOUNT}\\s?[-–—]\\s?)?${CASH}|${CASH}\\s?[-–—]\\s?(?:${AMOUNT}|\\d{1,9})`;
const UNIT = "(?:день|сутки|смену|смена|час|неделю|нед|месяц|мес|выходн\\p{L}*|day|hour|hr|shift|week|wk|month|mo|weekend)›";
const EVERY = `(?:(?:в|за|/|per|a|an|each|every|каждый|каждую|каждое)\\s?)?${UNIT}`;
// "от 5 тысяч в день", "$100 a day", "300₽/час", "5-7к за смену", "в день от 5000".
const PAY = any(
  `${RANGE}\\s?${EVERY}`,
  `${RANGE}\\s?${PERIODIC}`,
  `(?:${CASH_RANGE})${PAID}\\s?(?:${EVERY}|${PERIODIC})`,
  `‹(?:в|за|per|a|каждый|каждую|every)\\s${UNIT}[^.!?]{0,12}?(?:от|from|до|up to)?\\s?${AMOUNT}`,
  // "еженедельно от 800 евро", "Еженедельный доход от 800 евро", "weekly from $500" (#561).
  `‹(?:daily|weekly|monthly|ежедневн\\p{L}*|еженедельн\\p{L}*|ежемесячн\\p{L}*)(?:\\s(?:доход|заработ\\p{L}*|зарплат\\p{L}*|оплат\\p{L}*|выплат\\p{L}*|income|pay|salary))?\\s?(?:(?:от|from|до|up to)\\s?)?${CASH}`,
);
const DM = any(
  "‹(?:в|во)\\s?(?:лс|л\\.\\s?с\\.?|личк\\p{L}*|личн\\p{L}*|директ|пм)(?![\\p{L}\\p{N}])",
  "‹(?:пиш(?:и|ите)|напиш(?:и|ите)|писать|стучи(?:те)?|обраща(?:йся|йтесь|ться)) (?:мне|сюда|нам)›",
  "‹(?:dm|pm|direct message|message me|text me|write (?:to )?me|contact me|inbox me|hit me up)›",
  // A handle or link is a contact only when introduced as one ("пиши - @…", "подробнее 👉 http…", "описание здесь👉 http…"),
  // so addressing someone or sharing an article is not a DM call.
  `‹(?:пиш|напиш|писать|контакт|связ|обращ|подробн|детал|описан|инф|звон|тел|ватсап|whatsapp|телеграм|тг|tg|сюда|тут|здесь|ниже|ссылк|переход|жми|details|info|contact|apply|join|write|message|text|dm|here|link)[^.!?]{0,20}?(?:@[a-z][a-z0-9_]{3,}|t\\.me/|wa\\.me/|https?://)`,
);
const DM_ALL = new RegExp(DM.source, "giu");
// A DM someone else sent the author is a report, not a call: "мне написали в лс", "в лс писали", "got a DM".
const DM_SENT = "пишут|пишет|писали|писал[аи]?|написал[аи]?|зовут|звали|позвали|зов[её]т|предлага[ею]т|предложил[аи]?|приглаша[ею]т|пригласил[аи]?|прислал[аи]?|скинул[аи]?|кидают";
// Adult content arrives in members' DMs uninvited, so more verbs report it: "Мне в личку порно шлют", "В лс порно скидывают",
// "Порно бот в лс постучался". They stay out of gig and trade offers, where "Резюме пришли в лс" is a call.
const ADULT_DM_SENT = `${DM_SENT}|кидает|кинул[аи]?|шл[юе]т|шл[её]т|скидыва[ею]т|присыла[ею]т|пришл[оа]|пришел|пришёл|прилета[ею]т|прилетел[аи]?|приход[яи]т|стуч[ия]тся|постучал(?:ся|ась|ись)|ломятся|лезут|спам\\p{L}*|отправил[аи]?|отправля[ею]т|получил[аи]?|получа[ею]т|рассыла[ею]т|кидал[аи]?|слал[аи]?|скидывал[аи]?|присылал[аи]?|(?<!‹и\\s)пришли(?!\\s(?:\\+|плюс|фото|мне|свои|сво[йеё]))|прилетело|texted|messaged|wrote|dm['’]?e?d|spamm\\p{L}*|slid`;
const dmReported = (sent: string, before = "", after = "") => ({
  before: re(`‹(?:${sent})›(?:\\s[\\p{L}-]+){0,2}\\s?$|‹(?:got|received|sent me)\\s(?:a |an |some |this |the |another )?$${before}`),
  after: re(`^\\s?(?:[\\p{L}-]+\\s){0,3}(?:${sent})›${after}`),
});
const DM_REPORTED = dmReported(DM_SENT);
// …and so does who sent it or getting it: "В лс порно от бота", "Got porn in DM from someone here", "I'm getting porn in DM".
const ADULT_DM_REPORTED = dmReported(ADULT_DM_SENT, "|‹(?:got|getting|received|receiving)(?:\\s[\\p{L}-]+){0,2}\\s?$",
  "|^\\s?(?:[\\p{L}-]+\\s){0,3}(?:от|from)\\s(?!(?:меня|нас|me|us)›)(?=\\p{L}|@|\\d+(?:-?(?:х|x|ти|ми|ех|ух|го)|\\+)?(?:\\s?[-–]\\s?\\d+)?\\s(?:[\\p{L}-]+\\s)?(?:бот|акк|аккаунт|номер|людей|человек|bots?›|accounts?›|numbers?›|people›|users?›|guys?›))");
// For adult content the author's own DMs or a bot sitting there are a report ("Porn bots in my DM", "У меня в лс порно бот",
// "Мне в лс порно бот", "Порно бот в личке")
// unless teased ("Free nudes in my DM 😏"); a gig or trade offer "у меня в лс" still calls.
const DM_OWN = re(`(?<!‹(?:come|slide|sliding|hop|jump|get)\\s)‹in(?:to)? my\\s$|‹у (?:меня|нас)\\s$|‹(?:ко )?(?:мне|нам)\\s$|(?<!‹(?:наш|мой|наши|мои)\\s)‹бот(?:ы|ов)?\\s$`);
// "Желающие пишут в лс" addresses readers: the verb is a call, not a report.
const WILLING = any("‹(?:желающ|заинтересован|интересующ|кому (?:интересно|надо|нужно)|кто (?:хочет|готов|заинтересован))");
function callsToDm(text: string, adult?: { teased: boolean }): boolean {
  const reported = adult ? ADULT_DM_REPORTED : DM_REPORTED;
  return [...text.matchAll(DM_ALL)].some((match) => {
    const end = match.index + match[0].length;
    const after = text.slice(end, end + 60);
    // "someone DM'd me" is a DM received.
    if (match[0].endsWith("dm") && /^'?d(?![\p{L}\p{N}])/u.test(after)) return false;
    const start = Math.max(0, ...[".", "!", "?", "\n", ",", ":", ";"].map((mark) => text.lastIndexOf(mark, match.index - 1) + 1));
    const before = text.slice(Math.max(start, match.index - 40), match.index);
    return WILLING.test(before)
      || !reported.before.test(before) && (!adult || adult.teased || !DM_OWN.test(before)) && !reported.after.test(after);
  });
}
// The author is the one looking for work, not offering it. People sought ("Ищу людей на подработку",
// "Ищем на работу курьеров", "Ищем студентов для подработки") recruit.
const SOUGHT = `(?:людей|люди|человек|ребят|девуш|парн|команд|желающ|студент|школьник|подрост|молод[её]ж|${ROLE.slice(3)}`;
// Someone the work is for is no one sought: "Ищем для подростка подработку".
const SEEKS = `(?:(?:для [\\p{L}-]+|(?!${SOUGHT})\\p{L}+) ){0,2}(?<!‹(?:на|в|для) )`;
// Seekers, for themselves or someone close: "Сын ищет подработку", "Ищем подработку для сына", "Двое парней ищут подработку",
// but not a generic crowd ("Студенты ищут подработку!", "Люди годами ищут…"), an ad's opener.
// It is told, never asked ("Ваш ребенок ищет подработку?"), and not of readers ("Кто из вас ищет…", "Ваш ребенок
// ищет подработку. Мы платим…") or crowds ("Студенты часто ищут…", "Каждая мама в декрете ищет…"), so it is judged
// per sentence, and an employer's voice in the message ("Мы платим", "У нас 5000 в день") makes it an ad's opener.
// "Ищем место для тебя" offers one.
const SEEKS_FOR = any(`(?<!‹(?:кто(?:-то|-нибудь|-либо)?|если|котор\\p{L}*|ваш\\p{L}*|тво[йяеи]\\p{L}*|кажд\\p{L}*|люб(?:ой|ая|ое|ые)|многие)\\s(?:\\p{L}+\\s){0,3})‹(?:ищет|ищем|(?<!‹(?:все|люди|народ|студенты|школьники|подростки|мамы|мамочки|пенсионеры|молод[её]жь|тысячи|большинство|часто|обычно|постоянно|годами|вечно|всегда)\\s(?:\\p{L}+\\s){0,3})ищут) ${SEEKS}(?:подработк|работу›|ваканси|заработ|место›(?! для (?:тебя|вас|всех|каждого|каждой)›))`);
// Only stated pay ("Мы платим 5000", "У нас от 5000 в день") or a recruiting verb: "платим ипотеку" or "у нас 3 детей" is a family's story.
const EMPLOYER = any(`‹(?:мы )?(?:платим|выплачиваем|предлагаем)(?: (?:от|до|по))? ${AMOUNT}|‹у нас (?:(?:от|до|по) )?(?:${AMOUNT}|оплата›|зп›)`,
  "‹(?:набира(?:ем|ю)›|требу[ею]тся›|зарабатывай(?:те)? с нами|присоединяй)");
const SEEKER = any(`‹ищу ${SEEKS}(?:подработ|работ|вакан|заработ|место)`,
  "‹(?:в поисках (?:\\p{L}+ )?(?:подработ|работ)|в поиске (?:\\p{L}+ )?(?:подработ|работ)|возьмусь за|(?<!(?:кто|если|тот|те)\\s)готова? (?:на любую )?работ)",
  "‹(?:кто (?:может|сможет|готов) (?:\\p{L}+ )?предложить|предложите (?:мне )?(?:\\p{L}+ )?(?:подработ|работ|вариант)|рассмотрю (?:\\p{L}+ )?(?:предложени|вариант)|(?:меня|мне) (?:устроит|устраивает|подойд[её]т)›|рассмотрю (?:вс[её]|все варианты)(?=\\s?(?:[,.!?\\n]|$))|могу (?:работать )?(?:за |от )?\\d[\\d\\s.,]{0,8}(?:\\s?(?:к|тыс\\p{L}*|р|руб\\p{L}*))?\\s?(?:в|за) (?:день|час|смену|сутки)›)",
  "‹(?:(?:looking|searching) for (?:[\\p{L}-]+ ){0,3}(?:job|work|gig)|available for (?:[\\p{L}-]+ ){0,2}(?:work|jobs?|gigs?|hire|projects?)|open to (?:[\\p{L}-]+ ){0,2}(?:work|jobs?|offers|opportunit\\p{L}*)|seeking (?:a |some )?(?:[\\p{L}-]+ )?(?:job|work)|hire me)›",
  // "Student here, $15/hour, DM me" introduces the author; "Any student here can earn…" addresses readers.
  "(?:^|[.!?\\n,]\\s?)(?:i'?m a |i am a )?(?:student|graduate|mom|mum|dad|teen|teenager|freelancer) here›(?!\\s?\\?)",
);
// "Нужна подработка", "need a job" stated by the author seeks work; asked ("Нужна подработка?") or said of
// readers ("кому нужна работа") it recruits.
// "Хочу подработку", "Готов на подработку", "Подработку ищу" too, but not "Хочу предложить подработку".
// "Хочу найти подработку", "Нуждаюсь в подработке", "Интересует подработка" too, but not "Кого интересует подработка".
const NEEDS_WORK = any("(?<!(?:кому|кого|если|кто|тем|вам|вас|тебе|тебя|всем)\\s)‹(?:"
    + "(?:(?:хочу|хотим|хочет|хотят) (?:найти|получить)|нужда(?:юсь|емся|ется|ются) в"
    // "Интересует подработка! …" exclaims an offer.
    + "|интересу(?:ет|ют)(?![^,.!?\\n—–-]{0,60}!)"
    + ") (?:\\p{L}+ )?(?:подработ|работ(?!ник|ниц))(?!\\p{L}*\\s?[—–-]\\s?(?:пиш|напиш|обращ|звон|в лс|в личк))|(?:очень|срочно) нужн[аы] (?:мне )?(?:\\p{L}+ )?(?:подработ|работ(?!ник|ниц))|нужн[аы] (?:мне )?(?:очень |срочно )?(?:\\p{L}+ )?(?:подработ|работ(?!ник|ниц))"
    // "Нужна подработка — пиши в лс" is a conditional call: need work? write me. "Срочно нужна работа — …" pleads.
    + "(?!\\p{L}*\\s?[—–-]\\s?(?:пиш|напиш|обращ|звон|в лс|в личк))"
    + "|(?:очень |срочно )?хочу (?:\\p{L}+(?:ую|юю) )?(?:подработ|работ)|готова? (?:на|к) (?:\\p{L}+ )?(?:подработ|работ)|рассмотрю (?:\\p{L}+ )?(?:подработ|работ)"
    + "|(?:подработ|работ)\\p{L}* (?:\\p{L}+ )?ищу›"
    // "Возьму любую подработку" seeks; "Возьму на работу" and "возьмём" hire.
    + "|возьму (?:(?!на›|в›)\\p{L}+ )?(?:подработк|работу›)"
    // "Подработка нужна срочно" seeks; "Подработка нужна всем" and "Подработка нужна — пиши" call.
    + "|(?:подработк[аи]|работа) (?:очень |срочно |мне )?нужн[аы]›(?! (?:всем|каждому|тем|вам|тебе|многим|людям|студентам|школьникам|мамам|именно (?:тебе|вам))›)(?!\\s?[—–-]\\s?(?:пиш|напиш|обращ|звон|в лс|в личк)))",
  "(?<!(?:who|if|you|anyone)\\s)‹(?:i )?(?:really |urgently )?need (?:a |some )?(?:[\\p{L}-]+ )?(?:job|work)›");
// "Есть хорошая работа для мужа?", "Может есть подработка для студентки?" ask for work.
// "Есть желание подработать?" recruits: the work asked for must be a noun.
const ASKS_FOR_WORK = any("‹(?:есть|найд[её]тся|найдутся|будет)(?: ли)?(?: у кого(?:-нибудь|-то)?)? (?:(?!желани|врем|возможност|мысл|сил)[\\p{L}-]+ )?(?:подработк\\p{L}*|работ[аыу]|ваканси\\p{L}*)›",
  "‹(?:is )?(?:anyone|anybody|someone|somebody)(?: here)? hiring›");
// "Если у кого-то есть работа для студента — пишите" hopes for one. Asked, it is ASKS_FOR_WORK's to judge, since an
// ad may answer it ("Может есть работа для студентов? Конечно!").
const HOPES = any("‹(?:если|вдруг|может),?(?: у (?:кого(?:-то|-нибудь|-либо)?|вас|тебя))? (?:есть|найд[её]тся|найдутся|будет) (?:(?!желани|врем|возможност|мысл|сил)[\\p{L}-]+ )?(?:подработк\\p{L}*|работ[аыу]|ваканси\\p{L}*)›(?! для (?:тебя|вас|всех(?! нас)|каждого|тех))");
// An ad answers its own question ("Есть работа? Есть! …", "Есть подработка для студентов? Да! …", "Anyone hiring? We are!").
const ANSWERED = any("^\\s?[—–-]?\\s?(?:да,? |конечно,? )?(?:есть|найд[её]тся|найдутся|будет|будут)\\s?(?:[!.,]|$)",
  "^\\s?(?:yes,? )?(?:we are|we're|we do|i am|i do)›");
// …but a seeker's own "Да, очень нужно" or "Конечно, любая подойдёт" is no answer.
// "Да, любая!" and "Да, готовы взять сразу!" are an ad's answer.
const SEEKER_YES = any("^\\s?(?:да|конечно|ага)[,!.]?\\s?(?:(?:очень |срочно |хоть )?(?:нужн|надо|подойд|хоть|какая)|люб\\p{L}* (?:подойд|устро)|готова? (?:на |к )?(?:\\p{L}+ )?работ)");
// "Возьмут на работу даже без опыта", "Берут на работу курьеров" promise a job. Asked ("Берут на работу без
// опыта?"), negated or said of someone ("Сына берут…", "Кто возьмёт…") it is a member's situation.
// Not said of a person ("Племянника берут…", "Нас не берут…", "Кто возьмёт…") or as hearsay ("Говорят, в Магнит берут…").
const PERSON = "(?:кто|не|меня|нас|их|его|е[её]|сына|сыночка|дочь|дочк\\p{L}*|внук\\p{L}*|внучк\\p{L}*|племянни\\p{L}*|мужа|жену|брата|сестру|маму|папу|подруг\\p{L}*|друга|друзей|знаком\\p{L}*|сосед\\p{L}*|ребенка|детей|девушку|парня|племяш\\p{L}*|т[её]т\\p{L}*|дяд\\p{L}*|бабушк\\p{L}*|дедушк\\p{L}*)";
// "Мою девушку берут…", "Нашего сына берут…", but not "В нашу компанию берут…".
const POSSESSIVE = "(?:мою|моего|моих|мой|нашу|нашего|наших|свою|своего|своих|твою|твоего)";
const HIRES = re(`(?<!${PERSON}\\s)(?<!(?<!(?:в|во|к|на)\\s)${POSSESSIVE}\\s(?:\\p{L}+\\s)?)‹(?:возьмут|примут|берут|принимают|устроят) (?:[\\p{L}\\d+-]+ ){0,2}?на (?:[\\p{L}-]+ )?работу›`, "giu");
// Reported speech: "Подруга сказала, что берут…", "Пишут, что берут…", "По слухам, берут…".
const HEARSAY = any("‹(?:говорят|говорили|слышал[аи]?|вроде|сказал[аи]?|рассказал[аи]?|читал[аи]?|пишут|узнал[аи]?|по слухам|якобы)›");
const hires = (text: string) => sentences(text).some((part) => !isQuestion(part)
  && [...part.matchAll(HIRES)].some((match) => !HEARSAY.test(part.slice(0, match.index))));

function seeksWork(text: string): boolean {
  if (SEEKER.test(text)) return true;
  const parts = sentences(text);
  return parts.some((part, i) => isQuestion(part)
    ? ASKS_FOR_WORK.test(part) && (!AFFIRM.test(parts[i + 1] ?? "") && !ANSWERED.test(parts[i + 1] ?? "") || SEEKER_YES.test(parts[i + 1] ?? ""))
    : NEEDS_WORK.test(part) || HOPES.test(part) || SEEKS_FOR.test(part) && !EMPLOYER.test(text));
}
// Talk about the author's own job ("работаю курьером, получаю 4000 в день", "I work part time and earn
// $20 per hour"), unless the message also recruits ("нужны люди в команду", "with this side job").
// A friend's or relative's job is told the same way: "Знакомая работает из дома за 1500 евро в месяц" (#561).
const OWN_JOB = any("‹(?:работаю|подрабатываю|зарабатываю|заработал[аи]?|подзаработал[аи]?|получаю)›",
  "‹i(?: also| currently| now| just)? (?:work|earn|make|worked|earned|made)›", "‹i'?m (?:working|earning|making)›",
  "‹(?:знаком(?:ая|ый|ые)|подруг[аи]|друг|друзья|муж|жена|сестра|брат|сосед(?:ка)?|коллег[аи]) (?:\\p{L}+ )?(?:работа(?:ет|ют)|подрабатыва(?:ет|ют)|зарабатыва(?:ет|ют)|получа(?:ет|ют))›");
// Where the author looked for vacancies ("вакансии ищу тут", "вакансии смотрела здесь") tells their own story, not a hire.
const SOUGHT_VACANCIES = re("‹ваканси\\p{L}* (?:ищу|искал\\p{L}*|смотрю|смотрел\\p{L}*|нашл\\p{L}*|нашёл|нашел)›", "giu");
const ownJob = (text: string) => OWN_JOB.test(text) && !RECRUITS.test(text.replace(SOUGHT_VACANCIES, " "));
const RECRUITS = any("‹(?:подработ|ваканси|сотрудник|персонал|требу[ею]тся|набира[ею]м|набор›|ищем|приглаша[ею]м|в команд|научу|обучу|обучение|кому интересно|хоч(?:ешь|ете|ет) (?:так же|также|тоже))",
  "‹нужн[ыао]? (?:\\d+ |\\p{L}+ ){0,2}(?:людей|люди|человек|ребят|девуш|парн)",
  "‹(?:side[ -]?(?:job|gig|hustle|income)|hiring|vacanc|join|team|teach you|show you|opportunit|need(?:ed)? (?:\\p{L}+ ){0,2}people|looking for (?:\\p{L}+ ){0,2}(?:people|workers|staff))");

// --- Bot testimonial: first-person "I took/tried/passed a test in @…bot", then an outcome. ---
const BOT = "(?:@[a-z][a-z0-9_]*bot|t\\.me/[a-z][a-z0-9_]*bot)›";
const EXPERIENCE = "(?:прош(?:ла|[её]л)|проходил[аи]?|попробовал[аи]?|пробовал[аи]?|сделал[аи]?|воспользовал(?:ся|ась|ись)|обратил(?:ся|ась)|took|tried|passed|did|used|completed|went through)";
// The handle follows the experience within one clause: "прошла тест в @…bot".
const TESTIMONIAL = re(`‹${EXPERIENCE}›[^.!?\\n]{0,40}?${BOT}`, "giu");
// A self-assessment, which is what these bots sell. Neutral tool tips ("сделал опрос в @PollBot, помог",
// "used @QuizBot to make a quiz for my class") never match: a test or quiz counts only when the author
// took it ("прошла тест", "tried the quiz") or it was about themselves ("о себе", "about myself").
// Psychology and fortune-telling terms count on their own. Everyday words ("стресс", "эмоции", "терапевт"
// the GP, "удостоверение личности") don't: they turn up in tool tips too.
const PSYCH = any("‹(?:психолог|психотерап|психотип|тревожност|депресси|выгоран|самооценк|личностн|тип личности|гадани|расклад|таро›|тарол|гороскоп|натальн|астролог|нумеролог)",
  "‹(?:psycholog|psychotherap|therapy›|therapist|counsel|anxiety|depression|burnout|self-esteem|personality|tarot|horoscope|astrolog|numerolog)");
// Nouns only: "to test my code" is a tool tip, not an assessment.
const TEST_NOUN = "(?:тест(?:а|у|ом|ы|ов|е)?›|опрос|квиз|анкет|диагностик|(?<!to\\s)tests?›|quiz|survey|questionnaire|assessment|diagnos)";
// Taking a test is past and personal; making one ("сделала тест для учеников", "did a survey for my class",
// "so my students could take a quiz") is a tool.
const TOOK_TEST = any(`‹(?:прош(?:ла|[её]л|ли)|проходил[аи]?|сдал[аи]?|(?:по)?пробовал[аи]?|took|passed|completed|went through|tried)›\\s(?:[\\p{L}'’-]+\\s){0,2}?‹${TEST_NOUN}`);
const SELF_TEST = any(`‹${TEST_NOUN}[^]{0,80}?‹(?:о себе|про себя|в себе|about (?:me|myself)›)`);
const assessment = (text: string) => PSYCH.test(text) || TOOK_TEST.test(text) || SELF_TEST.test(text);
// What the author learned or how it helped, after the handle.
const OUTCOME = re("(?<!(?:не|ни|not|never|didn'?t|hasn'?t|wasn'?t)\\s)(?:" + ["‹(?:узнал|понял|осознал|разобрал|помог|изменил|стало (?:легче|проще|лучше)|открыл|рекоменд|советую)",
  "‹(?:realiz|learn|understood|helped|changed|figured|discovered|recommend|life[- ]changing)"].join("|") + ")");
// "Да" is a yes on its own ("Да!", "Да, очень", "да, ни разу не пожалела", "да не то слово"), but
// "да нет", "да не особо", "да нисколько" and "да, не очень" or "да, но не особо" are a no.
const AFFIRM = any("^\\s?(?:да(?:[.!]|$|,\\s(?!не›|нет›|но›|ни (?:капли|чуть)›|нисколько|ничуть)|\\sне то слово|\\s(?:очень|ещ[её]|реально|правда|сильно|конечно)›)|(?:ага|конечно|ещ[её] как|yes|yep|of course|absolutely|definitely)›)");
// The clause before the verb names nobody else: "кто-нибудь проходил…", "ты пробовала…" ask or report.
const OTHER_SUBJECT = any("‹(?:кто|кто-то|кто-нибудь|кто-либо|ты|вы|тебе|вам|anyone|anybody|someone|somebody|you|has|have|did|does|do)›");
// Answering someone's request or continuing a discussion is not an unsolicited plug.
const ADDRESSED = any("‹(?:ты|вы|you) (?:\\p{L}+ ){0,2}(?:просил|спрашивал|интересовал|asked|wanted)",
  "‹(?:в ответ на|отвечаю|по (?:твоей|вашей) просьбе|продолжая|к нашему обсуждению|since you asked|as you asked|to answer your|replying to)");

// A reply to (or a quote of) another member's request answers that request, which
// is how requested job answers and bot recommendations arrive. A reply to an
// unrelated message, a channel post, the author's own message, a forum-topic root
// or an external source with no text grants nothing.
const REQUEST = any("\\?", "‹(?:подскаж|посовету|порекоменд|кто (?:знает|может)|есть (?:ли |у )?кого|есть ли|ищу|ищем|нужен|нужна|нужны|нужно|где (?:найти|можно|взять)|как (?:найти|можно))",
  // "Хочу подработать", "Дайте подработку", "Возьмусь за любую работу" ask for work with no "ищу" or "?". Every
  // rule reads this, so "Хочу заработать", "Не хочу работать" and "Возьму на работу курьера" must not count.
  "(?<!‹не )‹(?:(?:хочу|хотим|дайте|предложите|возьму|возьмусь за|готова? на) (?:мне |найти )?(?:[\\p{L}-]+(?:ую|нибудь) )?(?:под ?работк[уи]|работу)›|(?:хочу|хотим|готова?) (?:сегодня |срочно )?под ?работать›)",
  "‹(?:need|looking for|recommend|suggest|anyone|anybody|where can|how (?:do|can)|which bot)");
// The request must be on the rule's topic too: any chat question is no invitation to an ad.
const BOT_TOPIC = any("‹(?:бот|тест|опрос|квиз|психолог)", "‹(?:bots?›|tests?›|quiz|therap|counsel)", "@[a-z][a-z0-9_]*bot›");
// An ordinary question about work or pay invites a member's honest answer with its rate and a DM offer:
// "Кто-нибудь подрабатывал на складе? Сколько там платят?", "Кто работал в Ленте на выкладке?".
// Pay words are listed whole, so "платье" or "платформа" stays off topic. "работает" counts only of a person
// ("Кто-нибудь работает на Озоне?"), so "Магазин работает сегодня?" and "Does the elevator work?" don't, nor do
// "Can I pay by card?" or "Когда смена расписания?". Close calls still count ("Где работает банкомат?",
// "Где оплата за газ?"): the request must come from another member, and spam replies to members are rare.
const WORK_TOPIC = any("‹(?:подраб|шабашк|(?:под)?зараб|работ(?!ает›|ают›)|зарплат|зп›|ваканс|трудоустр|трудил|устр(?:ои|аива)\\p{L}*с[яь]›|ставк|оклад|смен(?:у|ы|ам|ах|ами)›)",
  "‹(?:кто(?:-\\p{L}+)?|где) (?:\\p{L}+ ){0,2}?работа(?:ет|ют)›|‹работа(?:ет|ют) кто›",
  "‹(?:за|о|до|вы)?плат(?:ят|ит|или|ил[аи]?|ишь|ите|ать|а|у|ы|ой|е|ами)›|‹плотят›|‹сколько (?:\\p{L}+ ){0,3}?(?:получа|дают)",
  "‹(?:jobs?|hiring|hired|salary|salaries|wages?|shifts?|worked|working)›",
  "‹(?:you|anyone|anybody|someone|somebody|who|they|people) (?:\\p{L}+ ){0,2}?works?›",
  "‹how much (?:[\\p{L}']+ ){0,3}?(?:pay|pays|paid|earn|earns|make|makes)›|‹what (?:[\\p{L}']+ ){0,3}?(?:pay|pays|earn|earns)›|‹the pay›");
function answersRequest(message: ModerationMessage, topic: (text: string) => boolean): boolean {
  return (message.preview ?? []).some((item) => {
    if (item.sourceKind === "channel" || item.sourceAuthor === "same_author" || !item.text?.trim()) return false;
    const source = promoText(item.text);
    return REQUEST.test(source) && topic(source);
  });
}
// The sentence that states the pay ends in "?": "…платят 5000 в день, а у тебя?".
function asksAboutPay(text: string): boolean {
  const pay = PAY.exec(text);
  return pay !== null && /^[^.!?\n]*\?/u.test(text.slice(pay.index));
}

// A sentence whose closing punctuation holds a "?" ("?", "?!", "?..") asks.
const isQuestion = (sentence: string) => /\?[.!?\s]*$/u.test(sentence);
const sentences = (text: string) => text.split(/(?<=[.!?\n])(?![.!?\n])/u);

// Asking whether an offer is real or for advice on it: "это нормальная подработка?", "Legit?".
// Recruiting questions ("Кто готов?", "Интересно?", "Нужна подработка?") ask nothing of the kind.
const DOUBT = any("‹это (?:[\\p{L}-]+ ){0,2}?(?:нормальн|норм›|правд|реальн|законн|безопасн|честн|ок›|окей)",
  "‹(?:правда|реально|нормально|серь[её]зно|законно|честно|норм) (?:ли|или)›", "‹(?:правда|реально|серь[её]зно|норм)\\s?\\?",
  "‹кто(?:-нибудь|-то|-либо)? (?:знает|сталкивал|слышал|в курсе)", "‹(?:подскаж|посовету|стоит ли|верить›|доверя|что (?:скажете|думаете)|как (?:думаете|считаете))",
  // English doubt words count as the predicate ("Legit?", "Is it a scam?"), never as an ad's adjective ("real money?").
  "‹(?:legit|legitimate|real|safe|trustworthy|a scam)\\s?\\?", "‹(?:is|are) (?:this|that|it|these|they) (?:[\\p{L}-]+ ){0,2}(?:ok|okay|normal|true|for real|legit|real|safe|a scam)›",
  "‹(?:anyone|anybody|someone|somebody) (?:know|knows|heard)›", "‹(?:should i|what do you think|thoughts›)");
// The doubt is the author's own unless the ad answers it ("Это реально? Да! …").
function doubtsTheOffer(text: string): boolean {
  const parts = sentences(text);
  return parts.some((part, i) => isQuestion(part) && DOUBT.test(part) && !AFFIRM.test(parts[i + 1] ?? ""));
}

// --- P2P crypto trade ask (#142): a buy/sell intent for a crypto asset + a deal cue. ---
// A token that is also a common word ("5 ton truck", "TRX тренажер", "эфир на радио", "Solana beach towel") is the asset only
// before the end of a clause, an amount, a connector, a network, terms, a trade verb or a call; a connector may not lead to media.
const AMBIGUOUS_NEXT = "(?=\\s?(?:[.,!?;:)/&+—–\\n-]|$)|\\s(?:\\d|\\p{Sc}"
  + "|(?:на|в|за|по|у|с|и|или|через|from|for|at|to|into|in|on|via|and|or)\\s(?!(?:[\\p{L}-]+\\s)?(?:радио|тв›|телевид|телеканал|реклам|ютуб|youtube|стрим|канал))"
  + "|(?:срочно|быстро|дешево|дешевле|дорого|недорого|выгодн|налич|нал›|кэш|cash|крупн|больш|много|лично|моментальн|мгновенн|instant|right now|tonight|при встреч|от \\d|до \\d|без (?:комисс|накрут|посредник|переплат|kyc|верифик)|with (?:no|zero|low)›|no fees?›|ниже|выше|оптом|любы\\p{L}*|любой|сегодня|сейчас|bulk|cheap|fast|quick|below|above|any›|today|now|asap|sol›|coins?›|монет|токен|tokens?›|network|сет[ьи]›|trc|erc|bep"
  + "|кто|куп|прод|обмен|поменя|меня|скуп|выкуп|sell|buy|wtb|wts|exchang|swap|договор|торг|пиш|напиш|отпиш|стучи|маякни|dm›|pm›|write|text|message|msg|contact|hmu|inbox)))";
// Lookalikes fold first, so "уcдт" with a Latin c is "усдт"; "юстд" is a common transposition.
const ASSET = "‹(?:(?:u|ю|у)(?:s|с|\\$)(?:d|д)(?:t|т)\\p{L}{0,4}|(?:u|ю|у)(?:s|с)(?:t|т)(?:d|д)|(?:ю|у)сд(?:э|е)|usdc|(?:ю|у)сдц|тезер\\p{L}*|тетер\\p{L}*|tether"
  + "|крипт(?:а|ы|у|е|ой|ою|о|о(?:валют|актив|монет)\\p{L}*)|crypto(?:s|currenc\\p{L}*)?|стейбл\\p{L}*|stable ?coins?|btc|биткоин(?:а|у|ом|е|ы|ов|ами)?|биткойн(?:а|у|ом|е|ы|ов|ами)?"
  + "|битк(?:а|у|ом|и|ов|ами)?|биток|bitcoins?|eth|ethereum|эфириум(?:а|у|ом|е)?|toncoin|тонкоин(?:а|у|ом|ы|ов)?|bnb|ltc|litecoin|xmr|monero"
  + `|(?:эфир(?:а|у|ом)?|(?<!‹a )ton|trx|tron|solana)›${AMBIGUOUS_NEXT})›`
  // Crypto-themed goods are no asset, hyphenated or not: "криптокошелёк", "биткоин-кошелёк", "BTC майнер", "crypto wallet Ledger";
  // a network or fiat pair still is ("USDT-TRC20").
  + "(?!-(?!(?:trc|erc|bep|ton|usdt|usd|rub|руб)\\p{L}*\\p{N}*›)\\p{L})(?!\\s(?:(?:кошел|wallet)(?![\\p{L}\\s-]{0,4}(?:в|на|to|-)\\s?(?:кошел|wallet))|майнер|майнинг|асик|ферм|miner|mining|rigs?›|asics?›))";
const ASSETS = re(ASSET);
const TRADE_INF = "(?:продать|купить|обменять|поменять|выкупить|отдать)";
const TRADE_3RD = "(?:прода[её]т|продаст|продают|купит|покупает|покупают|скупает|обменяет|обменяют|обменивает|поменяет|поменяют|меняет|меняют|отдаст)";
const SOMEONE = "(?:-(?:нибудь|то|либо)| (?:нибудь|то))?";
// Someone sought to trade with: "есть кто продаёт", "продаст кто-нибудь", "есть желающие продать", "у кого есть",
// "есть продавцы", "anyone selling", "who has USDT for sale". Venue questions ("кто знает, где купить") ask where, not who.
const ASK = re(`‹кто${SOMEONE}(?: (?!(?:где|как|куда|откуда)›)[\\p{L}-]+){0,3}? (?:${TRADE_3RD}|${TRADE_INF})›|‹${TRADE_3RD} (?:ли )?кто${SOMEONE}›`
  + `|‹(?:есть )?желающи\\p{L}* (?:[\\p{L}-]+ )?${TRADE_INF}›`
  + `|‹у кого (?:[\\p{L}-]+ ){0,2}?(?:${TRADE_INF}|${TRADE_3RD})›|‹у кого (?:[\\p{L}-]+ ){0,3}?на (?:продажу|обмен)›`
  + "|‹(?:anyone|anybody|someone|somebody|who|who['’]s)(?: here)?(?: (?:can|could|will|would|wants? to|willing to|is|who|that|interested in))?(?: (?:want|wanna|like) to)? (?:sells?|selling|buys?|buying|exchanges?|exchanging|swaps?|swapping)›"
  + "|‹(?:anyone|anybody|someone|somebody|who)(?: here)? (?:has|have|got) (?:[\\p{L}\\p{N}]+ ){0,3}?(?:for sale|to sell|to spare)›"
  + "|‹looking for (?:someone|somebody|a person|a trader) to (?:sell|buy|exchange|swap)›"
  + "|‹(?:ищу|ищем|нужен|нужны|есть|looking for|need|any) (?:[\\p{L}-]+ )?(?:продав\\p{L}*|покупател\\p{L}*|обменник\\p{L}*|sellers?|buyers?)");
// The author's own offer, in a classified's words: "куплю", "скупаем", "могу продать", "WTB", "will buy", "we buy".
const OFFER = re("‹(?:куплю|покупаю|скупаю|скуплю|выкуплю|выкупаю|продам|продаю|обменяю|обмениваю|поменяю|меняю|купим|покупаем|скупаем|продадим|прода[её]м|обменяем|обмениваем|меняем|wtb|wts)›"
  + `|‹(?:могу|можем|готов[аы]?) (?:[\\p{L}-]+ )?${TRADE_INF}›`
  + "|‹(?:i|we)(?:['’]ll| will| can)? (?:buy|sell|exchange|swap)›|‹(?:i['’]?m|we['’]?re|i am|we are) (?:buying|selling|exchanging)›|‹will (?:buy|sell|exchange)›"
  // A broker introducing themselves: "USDT buyer available", "P2P USDT trader here", "Bulk USDT seller here".
  + "|‹(?:buyers?|sellers?|traders?|exchangers?|dealers?) (?:here|available)›");
// A classified's header opens a sentence that asks nothing: "Обмен USDT", "Продажа крипты", "Buying USDT" (not news inside
// a sentence, "Сбер запустит продажу BTC", nor a question, "Продажа USDT облагается налогом?").
const HEADER_OFFER = re("(?:^|[.!?\\n])\\s?(?:обмен(?:ник)?|продажа|покупка|скупка|buying|selling|buy|sell|exchange|swap)›");
// The author's wish, which takes a DM call to be an ad: "хочу продать", "нужен юсдт", "интересует USDT", "looking to sell".
const WANT = re(`‹(?:хочу|хотим|хотел\\p{L}{0,2} бы|нужно|надо|нужн[ао]|желаю) (?:[\\p{L}-]+ )?${TRADE_INF}›|‹(?:нуж(?:ен|на|ны|но)|ищу|ищем|интересует|need|want)›`
  + "|‹(?:i|we) (?:want to|wanna|need to|would like to|['’]d like to|am looking to|['’]m looking to|are looking to|['’]re looking to) (?:buy|sell|exchange|swap)›|‹(?:looking|ready) to (?:buy|sell|exchange|swap)›");
// Who has the asset is a trade ask only with a deal cue of the author's own: a trade ("Есть у кого лишние usdt? Куплю…"), a price,
// cash or negotiation ("есть у кого усдт? Напишите, договоримся"). "У кого есть крипта на Binance? Напишите, нужен совет по
// налогам" and "Anyone have USDT on Binance? Can't sell it, DM me" are support questions.
const HAS = re("‹(?:у кого (?:есть|найд[её]тся|будет)|есть (?:ли )?у кого|(?:anyone|anybody|who)(?: here)? (?:has|have|got))›");
const HAS_ALL = new RegExp(HAS.source, "giu");
const ASK_ALL = new RegExp(ASK.source, "giu");
const OWN_TRADE = re("‹(?:куплю|покупаю|возьму|заберу|выкуплю|продам|продаю|обменяю|поменяю|меняю|оплачу|плачу|заплачу(?! за)|(?:i|i['’]ll|i will|will) (?:buy|pay)|buying|paying|wtb|(?:need|нужн[оаы]?|нужен) \\d)");
const HAS_DEAL = re("‹(?:договор(?:имся|иться)|торг›|жду (?:ваших )?предложени|negotiable|let['’]?s deal|(?:обсудим|let['’]?s talk)\\s?(?:[.!,)]|$)|наличн\\p{L}*|налик\\p{L}*|наличк\\p{L}*|нал›|кэш(?!б[эе]к)|cash›(?!\\s?out))");
// A cue inside a where/how question asks about it: "У кого есть usdt на Bybit? Как вывести в наличные? Напишите в лс".
const hasDeal = (text: string) => sentences(text).some((part) => !(isQuestion(part) && VENUE_QUESTION.test(part))
  && (OWN_TRADE.test(part) || RATE.test(part) || HAS_DEAL.test(part)));
const OFFER_ALL = new RegExp(OFFER.source, "giu");
const HEADER_OFFER_ALL = new RegExp(HEADER_OFFER.source, "giu");
const WANT_ALL = new RegExp(WANT.source, "giu");
const NOT_OWN = re("‹(?:не|ни|not|never|won['’]?t|don['’]?t|didn['’]?t|can['’]?t|cannot)\\s(?:[\\p{L}-]+\\s)?$");
const VENUE = re("‹(?:где|как|куда|откуда|через что|на как\\p{L}+|в как\\p{L}+|where|how|which [\\p{L}-]+)\\s(?:[\\p{L}-]+\\s){0,3}?$");
// The author's own trade in market talk is hedged: "куплю биток, если упадёт", "I'd rather buy BTC on the dip", "куплю позже".
// "если интересно", "если что", "если у кого есть", "когда удобно" and "if interested" call readers instead.
const HEDGE = any("‹(?:(?:если|if)(?! (?:что|у кого|удобно|интерес|нужн|надо|кому|кто|вам|тебе|есть|прода|купите|обменяете|interested|you|needed|anyone|someone|any))|когда(?! (?:удобно|угодно|(?:будет )?(?:нужно|надо)))|(?<!хотел\\p{L}{0,2} )бы"
  + "|наверное|думаю|может быть|просадк\\p{L}*|подешевеет|упад[её]т|позже|потом|when(?! (?:ready|convenient|you))|would|rather|maybe|probably|dips?|think|wait|later)›");
// Market timing makes buying an investment, not a trade with a member: "Anyone buying BTC on this dip?", "Кто покупает TON на
// этих уровнях?".
const MARKET = any("‹(?:dips?|просадк\\p{L}*|уровн\\p{L}*|levels?|хаях|лоях|highs|lows|на (?:падении|росте|коррекции)|коррекци\\p{L}*|pump\\p{L}*|dump\\p{L}*|памп\\p{L}*|дамп\\p{L}*|hodl\\p{L}*|холд\\p{L}*|bull\\p{L}*|bear\\p{L}*|бычк\\p{L}*|медвеж\\p{L}*)›");
// Where, how or which, asked: "Хочу купить 500 usdt. Где это лучше сделать?", "Кто меняет usdt на p2p — какие банки не блокируют?".
const VENUE_QUESTION = any("‹(?:где|куда|откуда|как|каком|какой|какая|какую|какие|каким|сколько|почему|зачем|что делать|where|how|which|what|why)›");
const ADVICE = any("‹(?:подскажите|посоветуйте|порекомендуйте|подскажи|посоветуй|нужен совет|нужна помощь|нужна подсказка|advise|recommend|suggest|any tips|advice)›|‹which (?:exchange|platform|app|service|site|bank)");
// The asset is what is traded, right after the verb with only amounts, fiat, owners and connectors between ("куплю USDT TRC20",
// "кто купит у меня 300 usdt", "обменяю лиры на USDT", "exchange my 2.4k$ in bank to crypto"), or just before it ("USDT куплю").
// Goods priced or paid in crypto ("Продам iPhone за 450 usdt", "Меняю iPhone на usdt") and crypto-themed goods ("Продам курс
// по крипте") are no trade. Each word is checked on its own, so a long run of digits or underscores stays linear.
const GAP_WORD = re("^(?:[/&+⇄↔→-]|\\d[\\d_.,]*(?:k|к|тыс\\p{L}*)?\\p{Sc}?|\\p{Sc}[\\d_.,]*|(?:шт\\.?|штук\\p{L}*|руб\\p{L}*|р|доллар\\p{L}*|бакс\\p{L}*|евро|гривн\\p{L}*|тенге"
  + "|лир\\p{L}*|лари|бат\\p{L}*|драм\\p{L}*|донг\\p{L}*|динар\\p{L}*|сом\\p{L}*|рупи\\p{L}*|юан\\p{L}*|злот\\p{L}*|налич\\p{L}*|нал|кэш|деньг\\p{L}*|фиат\\p{L}*"
  + "|usd|eur|rub|uah|inr|aed|thb|try|php|idr|vnd|cny|kzt|gel|amd|dollars?|bucks|euros?|rupees?|baht|lira|dirhams?|pesos?|yuan|cash|money|fiat|funds?"
  + "|мо[иий]|сво[иий]|ваш\\p{L}*|тво[иий]\\p{L}*|немного|чуть|пару|ещ[её]|my|your|our|some|the|a|an|bank|банк\\p{L}*"
  + "|покупк\\p{L}*|продаж\\p{L}*|обмен\\p{L}*|валют\\p{L}*|currenc\\p{L}*|лишн\\p{L}*|свободн\\p{L}*|spare|ли|кто-нибудь|кто-то|у|меня|нас|мне|нам|тебе|вам|me|us|you|и|или|and|or|на|в|с|со|to|into|in|from)[.]?)$");
const ASSET_BEFORE = re(`(?<!‹(?:за|в|во|for|in|with)\\s)${ASSET}\\s?(?:[,—–:-]\\s?)?(?:[\\p{L}-]+\\s)?$`);
// "Обменяю рубли в usdt" exchanges into the asset.
const EXCHANGE_VERB = re("‹(?:обмен|поменя|меня|swap|exchange|convert)");
const HOLDS = re("^(?:в|во|с|со|in|with)$");
function tradesAsset(part: string, start: number, end: number): boolean {
  if (ASSETS.test(part.slice(start, end))) return true;
  const after = part.slice(end, end + 80);
  const asset = ASSETS.exec(after);
  const gap = asset ? after.slice(0, asset.index).trim() : "";
  const gapWords = gap ? gap.split(/[\s/]+/u).filter(Boolean) : [];
  // "Продаю в usdt", "Продам карту с usdt": the asset is how it is paid or what something holds.
  return asset !== null && !/[,;:()]/u.test(gap) && gapWords.length <= 5 && gapWords.every((word) => GAP_WORD.test(word)) && !(HOLDS.test(gapWords.at(-1) ?? "") && !EXCHANGE_VERB.test(part.slice(start, end)))
    || ASSET_BEFORE.test(part.slice(Math.max(0, start - 30), start));
}
// The judgement is the shape: a good, fair or affordable price ("адекватн", "приемлем", "разумн", "справедлив", "доступн", …),
// never a reference rate ("по курсу", "по такому курсу", "по курсу биржи", "по рыночной цене", "по 95") or a market
// judgement ("по смешной цене", "по завышенному курсу"). "недорого", "ниже биржи", "at an adequate rate" and a volume
// ("любой объём", "any amount", "оптом") are terms too.
const FAIR = "(?:адекватн|хорош|нормальн|норм|выгодн|лучш|приятн|честн|отличн|вкусн|приемлем|разумн|справедлив|достойн|демократичн|бюджетн|доступн|комфортн|сладк|топов|человеческ|минимальн|добр|божеск)";
const RATE = any(`‹по (?:(?:очень|самому|самой|более|максимально|вполне) )?${FAIR}\\p{L}* (?:курсу|цене)›|‹${FAIR}\\p{L}* (?:курс|цен)\\p{L}*›`,
  "‹(?:недорого|подешевле|ниже (?:рынка|биржи|курса)|выше (?:рынка|биржи|курса)|без (?:накрутк|комисси)\\p{L}*)›",
  "‹(?:at|for|with) (?:a |an |the )?(?:very )?(?:good|best|fair|great|nice|decent|adequate|reasonable|competitive|top|cheap|low)(?:est)? (?:rates?|prices?)›|‹(?:best|good|fair|top) rates?›|‹(?:below|above) (?:market|binance)›",
  "‹(?:любой|любые|любом|крупн\\p{L}*|больш\\p{L}*) (?:объ[её]м\\p{L}*|сумм\\p{L}*)|‹(?:any|large|big) (?:amount|volume|size)s?›|‹(?:bulk|оптом)›");
// An offer may also name cash or a meeting, or price itself ("дорого", "выгодно"); a question about who trades for cash may be a
// member's caution ("Who sells USDT for cash in person? Asking because it seems risky").
const OFFER_TERMS = any("‹(?:налич\\p{L}*|нал›|кэш|cash›|личн\\p{L}* встреч\\p{L}*|при встрече|f2f|face to face|in person)", "‹(?:дорого|дешево|выгодно|cheap|cheaply)›");
const ASKED = re("^(?:кто(?:-нибудь| нибудь)|anyone|anybody)›");
// Only a later where, how or why question ("…? Где вы таких находите?") makes an ask talk; "…? Нужно 500, можно сегодня?" is practical.
const LATER_VENUE = re("‹(?:где|как|почему|зачем|откуда|куда|where|how|why)›");
const LATER_TALK = re("^\\s?(?:или|or|nobody|no one|никто|ни у кого|но|but)›");
const ASKED_BEFORE = re("‹(?:есть|есть ли|может|а)\\s$");
// A header is a short clause with no predicate: "Обмен USDT на рубли", "Exchange USDT to PHP", but not "Покупка USDT через сбер
// закрыта", "Продажа USDT облагается налогом", "Продажа биткоина Германией обвалила рынок" or "Buying BTC is risky".
// Russian endings only on a Russian word (one with a letter that has no Latin lookalike), so "market" is no predicate.
// "Обменник USDT на Руставели норм" and "Selling BTC at a loss hurts" judge; "Sell BTC, buy ETH — that's my plan" tells a plan.
const PREDICATE = any("‹(?=\\p{L}*[бгджзилпфцчшщъыьэюяй])\\p{L}+(?:ла|ло|ется|ются|ит|ят|ена|ено|ены|ана|ано|ыта|ыто|ята|ято|(?<!вал)(?:ет|ют))›", "‹(?:is|are|was|were|has|have|had|will|got|gets|became|becomes|стал\\p{L}*|теперь)›",
  "‹(?:норм|ок|hurts?|sucks|fine)›(?! (?:курс|цен|rates?|prices?))");
const TOLD = any("‹(?:that['’]s|it['’]s (?:my|a|an|the|not|just|how|what|why|risky|bad|dumb|stupid|wrong)›|this is|my plan|my strategy|мой план|works (?:fine|great|well|ok)|worked|hurts?|sucks)›");
const CALL_WORD = "(?:напиши(?:те)?|пиши(?:те)?|отпиши(?:те)?(?:сь)?|стучи(?:те)?|маякни(?:те)?|звони(?:те)?|обращайтесь|свяжитесь|write|text|message|msg|dm|pm|inbox|contact|hmu|hit me up)";
const LONG_HEAD_CALL = re(`^(?:${CALL_WORD}›|связь›|@[\\w])`);
// A longer head is a classified when a call or contact follows it: "Selling USDT for cash in Dubai Marina, DM me".
const isHeader = (clause: string, next?: string) => {
  const head = clause.split(/[,;:—–(]|\s-\s/u)[0]!;
  if (PREDICATE.test(head) || TOLD.test(clause)) return false;
  if (head.trim().split(/\s+/u).length <= 6) return true;
  const rest = clause.slice(head.length).replace(/^[\s,;:—–(-]+/u, "");
  return LONG_HEAD_CALL.test(rest) || !rest.trim() && LONG_HEAD_CALL.test((next ?? "").trim());
};
type TradeIntent = { kind: "ask" | "offer" | "want"; question: boolean; rate: boolean };
// The asset is named next to the verb, or the verb stands alone beside a header ("💵 USDT 💵\nКуплю / продам").
function tradeIntents(text: string): TradeIntent[] {
  // A decimal point ("2.4k$", "0.5 btc") ends no sentence.
  const parts = sentences(text.replace(/(?<=\d)\.(?=\d)/gu, "_"));
  const words = (part: string | undefined) => part?.trim().split(/\s+/u).filter(Boolean).length ?? 0;
  const header = (part: string | undefined) => part !== undefined && words(part) <= 3 && !isQuestion(part) && ASSETS.test(part);
  // A wish to trade asked with where, how or for advice anywhere in the message seeks help, not a trader.
  const advice = ADVICE.test(text) || parts.some((part) => isQuestion(part) && VENUE_QUESTION.test(part));
  const deal = hasDeal(text);
  // Counted once, so a long run of sentences stays linear.
  const venueQuestionAt = parts.map((part) => isQuestion(part) && LATER_VENUE.test(part));
  const venueQuestions = venueQuestionAt.filter(Boolean).length;
  return parts.flatMap((part, i) => {
    const beside = words(part) <= 4 && (header(parts[i - 1]) || header(parts[i + 1]));
    const named = (m: RegExpMatchArray) => beside || tradesAsset(part, m.index!, m.index! + m[0].length);
    const before = (m: RegExpMatchArray) => part.slice(Math.max(0, m.index! - 60), m.index);
    const own = (m: RegExpMatchArray) => named(m) && !NOT_OWN.test(before(m)) && !VENUE.test(before(m));
    const question = isQuestion(part);
    const venue = question && VENUE_QUESTION.test(part);
    const rate = !venue && RATE.test(part);
    const found: TradeIntent[] = [];
    // "Кто продаёт usdt на p2p — какие банки сейчас не блокируют?" asks traders a question; it seeks none.
    const asks = [...part.matchAll(ASK_ALL), ...deal ? part.matchAll(HAS_ALL) : []].filter((m) => named(m) && !VENUE.test(before(m))
      && !(question && VENUE_QUESTION.test(part.slice(m.index! + m[0].length))));
    // "есть кто может продать юстд по адекватному курсу" asks without its "?".
    // Terms alone make an ad of a lone ask; "Кто продаёт usdt по адекватному курсу? Где вы таких находите?" or "…? Или все на бирже?"
    // is talk about traders.
    const market = MARKET.test(part);
    const lone = venueQuestions - (venueQuestionAt[i] ? 1 : 0) === 0 && !LATER_TALK.test(parts[i + 1] ?? "");
    if (asks.length && !market) found.push({ kind: "ask", question: question || asks.some((m) => ASKED.test(m[0]) || ASKED_BEFORE.test(before(m))), rate: rate && lone && !ADVICE.test(text) });
    if (HEDGE.test(part) || market || venue) return found;
    if ([...part.matchAll(OFFER_ALL)].some(own) || !question && [...part.matchAll(HEADER_OFFER_ALL)].some((m) => named(m) && isHeader(part.slice(m.index!), parts[i + 1])))
      found.push({ kind: "offer", question, rate });
    if (!advice && [...part.matchAll(WANT_ALL)].some(own)) found.push({ kind: "want", question, rate });
    return found;
  });
}
// A call followed by a question to the chat asks for replies, not a deal: "Пишите, что почитать", "Напишите, кто как меняет",
// "Пишите, если есть вопросы", "DM me your thoughts", "Message me if you have tips".
const ASKS_REPLIES = new RegExp(re(`‹${CALL_WORD}(?: (?:мне|нам|me|us|в лс|в личку|в личные|в директ|in dm|in pm))?\\s?[,:—–-]?\\s?(?=(?:кто(?!${SOMEONE} (?:(?!(?:как|где|куда|когда|почему|зачем|сколько)›)[\\p{L}-]+ )?(?:${TRADE_3RD}|${TRADE_INF})›)|как|что|где|куда|откуда|как\\p{L}+(?! (?:объ[её]м|сумм|курс))|сколько(?! (?:у (?:вас|тебя) )?(?:есть|нужно|надо|прода|готов))|чем|почему|зачем|на что|подскажу|расскажу|объясню|поделюсь`
  + "|who|how(?! much (?:you|do you))|what(?! (?:you|u) (?:have|need|got|want))|where|which|why|me (?:your|ваш\\p{L}*)|your thoughts|i have a question|у меня (?:есть )?вопрос"
  // Writing to the admins reports someone: "Пишите в лс админам".
  + "|админ(?:ам|у|ке|истратору|истраторам)›|модер(?:ам|у|атору|аторам)›|(?:an?|the|to(?: the)?|our) (?:admins?|mods?|moderators?)›"
  + "|when(?! (?:ready|convenient|you(?:['’]re| are) ready))|когда(?! (?:удобно|угодно|(?:будет )?(?:нужно|надо)))"
  // "Пишите, если нужна инструкция", "Message me if you want my spreadsheet"; but "пишите, если интересно", "DM me if
  // interested" and "if you need USDT" are an ad's own call.
  // "пишите, если есть", "если есть лишние usdt", "если продаёте" and "if you have any" offer a trade too; "если есть такой опыт"
  // and "if you have any horror stories" ask for replies.
  + "|(?:если|if)(?! (?:интерес|надо›|нужн\\p{L}*›(?! (?:инструкц|совет|помощ|подсказ))|актуальн|что(?!-)›|удобно|у кого|кому|есть(?=(?:\\s?(?:[.,!?;)—–-]|$)|\\s(?:" + ASSET + "|\\d|(?:any|some)\\s?(?:[.,!?;)—–-]|$)|(?:any |some )?(?:to sell|for sale|to spare)|лишн|свободн|на продажу|что (?:продать|обменять)|желани\\p{L}* (?:продать|купить|обменять)|(?:что (?:предложить|отдать)|предложени\\p{L}*|интерес)\\s?(?:[.,!?;)]|$))))|прода[её]те|продадите|купите|обменяете"
  + "|interested|needed|you(?:['’]re| are)? (?:interested|selling|buying)|you (?:sell|buy)|you need (?!help|advice|tips|instructions)|you want (?:to (?:buy|sell|trade|exchange|swap)|some)|you (?:have|got)(?=(?:\\s?(?:[.,!?;)—–-]|$)|\\s(?:" + ASSET + "|\\d|(?:any|some)\\s?(?:[.,!?;)—–-]|$)|(?:any |some )?(?:to sell|for sale|to spare)|лишн|свободн|на продажу|что (?:продать|обменять)|(?:something|anything) to (?:sell|offer)|(?:an? (?:offer|deal)|offers|an? (?:good |better |fair )?(?:rate|price))\\s?(?:[.,!?;)]|$)))))))›)").source, "giu");
// A call to the admins reports someone: "Тут опять кто-то продаёт usdt. Напишите админу в личку", "DM the admin". "админ разрешил"
// in an ad is no call to them.
const ADMIN_CALL = new RegExp(re(`‹${CALL_WORD}(?: (?:в лс|в личку|в личные|in dm|in pm|privately))? (?:админ(?:ам|у|ке|истратору|истраторам)|модер(?:ам|у|атору|аторам)|(?:an?|the|our) (?:admins?|mods?|moderators?))›(?: (?:в лс|в личку|в личные|in (?:dm|pm|private)|privately))?`).source, "giu");
// A bare call: "Напишите, договоримся", "пишите", "маякните", "кому надо пишите", "text me", "PM".
const REPLY_CALL = any(`(?:^|[.!?,;:/\\n—–-]\\s?|‹если что )${CALL_WORD}(?: (?:мне|нам|me|us|со мной|с нами))?(?: (?:в|на|on|via|in) (?:ватсап|вотсап|whatsapp|телег\\p{L}*|тг|вайбер|viber|signal|telegram|tg))?(?: (?:пожалуйста|плиз|плз|please|pls))?\\s?(?:[.!,;/\\n]|\\+?\\d|$|(?=(?:если|if|когда|when) ))`,
  "‹кому (?:надо|нужно|интересно)\\s?[—–-]?\\s?(?:пиш|напиш)\\p{L}*|‹(?:пиш|напиш)\\p{L}* кому (?:надо|нужно|интересно)›");
// "Обсудим" or "let's talk" is a deal only standing alone or taken private; "Обсудим в чате" invites talk.
const NEGOTIATE = any("‹(?:договор(?:имся|иться)|торг›|жду (?:ваших )?предложени\\p{L}*|negotiable|let['’]?s deal)",
  "‹(?:обсудим|let['’]?s (?:talk|discuss))(?: (?:детали|цену|условия|курс|сумму|объ[её]м|the (?:price|terms|details|rate)|price|terms|details|rate|numbers))?"
  + "(?: (?:в лс|в личке|в личных|лично|в (?:телег\\p{L}*|тг|tg|whatsapp|ватсап\\p{L}*|вотсап\\p{L}*|telegram)|privately|in (?:dm|pm|private)|on (?:telegram|whatsapp|tg)))?"
  // A leading "Обсудим, кто продаёт дешевле?" opens a chat question.
  + "\\s?(?:[.!;)\\n]|,(?!\\s?(?:кто|где|как|какой|какие|почему|что|who|where|how|which|what|why)›)|$)");
// A handle or chat link closing a line after punctuation is a contact ("курс выгодный, @exchanger_x"). After a word it is a
// mention or a source ("покупаю через @wallet", "Подробнее: t.me/cryptonews_ru", "в канале @crypto_news"), and so is a bot.
const SOURCE = "(?:подробн\\p{L}*|источник\\p{L}*|details|source|more|via|канал\\p{L}*|channel)";
const CONTACT = re(`(?:^|\\n|[,:—–-])\\s?(?<!‹${SOURCE}\\s?:\\s?)(?!@(?:wallet|[a-z0-9_]*bot)›)(?:@[a-z][a-z0-9_]{3,}|(?:https?://)?(?:t|wa)\\.me/[\\w/+-]{1,64})[.!]*\\s?(?:\\n|$)`);
const SOURCE_LINK = new RegExp(re(`‹${SOURCE}[^.!?\\n]{0,20}?(?:@[a-z][a-z0-9_]{3,}|(?:https?://)?(?:t|wa)\\.me/[\\w/+-]{1,64})`).source, "giu");
const WEB_LINK = /https?:\/\/(?!(?:www\.)?(?:t|wa|telegram)\.me\/)\S+/gu;
// The ad's handle closes it; addressing someone opens the message: "@vasya, продашь usdt?".
const ADDRESS = /^@[a-z][a-z0-9_]{3,}/u;
// Warnings about such asks: "не продавайте usdt тем, кто пишет в лс", "never buy crypto from DMs".
// Reports of a repeat poster quoting the ad: "Этот тип опять пишет 'кто продаст usdt, пишите'".
const TRADE_WARNING = any("‹(?:не|никогда не) (?:покупайте|продавайте|меняйте|обменивайте|переводите|отправляйте|соглашайтесь)›",
  "‹(?:never|don['’]?t|do not) (?:buy|sell|send|trade|exchange|swap)›",
  "‹(?:опять|снова|постоянно|вечно|again|keeps?) (?:[\\p{L}-]+ ){0,2}?(?:пишет|пишут|постит|постят|кидает|кидают|рассылает|рассылают|спамит|спамят|posting|posts|spamming)›");
// Rule reminders quoting an ad, quoted or not: "Объявления типа «куплю usdt, пишите в лс» здесь запрещены", "…— бан", "Posts like
// 'selling USDT, DM me' are not allowed". An ad's plea ("не забаньте", "не запрещено") is no rule.
const TRADE_RULE = any(
  "(?<!‹не )‹(?:запрещ\\p{L}*|против правил|нарушени\\p{L}* правил|будут удал\\p{L}*|удаля(?:ем|ются|ться|ет)|удалим|бан|в бан|забан\\p{L}*|баним|банят|банить)›"
  + "|‹нельзя (?:[\\p{L}-]+ )?(?:писать|продавать|покупать|размещать|рекламировать|публиковать|предлагать|постить|торговать)›|‹(?:здесь|тут) нельзя›",
  "‹(?:(?:is|are)(?:n['’]?t| not) allowed|not allowed|banned|prohibited|forbidden|against (?:the )?rules|will be (?:deleted|removed|banned))›");
// …but a deal's own terms forbid things too: "Оплата от третьих лиц запрещена", "Third-party payments are not allowed".
const DEAL_RULE = re("‹(?:оплат|плат[её]ж|перевод|третьи\\p{L}* лиц|чужи\\p{L}* карт|payments?›|transfers?›|third[- ]part)");
const tradeRule = (text: string) => sentences(text).some((part) => TRADE_RULE.test(part) && !DEAL_RULE.test(part));
// The asker's doubt about a trade offer, not an offer: "это нормальный курс?", "Is this legit?".
const TRADE_DOUBT = any("‹это (?:[\\p{L}-]+ ){0,2}?(?:нормальн|норм›|правд|реальн|законн|безопасн|честн)",
  "‹(?:стоит ли|можно ли довер|доверя)", "‹(?:legit|legitimate|safe|a scam|trustworthy)\\s?\\?", "‹(?:is|are) (?:this|that|it|these|they) (?:[\\p{L}-]+ ){0,2}(?:ok|okay|normal|legit|real|safe|a scam)›");
// A member's question about crypto invites an answer with an offer; "Где купить хлеб?" or "Какой курс в обменнике?" does not.
const CRYPTO_TOPIC = (source: string) => ASSETS.test(source) || re("‹(?:p2p|п2п)›").test(source);
// The author wants information, not a trade: "Есть кто продаёт usdt? Хочу понять курс. Напишите", "Text me, I have a question".
// A support question: "У кого есть USDT на Bybit, напишите в лс, вопрос по выводу", "Anyone have USDT stuck on Binance? DM me, same problem".
const INFO = any("‹(?:хочу|хотел\\p{L}*|хотим) (?:понять|узнать|спросить|разобраться)›(?! (?:ваш|твой|ваши|твои)›)|‹i (?:want|wanted|need) to (?:know|ask|understand)›|‹(?:у меня|i have|i['’]ve got|i got) (?:a |one |пара |есть )?(?:вопрос|question)",
  "‹вопрос (?:по|про|о|насч[её]т)›|‹(?:same (?:problem|issue)|та же проблема|такая же проблема|stuck|застрял\\p{L}*|завис\\p{L}*)›");
// Where they trade, not a call: "Кто продаёт usdt в лс — сразу в бан".
const TRADES_IN_DM = new RegExp(re(`‹${TRADE_3RD}(?: (?!${CALL_WORD}›)[\\p{L}-]+){0,2}? (?:в|во) (?:лс|личк\\p{L}*|личн\\p{L}*|директ)›`).source, "giu");
// A condition before the call asks for replies too: "Если нужна инструкция — пишите", "If you need help, DM me". Questions are
// an ad's own call ("Куплю USDT. Если есть вопросы — пишите в лс") unless the author tells where they trade ("I buy BTC on
// Bybit. If you have questions, DM me").
const ifCall = (topic: string) => new RegExp(re(`‹(?:если|if) (?:[\\p{L}-]+ ){0,3}?(?:${topic})\\p{L}*\\s?[,:—–-]?\\s?`
  + `(?:${CALL_WORD}|обраща\\p{L}*)(?: (?:мне|нам|me|us))?(?: (?:в лс|в личку|в личные|in dm|in pm|privately))?›`).source, "giu");
const IF_HELP_CALL = ifCall("инструкц|помощ|совет|подсказ|help›|advice›|tips›|instructions?›");
const IF_QUESTION_CALL = ifCall("вопрос|questions?›");
// A DM refused is no call: "в личке не торгую", "never via DM", "no DMs".
const NO_DM = new RegExp(re("‹(?:(?:в|во) (?:лс|личк\\p{L}*|личн\\p{L}*|директ) (?:не|никогда не) [\\p{L}-]+|(?:не|никогда не) (?:[\\p{L}-]+ )?(?:в|во|через) (?:лс|личк\\p{L}*|личн\\p{L}*|директ)"
  + "|(?:never|not|don['’]?t|do not|won['’]?t) (?:[\\p{L}-]+ )?(?:via|in|through|over|by) (?:dms?|pms?|private)|no (?:dms?|pms?)›)").source, "giu");
// Where a member buys, or advises trading, describes a habit or a tip, not an ad: "Покупаю usdt у обменника возле дома",
// "I buy USDT on Binance P2P", "лучше через Bybit P2P". A seller naming their platform ("Продаю USDT на Bybit P2P") or how they
// are paid ("Куплю USDT дорого, оплата на Сбер") still advertises. How often the author trades is a habit too.
const VENUE_PLACE = re("‹(?:через|via|on|at|на|в|у|with) (?:[\\p{L}-]+ )?(?:binance|bybit|okx|kraken|htx|huobi|kucoin|mexc|bitget|gate|coinbase|p2p|п2п|бирж\\p{L}*|exchanges?|обменник\\p{L}*|тинькофф\\p{L}*|тиньк\\p{L}*|сбер\\p{L}*|банк\\p{L}*|bank|wallet|кошел\\p{L}*|приложени\\p{L}*|app)›");
// A comparison ("Курс лучше, чем в банке") is an offer's terms, not advice.
const VENUE_USER = re("‹(?:покупаю|меняю|обмениваю|беру|i (?:usually |always )?(?:buy|exchange|swap|get)|(?:лучше|проще|удобнее|безопаснее|надёжнее|надежнее)›(?!,?\\s?чем›))|‹(?:better|best|easiest|safest) (?:to|on|via|through|at|use)›|‹(?:rates?|prices?|курс\\p{L}*|цен\\p{L}*) (?:there|там)›");
// Selling on an exchange's order book ("продаю свои USDT на бирже", "Selling my BTC on Coinbase") is no P2P deal; its P2P
// market ("на Bybit P2P") is, and so is a rate compared to one ("дешевле, чем на бирже").
const EXCHANGE_PLACE = re("(?<!‹(?:чем|than)\\s)‹(?:через|via|on|at|на|в) (?:[\\p{L}-]+ )?(?:binance|bybit|okx|kraken|htx|huobi|kucoin|mexc|bitget|coinbase|бирж\\p{L}*)›(?! (?:p2p|п2п)›)");
// Where the money or coins go ("оплата на Сбер", "перевожу на Binance", "отправлю на любую биржу") is how a deal settles.
// Only the settlement phrase itself, up to its destination: "Сделал вывод: покупаю … через Тинькофф" keeps the member's venue.
const PAID_VIA = re("‹(?:оплат|перев[оеё][дж]|отправ|принима|зачисл|вывод|вывож|payment|transfer|pay›|send)\\p{L}*(?: [\\p{L}\\p{N}-]+){0,2}? (?:на|в|во|через|to|via|on|into)›(?: [\\p{L}-]+)? [\\p{L}\\p{N}-]+", "giu");
const HABIT = re("‹(?:обычно|всегда|регулярно|постоянно|каждую неделю|каждый месяц|каждый день|usually|always|regularly|every (?:week|month|day))›");
const ownVenue = (text: string) => HABIT.test(text)
  || sentences(text).some((part) => {
    const place = part.replace(PAID_VIA, " ");
    return (VENUE_USER.test(part) || EXCHANGE_PLACE.test(place)) && VENUE_PLACE.test(place);
  });
const HELPER = any("‹кто(?:-нибудь| нибудь)? (?:может|сможет|готов)\\s?(?:[—–,-]|$)|‹кто(?:-нибудь| нибудь)? (?:может |сможет |готов )?помо(?:жет|чь)›(?! (?:разобраться|советом|понять))|‹(?:who|anyone|someone) (?:can |could )?help (?:me )?(?:with (?:it|this|that)›|›(?! (?:me )?(?:understand|figure)))");
// A DM call, a contact or negotiation makes any intent an ad, and a bare "напишите" any but a wish. Good-rate or volume terms
// do for an offer and for a question seeking a trader ("есть кто может продать юстд по адекватному курсу?").
function cryptoTradeAsk(message: ModerationMessage, text: string): boolean {
  if (TRADE_WARNING.test(text) || tradeRule(text) || ADDRESSED.test(text) || ADDRESS.test(text)) return false;
  const intents = tradeIntents(text);
  if (!intents.length) return false;
  if (INFO.test(text)) return false;
  const habit = ownVenue(text);
  const calls = text.replace(ADMIN_CALL, " ").replace(IF_HELP_CALL, " ").replace(habit ? IF_QUESTION_CALL : /(?!)/u, " ").replace(ASKS_REPLIES, " ").replace(SOURCE_LINK, " ").replace(TRADES_IN_DM, " ").replace(NO_DM, " ");
  const dm = callsToDm(calls.replace(WEB_LINK, " ")) || CONTACT.test(calls) || NEGOTIATE.test(calls);
  // "Нужно поменять юсдт на рубли, кто поможет — пишите" seeks a trader, so a wish takes a bare call too.
  const reply = REPLY_CALL.test(calls);
  const helper = HELPER.test(text);
  const terms = sentences(text).filter((part) => !(isQuestion(part) && VENUE_QUESTION.test(part)));
  const offerTerms = !habit && terms.some((part) => OFFER_TERMS.test(part) || RATE.test(part));
  if (!intents.some(({ kind, question, rate }) => dm || (kind !== "want" || helper) && reply
    || kind === "ask" && question && rate || kind === "offer" && offerTerms)) return false;
  if (sentences(text).some((part) => isQuestion(part) && TRADE_DOUBT.test(part))) return false;
  return !answersRequest(message, CRYPTO_TOPIC);
}

// --- Explicit adult-content promotion (#145): explicit porn/XXX content + a funnel to a button, site, bot, channel or DM. ---
// What the funnel sells: "content", "videos", "clips", "контент", "видео", also obfuscated ("c0ntent").
// A channel or chat is no content: "18+ chat" is an age limit.
const CONTENT = "(?:content|c0nt[e3]nt|cont3nt|videos?|vids?|clip\\p{L}*|pics?|photos?|контент\\p{L}*|видео\\p{L}*|ролик\\p{L}*|клип\\p{L}*|фото\\p{L}*|klip\\p{L}*)›";
// Explicit terms, obfuscated or not: porn (p0rn, pr0n, порно), nudes, OnlyFans, hentai, a sex video/chat/cam, cam girls,
// leaked nudes, and "18+", "XXX", erotic or adult only next to what is sold ("XXX content", "18+ видео", "c0ntent xXx").
// NSFW counts only as an NSFW channel, bot or vault: "NSFW gore video, click the link" or "Warning: NSFW content. Link below"
// warns about a shared link. Sexuality, medicine and news words ("sexual", "sexualité", "pédopornographie", "18+ only", "uncensored video") are
// not, and "explicit content" is a platform setting ("Telegram now shows explicit content on iOS").
const ADULT = any("‹(?:p[o0]rn|pr[o0]n›|п[o0]рн)\\p{L}*",
  "‹(?:nud[e3]s|nudez|нюдс\\p{L}*|нюдес\\p{L}*|onlyfans|only fans|онлифанс\\p{L}*|hentai|хентай\\p{L}*)›",
  "‹nsfw (?:[\\p{L}-]+ )?(?:channel|bot|vault|leaks?|канал\\p{L}*|бот\\p{L}*)›",
  "‹(?:sex|секс)[ -]?(?:videos?|vids?|clips?|chats?|cams?|tapes?|content|видео|чат\\p{L}*|переписк\\p{L}*|ролик\\p{L}*|контент\\p{L}*)›|‹sexchat›|‹(?:sexy|naked|nude) (?:videos?|vids?|clips?|pics?|photos?|content)›",
  "‹cam ?girls?›|‹(?:webcam|live cam) (?:shows?|girls?|models?|sex)›",
  "‹(?:leaked|слив\\p{L}*|слит\\p{L}*) (?:[\\p{L}-]+ )?(?:nudes|onlyfans|онлифанс\\p{L}*|нюд\\p{L}*|интим\\p{L}*)",
  `(?<![\\p{L}\\p{N}])(?:18 ?\\+|x{3,}›|эро(?:тик|тическ)\\p{L}*|erotic\\p{L}*|интим\\p{L}*|adult›) (?:(?!only›|только›)[\\p{L}-]+ )?${CONTENT}`,
  `‹${CONTENT} (?:[\\p{L}-]+ )?(?:18 ?\\+|x{3,}›)`);
// Adult-service phrases explicit only together: "Private rooms · full-length scenes · face cam · no blur".
const ADULT_SERVICE = new RegExp(re("‹(?:no blur|private rooms?|face ?cam|full[- ]length (?:scenes?|videos?)|uncensored|без цензуры|приватн\\p{L}* комнат\\p{L}*)›").source, "giu");
// Ads never deny it; rules and channel descriptions do: "No porn, no spam, join @memes", "без порно". "Food porn" and other
// "X porn" slang is no porn. Only a quantity word may sit between, so "без регистрации порно видео" stays an ad. A "nudes
// palette" is make-up.
const ADULT_DENIED = re("‹(?:food|foodie|earth|car|sky|space|tech|gear|ruin|book|city|house|home|real estate|property|design|interior|architecture|nature|sunset|cat|dog|data|map|word|gun|fitness|travel|plant|garden|coffee|cable|cable management|keyboard|desk|setup|sound|audio|font|typography|code|ui|lego|engine|woodworking|kitchen|bike|watch|shoe|sneaker|chess|gpu|eye|visual|фуд|кабель\\p{L}*) p[o0]rn\\p{L}*|‹(?:no|not|without|zero|без|не|нет|никакого|никакой|никаких|ни) (?:(?:a|an|the|any|more|real|such|other|explicit|какого|какой|такого|всякого|лишнего|больше) )?(?:p[o0]rn|п[o0]рн|nsfw|nudes|18 ?\\+|x{3,}›|adult|explicit|эрот|интим|нюдс)\\p{L}*"
  + "|‹nud[e3]s? (?:palettes?|lipsticks?|shades?|tones?|collection)›", "giu");
// Porn as a predicate ending its clause, or as praise, is slang: "this code review is porn,", "the new MacBook is porn imo",
// "Эта клавиатура — чистое порно, жми", "не код, а порно.", "порно какое-то", "porn for nerds", "порно для любого дизайнера".
// An ad's "Pure porn 24/7" or "Это порно-канал" is no predicate. Slang cancels only weak cues (a click or жми call, an arrow, a
// DM call, a shared t.me post); an invite or channel link, a bot handle or URL buttons still sell it ("This is porn 🥵 t.me/+…").
const PRAISE = "pure|absolute|total|literal|literally|basically|straight up|kinda|just|visual|чистое|чистой воды|просто|прям|прямо|сплошное|визуальное";
const PRAISED = "(?:for|для) (?:(?:any|every|all|true|real|любого|каждого|настоящих|всех|истинных) )?(?:nerds?|geeks?|devs?|developers?|engineers?|designers?|programmers?|coders?|perfectionists?|gamers?|the eyes|eyes|ears|(?:гик|нерд|дизайнер|разработчик|программист|перфекционист|инженер|айтишник|геймер|глаз|ушей|души|мозг)\\p{L}*)›";
const ADULT_SLANG = re(`(?:‹(?:is|are|was|were|it['’]?s|that['’]?s|это|а)|\\s[—–-])\\s(?:(?:${PRAISE}) ){0,2}(?:p[o0]rn|п[o0]рн)\\p{L}*`
  + `(?=\\s?(?:[,.!;:—–]|$|\\p{Extended_Pictographic}|(?:imo|tbh|ngl|honestly|bro|dude|man|to me|какое-то|в чистом виде)›|${PRAISED})|\\s-\\s)`
  + `|‹(?:p[o0]rn|п[o0]рн)\\p{L}* (?:какое|какой|какая)-то|‹(?:p[o0]rn|п[o0]рн)\\p{L}* (?:в чистом виде|${PRAISED})`, "giu");
// The funnel: a button or door to pick, a site, bot, app or channel to open, a link below or in the bio, a DM call, a bot
// handle, a t.me link or URL buttons attached to the message. A plain web link is a shared article or joke, and "зайди в
// настройки" is settings help.
const FUNNEL = any(
  "‹(?:tap|click|press|hit|pick|choose|select|use) (?:[\\p{L}-]+ ){0,2}?(?:buttons?|doors?|links?|rooms?)›",
  "‹(?:buttons?|links?|doors?) (?:below|here|in (?:my |the )?(?:bio|profile|comments|description))›",
  "‹open (?:the |my |our |a )?(?:site|website|bot|app|link|channel|vault|chat|room)›",
  "‹(?:link in|in my|check my|on my) (?:bio|profile)›|‹(?:watch|play|enter) (?:it |them )?(?:now|free|here)›|‹get (?:it |them )?(?:now|free|access)›|‹free (?:preview|access|trial)›",
  "‹(?:жми|нажми|нажимай|кликай|кликни)›(?! (?:в )?(?:настройк|параметр))|‹смотри (?:тут|здесь|в профиле|по ссылке|ниже|бесплатно)›",
  "‹(?:ссылк|кнопк)\\p{L}* (?:ниже|тут|здесь|в профиле|в био|в описании|в шапке|в комментари\\p{L}*)|‹в (?:профиле|био|шапке|описании)›|‹(?:бот|канал)\\p{L}* (?:ниже|тут|здесь|по ссылке)›",
  "@[a-z][a-z0-9_]*bot›|(?:(?<![\\p{L}\\p{N}_.-])|(?<=www\\.))(?:t|telegram)\\.me/");
// A join, subscribe or open call is a funnel only in a sentence about the adult content: opening a clause about it
// ("Subscribe to my OnlyFans"), calling to a channel, bot, site or link ("Новые нюдсы каждый день, вступай в канал", "Leaked
// OnlyFans, join now https://…"), or as a bare call closing it ("Эротические видео каждый день, подписывайся", "Free porn
// videos — join now", "Free porn: join now"). "My ex is about to join OnlyFans", "pure porn for developers, join @devchat",
// "Join, we're watching the Pornhub documentary", "Watching hentai tonight: join if you want" or "это порно какое-то. Заходи
// в репозиторий" call to nothing of the kind, and neither does a call to something else or anything ("Hentai is trash, join
// the anime channel instead", "Ну и порно, подпишись на нормальный канал", "Открой любой порно сайт").
const CALL = "(?:join|subscribe|sign up|переходи|перейди|заходи|зайди|подписывайся|подпишись|вступай|вступи|открой|открывай)›";
const CALL_ON = `‹${CALL}(?:[\\s:—–-]+(?:[\\p{L}-]+ ){0,3}?)`;
const CALL_TO = any(`${CALL_ON}(?:channel|group|chat|bot|site|website|vault|rooms?|links?|buttons?|канал|групп|чат|бот|сайт|ссылк|кнопк|комнат|приват)\\p{L}*›`);
const CALL_TO_LINK = any(`${CALL_ON}https?://`);
const LEAD = "(?:(?:now|so|just|and|go|come|и|а|скорее|быстрее|давай)\\s)?";
const CLAUSE_CALL = any(`^${LEAD}${CALL}`);
const BARE_CALL = any(`^${LEAD}${CALL}(?:\\s(?:now|free|here|today|бесплатно|сейчас|скорее|быстрее))?$`);
const ELSEWHERE = any("‹(?:instead|вместо|нормальн\\p{L}*|normal|друг(?:ой|ую|ие|им)|other|better|лучше|люб(?:ой|ую|ые|ом)|any)›");
function callsToContent(told: string): boolean {
  return told.split(/[.!?\n]+/u).some((sentence) => {
    if (!ADULT.test(sentence)) return false;
    const clauses = sentence.split(/[,;]+|:(?!\/\/)|\s[—–-]\s/u).map((clause) => clause.trim()).filter(Boolean);
    return clauses.some((call, i) => (CLAUSE_CALL.test(call) && ADULT.test(call) || CALL_TO.test(call)) && !ELSEWHERE.test(call)
      || CALL_TO_LINK.test(call) || i === clauses.length - 1 && BARE_CALL.test(call));
  });
}
// Pointing down or right at the buttons or link: 👇 ⬇️ ⤵️ ⏬ 👉 ➡️, or → at a link or handle ("Settings → Privacy" is a path).
// An arrow alone points as often at a news link or the post a member reports ("porn bot in the comments, look 👇"), so it
// is a funnel only with a teaser or sales cue (😏 🥵 💦, "free", "unlim", "new drops") or in a row of arrows on one line ("⬇️ ⏬⏬⏬ 👉"; a digest bullets one per line).
const ARROWS = /[\u{1F447}⬇⤵⏬\u{1F449}➡]|→\s*(?:https?:\/\/|t\.me\/|@)/gu;
const TEASER = /[\u{1F60F}\u{1F975}\u{1F4A6}\u{1F608}\u{1F48B}\u{1FAE6}\u{1F445}\u{1F351}\u{1F346}]/u;
// "Free" and "hot" sell only the content or access ("Free porn videos", "Hot OnlyFans leaks", "free preview", "for free",
// "бесплатно"): "Pornhub gives free premium", "free for creators" or "free to read" is news.
const SALES = any("‹(?:free|hot|бесплатн\\p{L}*|горяч\\p{L}*) (?:[\\p{L}-]+ )?(?:p[o0]rn|п[o0]рн|nud|нюд|hentai|хентай|onlyfans|sex|секс|xxx|videos?›|vids?›|clips?›|pics?›|content›|access›|preview›|видео|ролик|контент)",
  "‹(?:for free|бесплатно|unlim\\p{L}*|new drops?|24/7|gratis|grátis|gratuit|kostenlos|real girls|no (?:registration|sign ?up)|безлимит\\p{L}*|без регистрации|реальн\\p{L}* девуш\\p{L}*)›");
// "Нюдсы у меня в лс, пиши" asks to write: the author's DMs are the funnel.
const WRITE = any("‹(?:пиши|пишите|напиши|напишите|write me|text me|message me)›");
// An ad opens a sentence with what it sells ("Free nudes in my DM"); "I got free porn in my DM" is a complaint.
const SELLS = new RegExp(`(?:^|[.!?\\n]\\s?)(?:${SALES.source})`, "iu");
function pointsAtAd(raw: string, text: string): boolean {
  if (!raw.match(ARROWS)) return false;
  return TEASER.test(raw) || SALES.test(text) || raw.split("\n").some((line) => (line.match(ARROWS)?.length ?? 0) >= 2);
}
// "Get it here" calls to a link, bot or the buttons: "porn bots get here every day" is a complaint.
const GET_HERE = any("‹get (?:it )?here›");
const LINK = /https?:\/\/|(?:(?<![\p{L}\p{N}_.-])|(?<=www\.))(?:t|telegram)\.me\/|@[a-z][a-z0-9_]*bot(?![\p{L}\p{N}])/u;
// Reports and complaints about it: "someone posted porn spam here, admins?", "этот бот опять кидает порно", "porn bots again".
// An ad tells what its model does in the present ("She posts new nudes daily"), so he, she and they report only in the past
// or progressive ("he was posting porn").
// A member asks to stop it: "Stop sending me porn in DM", "Хватит слать нюдсы в лс", "Не шлите мне порно в личку", "Please
// don't DM me nudes". Only about the content or the DMs: "Не шли деньги на OnlyFans, бесплатные нюдсы в боте" sells.
const STOP_FILLER = "(?:me|us|мне|нам|сюда|больше|ещ[её]|свои|ваши|твои|эти|any|more|your|these|those|such|random) ";
const STOP_TERMS = "p[o0]rn|п[o0]рн|nud|нюд|nsfw|xxx|hentai|хентай|интим|эрот|erotic|onlyfans|онлифанс|sex|секс";
// Writing verbs need the content itself: "Хватит писать мне в лс, все нюдсы в боте @…" sells. "This", "это" or "такое"
// points at it before the term ("Stop sending me this porn", "Хватит слать всякое порно в лс"), but before the DMs only with
// no link or handle to sell: "Хватит кидать мне это в лс, порно никому не нужно" complains, "Хватит слать это в лс, нюдсы
// в боте @…" sells.
const STOP_POINTER = "(?:this|that|это|эту|этот|всяк\\p{L}*|так(?:ое|ие|ую|ой)) ";
const STOP_ADULT = `(?:${STOP_FILLER}|${STOP_POINTER})*(?:${STOP_TERMS})`;
const STOP_OBJECT = `(?:${STOP_ADULT}|(?:${STOP_FILLER}|${STOP_POINTER}(?![\\s\\S]*(?:@[a-z]|(?:t|telegram)\\.me/|https?://|www\\.|[a-z0-9-]\\.(?:com|net|org|ru|me|io|xyz|app|site|link|club|tv)›)))*`
  + "(?:(?:в|во|to|in|into) (?:my |мою |мой |мне )?(?:лс›|личк|личн|директ|dms?›|pms?›|inbox›)|dms?›|pms?›))";
// A handle named as a report: "Порно бот @xxx_bot в комментах", "В комментах порно бот @xxx_bot, пожалуйтесь", "Porn bot
// alert: @xxx_bot", also fused ("Порнобот @…", "порно-бот @…"). An ad's "Best porn bot @…bot 🥵", "Bot alert! @…" or "our bot
// @…bot in the comments" names its own. These pleas and reports give way to a teaser or sales cue, so "Stop sending me porn
// in DM. FREE PORN VIDEOS 🥵 @…" or "Porn bot alert 🥵 @…" stays an ad.
// Selling one's own: "Хватит кидать нюдсы бесплатно, зарабатывай на них в боте @…", "Stop sending nudes for free, get paid".
const UNSOLD = "(?![^.!?\\n]{0,120}(?:‹(?:бесплатн|даром|за спасибо›|за (?:просто )?так›|for free›|for nothing›|sell|earn|monetiz|paid|tip(?:s|ped)?›|pay(?:ments?|outs?|pal)?›|money|cash|income|profit|прода[вйёе]|зараб[ао]т|монетиз|ден[еь][гж]|оплат|оплач|плат(?:им|ят)|выплат|доход(?:[аоуы]|ам|ами|ах|ов|ом|н\\p{L}*)?›|бабк|бабл|профит)|[$₽€]))";
const REPORTED_BOT = "(?:p[o0]rn|п[o0]рн)\\p{L}*?[- ]?(?:бот\\p{L}*|bots?)";
// A report opens the message, and only plain words may lead or sit inside it, so any adjective ("Best/Great/Топ-порно бот
// @…"), number ("18+ порно бот") or earlier pitch ("Подписывайся @…, порно бот @… в комментах") keeps it an ad.
const REPORT_LEAD = "(?<=^[^\\p{L}\\p{N}@]*(?:(?:a|an|the|another|this|that|some|one|there['’]?s|there|is|but|also|again|careful|warning|attention|guys|hey|hi|everyone|fyi|psa|опять|снова|ещё|еще|очередной|какой-то|этот|тот|тут|там|вот|здесь|осторожно|внимание|ребят\\p{L}*|народ|люди|всем|привет|ну|и|а|но)[^\\p{L}\\p{N}@\\s,.!?:;…—–]*[\\s,.!?:;…—–][^\\p{L}\\p{N}@]*){0,3})";
const REPORT_FILLER = "(?:a|another|this|some|again|опять|снова|ещё|еще|очередной|какой-то|есть|сидит|висит|крутится|бегает|появился|завёлся|завелся)";
const ADULT_PLEA = any(
  "(?<!‹не\\s)‹(?:пожалуйтесь|жалуйтесь|пожаловаться|пожаловал\\p{L}*|жалоб\\p{L}*)›|‹(?:(?:p[o0]rn|spam|scam|fake) (?:bots?|accounts?)|spam|scam|spammers?) alert›",
  `(?<!‹non[-–—]?\\s?)(?:(?<!‹(?:never|won['’]?t|не)\\s)|(?=\\p{L}+ (?:[\\p{L}-]+ ){0,2}?(?:sending|spamming|dming|messaging|texting|слать|кидать|присылать|скидывать|отправлять|спамить|писать) (?:me|us|мне|нам)›))‹(?:stop|quit|хватит|перестань\\p{L}*|прекрати\\p{L}*|не (?:надо|нужно))${UNSOLD} (?:[\\p{L}-]+ ){0,2}?(?:(?:sending|spamming|слать|кидать|присылать|скидывать|отправлять|спамить) ${STOP_OBJECT}|(?:dming|messaging|texting|писать) ${STOP_ADULT})`,
  `‹(?:не (?:шлите|шли|присылайте|присылай|кидайте|кидай|скидывайте|скидывай|отправляйте|отправляй)|(?:don['’]?t|do not) send)${UNSOLD} ${STOP_OBJECT}|‹(?:don['’]?t|do not) (?:dm|message|text)${UNSOLD} ${STOP_ADULT}`,
  `‹(?=p[o0]rn|п[o0]рн)${REPORT_LEAD}${REPORTED_BOT} @[a-z0-9_]+ (?:в|in(?: the)?) (?:коммент\\p{L}*|comments›)|‹(?=в коммент)${REPORT_LEAD}в коммент\\p{L}* (?:${REPORT_FILLER} ){0,2}?${REPORTED_BOT} @[a-z0-9_]+`);
const ADULT_REPORT = any("‹(?:admins?|mods?|moderators?|админ\\p{L}*|модер\\p{L}*)›",
  "‹(?:someone|somebody|some (?:\\p{L}+ )?(?:guy|bot|account|user)|this (?:guy|bot|account|user|person)|he|she|they|кто-то|какой-то|этот|эта|он|она|они) (?:[\\p{L}-]+ ){0,2}?(?:posted|posting|sent|sending|shared|sharing|promoting|spamming|dropped|кинул\\p{L}*|скинул\\p{L}*|прислал\\p{L}*|выложил\\p{L}*)›",
  "‹(?:someone|somebody|some (?:\\p{L}+ )?(?:guy|bot|account|user)|this (?:guy|bot|account|user|person)|кто-то|какой-то|этот|эта) (?:[\\p{L}-]+ ){0,2}?(?:posts|sends|promotes|spams|постит|кидает|присылает|рассылает|спамит)›",
  "‹(?:p[o0]rn\\p{L}*|nsfw|spam|fake|these|those) (?:bots|accounts|spammers) (?:[\\p{L}\\d-]+ ){0,2}?join›|‹(?:опять|снова|again|keep getting|keeps? (?:posting|sending|trying|adding)|(?:don['’]?t (?:join|click|open|subscribe|tap)|не (?:открывай|переходи|жми|нажимай|кликай|подписывайся)\\p{L}*)›(?!,?\\s(?:(?:it|this) )?(?:if|unless|если|пока)›)|задолбал\\p{L}*|достал\\p{L}*|надоел\\p{L}*|бесят|annoying|tired of|sick of|everywhere|why do|why are|who else|anyone else|кто ещ[её]|у кого ещ[её])›");
// Rules and moderation: "Porn is banned here", "no porn allowed", "за порно бан", "запрещено публиковать порно". An ad's
// "запрещённое видео", "запрещёнка" or "forbidden content" sells it, and so does "no rules".
const ADULT_RULE = any(`‹(?:запрещ(?![её]нк)\\p{L}*|forbidden|prohibited|banned)›(?! (?:[\\p{L}-]+ )?${CONTENT})`,
  "‹(?:удал(?:ить|ите|и)|против правил|нарушени\\p{L}* правил|будут удал\\p{L}*|удаля(?:ем|ются)|бан|в бан|забан\\p{L}*|баним|(?:здесь|тут) нельзя|нельзя(?=\\s?(?:[,.!;—–-]|$)))›|‹нельзя (?:[\\p{L}-]+ )?(?:писать|постить|публиковать|кидать|скидывать|размещать|выкладывать|отправлять|рекламировать)›",
  "‹(?:not allowed|against (?:the )?rules|will be (?:deleted|removed|banned)|ban|kick)›|(?<!‹no )‹rules?›",
  // A bot that removes it: "Поставьте @ChatKeeperBot, он удаляет порно-ботов" (but "watch before Telegram deletes it" sells).
  "(?:бот|bot|@[a-z][a-z0-9_]*)[^.!?\\n]{0,40}?‹(?:удаляет|удаляют|чистит|банит|банят|кикает|блочит|фильтрует|kicks|bans|removes|deletes|filters|blocks)›");
// Health, recovery, education, settings, security, law, crime, morals and news talk about it: "porn addiction support group, join @…", "закон о блокировке
// порно", "arrested for distributing porn, details: https://…". Ads never use these words.
const ADULT_TALK = any("‹(?:addict\\p{L}*|recover\\p{L}*|nofap|quit(?:ting)?›|reboot\\p{L}*|therap\\p{L}*|research\\p{L}*|study|studies|education|parent\\p{L}*|protect\\p{L}*|block\\p{L}*|law›|laws›|bill›|ban on|news|article|report\\p{L}*|survey)",
  "‹(?:settings|sensitive content|malware|virus\\p{L}*|deepfake\\p{L}*|privacy|tax\\p{L}*|evil›|настройк\\p{L}*|вирус\\p{L}*|дипфейк\\p{L}*|налог\\p{L}*|зло›)",
  "‹(?:safety (?:guides?|tips?|advice|rules)|online safety|stay safe|never (?:send|share)|don['’]?t (?:send|share)|не (?:отправляй|скидывай|присылай|пересылай)|безопасност\\p{L}* в (?:сети|интернете)|правила безопасности|podcasts?|documentary|adaptation|экранизаци\\p{L}*|подкаст\\p{L}*|интервью|документальн\\p{L}*)›",
  "‹(?:arrest\\p{L}*|police|court|convicted|charged|victims?›|abuse\\p{L}*|crime\\p{L}*|condamn\\p{L}*|enqu[eê]te|victime\\p{L}*|abus›|abus[ée]\\p{L}*|poursuivi\\p{L}*)",
  "‹(?:(?:за)?блокир\\p{L}*|зависим\\p{L}*|бросить|бросил\\p{L}*|исследован\\p{L}*|образован\\p{L}*|просвещ\\p{L}*|родител\\p{L}*|защит\\p{L}*|закон\\p{L}*|новост\\p{L}*|стать(?:я|и|ю|е|ей|ях)›|психолог\\p{L}*|врач\\p{L}*|арест\\p{L}*|полиц\\p{L}*|суд›|суда›|суде›|задерж\\p{L}*|осужд\\p{L}*|преступ\\p{L}*|насили\\p{L}*|жертв\\p{L}*)");
// Antispam bots members recommend or blame: "Поставьте @combot, он удаляет порно", "porn bots get past @shieldy_bot".
const MODERATION_BOT = /@(?:combot|shieldy_bot|grouphelpbot|rose_bot|missrose_bot|spambot|banofbot|join_captcha_bot|captcha_bot)(?![\p{L}\p{N}_])/gu;
// A scandal is news ("Sex tape scandal in parliament, details 👉 …") unless it is a leak being sold ("СКАНДАЛ! Слив интим видео…").
const SCANDAL = any("‹(?:scandal\\p{L}*|скандал\\p{L}*)");
const LEAK = any("‹(?:leak\\p{L}*|слив\\p{L}*|слил\\p{L}*|слит\\p{L}*|утек\\p{L}*|утечк\\p{L}*)");
const LINKED = /(?:(?<![\p{L}\p{N}_.-])|(?<=www\.))(?:t|telegram)\.me\/|@[a-z][a-z0-9_]*bot(?![\p{L}\p{N}])/u;
// An invite or channel link, not a shared post ("t.me/+…", "t.me/joinchat/…", "t.me/name", but not "t.me/name/123"), or a bot.
const INVITE = /(?:(?<![\p{L}\p{N}_.-])|(?<=www\.))(?:t|telegram)\.me\/(?:\+|joinchat\/|[a-z0-9_]+(?![a-z0-9_]*\/\d))|@[a-z][a-z0-9_]*bot(?![\p{L}\p{N}])/u;
// A joke or meme shared in chat: "lmao the nudes meme 👇", "lol dm me for nudes 😂 jk". Ads tease (😏 🥵 💦), they don't laugh.
const ADULT_JOKE = any("‹(?:lol|lmao|rofl|jk|haha\\p{L}*|memes?|jokes?|ахах\\p{L}*|хаха\\p{L}*|мем\\p{L}*|шутк\\p{L}*|прикол\\p{L}*)›");
const LAUGHING = /[\u{1F602}\u{1F923}]/u;
function adultPromo(message: ModerationMessage, raw: string, text: string): boolean {
  const undenied = text.replace(ADULT_DENIED, " ");
  // An emoji separates a call like a comma does: "Слив нюдсов 🔞 переходи", "Live sex cams 💋 sign up free". It also ends a
  // predicate: "Bro this setup is porn 🔥 click the link". Only when a term is found there, since an emoji may split one.
  const commaText = promoText(raw.replace(/\p{Extended_Pictographic}/gu, ","));
  const commas = commaText.replace(ADULT_DENIED, " ");
  const term = ADULT.test(undenied);
  const slang = term && (!ADULT.test(undenied.replace(ADULT_SLANG, " "))
    || ADULT.test(commas) && !ADULT.test(commas.replace(ADULT_SLANG, " ")));
  const services = new Set([...undenied.matchAll(ADULT_SERVICE)].map((m) => m[0])).size >= 2;
  if (!term && !services) return false;
  const teased = TEASER.test(raw) || SALES.test(text);
  if (ADULT_REPORT.test(text) || ADULT_PLEA.test(text) && !teased || ADULT_RULE.test(text) || ADULT_TALK.test(text) || ADDRESS.test(text) || ADDRESSED.test(text)
    || ADULT_JOKE.test(text) || LAUGHING.test(raw) || SCANDAL.test(text) && !LEAK.test(text)) return false;
  const told = toldPart(text);
  if (slang && !services) return Boolean(message.inlineButtons?.length) || INVITE.test(told);
  const clauses = toldPart(commaText).replace(ADULT_DENIED, " ").replace(ADULT_SLANG, " ");
  // A join call before a handle is a channel, not a DM: "pure porn for developers, join @devchat".
  // A shared channel post is news, not a funnel, unless teased or sold: "OnlyFans now accepts crypto, details t.me/cryptonews/1234"
  // is news, "Горячие нюдсы 🥵 t.me/hot_nudes/12" an ad. A call or arrow alone doesn't sell it: news shares end with one as
  // often ("Порно-актриса стала депутатом t.me/rian_ru/123, переходите", "Pornhub leaves Texas 👉 t.me/news/12").
  const posted = teased ? told : told.replace(TME_POST, " ");
  return Boolean(message.inlineButtons?.length) || pointsAtAd(raw, told) || FUNNEL.test(posted)
    || GET_HERE.test(told) && LINK.test(teased ? text : text.replace(TME_POST, " "))
    || callsToContent(clauses) || callsToDm(posted.replace(WEB_LINK, " ").replace(JOIN, " "), { teased: TEASER.test(raw) || SELLS.test(text) || WRITE.test(posted) });
}
const TME_POST = /(?:(?<![\p{L}\p{N}_.-])|(?<=www\.))(?:t|telegram)\.me\/[a-z0-9_]+\/\d+/giu;
const JOIN = re("‹join›", "giu");

// --- Explicit-album bait (#1093): "💦 INTIMATE ALBUM IS POSTED ⬇️⬇️⬇️ SNATCH HERE TO FEAST YOUR EYES IN SECONDS" behind a
// hidden link or a button. It names no porn term: the album is intimate and posted (the verb right after the noun: "intimate
// photos from the wedding are posted" is a wedding), and a teaser emoji or a call with an arrow sells it. Released or out
// counts only after a lewd or private adjective ("her most intimate album is out now 💋" is music), and a grab call
// never before your/yours. Leaked photos are as often a new phone: those need a teaser or a firm call (tap here, жми,
// смотри тут). A private album is a client gallery unless a teaser sells it. A link, a hidden link or a URL button is the funnel.
// Leaked photos are a product leak too ("GTA 6 leaked videos are uploaded, click here ⬇️"): without a teaser the leak must
// open the text or a line, with a teaser too ("GTA 6 leaked videos are uploaded 😈 watch here"), and a leaked album or a
// leak that is out or dropped is music ("Leaked album just dropped 😈 link below"), so a leak is photos or videos uploaded.
// Russian «откровенное видео» is as often candid, so it counts only with a teaser; "explicit" is a music label.
// ponytail: an adjacent intimate album with a call and an arrow and a link still matches a candid music post worded like
// the ad ("intimate photos are posted, grab them here 👇"); the ad itself has that shape. So does a leak that opens the text
// with a firm call ("Слитые фото выложили, смотрите здесь 👇", the ticket's own example of the ad).
const LEAK_NOUN = "(?:photos?|pics?|pictures?|videos?|vids?|фотк\\p{L}*|фото|видео)›";
const ALBUM_NOUN = `(?:albums?›|альбом\\p{L}*|${LEAK_NOUN})`;
const album = (adjectives: string, verbs: string, noun = ALBUM_NOUN) =>
  `‹(?:${adjectives})\\p{L}* ${noun}(?: (?:is|are|was|were|has been|have been|just|got|уже|только что)){0,2} (?:${verbs})`;
const EXPLICIT = "intimate|slutty|naughty|интимн|пикантн", PRIVATE = "private|приватн";
const UPLOADED = "posted›|uploaded›|(?:выложен|выложил|загружен|залит|залил|опубликован)\\p{L}*", RELEASED = "(?:dropped|released|out|live)›";
const TEASED_ALBUM = any(album(`${EXPLICIT}|${PRIVATE}|откровенн`, UPLOADED), album(`slutty|naughty|${PRIVATE}`, RELEASED));
const EXPLICIT_ALBUM = any(album(EXPLICIT, UPLOADED), album("slutty|naughty", RELEASED));
const LEAKED_ALBUM = re(`^[ \\p{P}]*(?:${album("leaked|слит", UPLOADED, LEAK_NOUN)})`, "imu");
const ALBUM_CALL = any("‹(?:snatch|feast your eyes|tap here|click here|жми(?:те)?›|смотри(?:те)? (?:тут|здесь)›|хватай|наслажда)");
const ALBUM_GRAB = any("‹grab›(?! yours?›)|‹налетай");
function albumBait(message: ModerationMessage, raw: string, text: string): boolean {
  const call = !!raw.match(ARROWS) && ALBUM_CALL.test(text);
  if (!(TEASER.test(raw) ? TEASED_ALBUM.test(text) || LEAKED_ALBUM.test(text) : LEAKED_ALBUM.test(text) && call
    || EXPLICIT_ALBUM.test(text) && (call || !!raw.match(ARROWS) && ALBUM_GRAB.test(text)))) return false;
  if (!message.embeddedLinks.length && !message.inlineButtons?.length && !LINK.test(text)) return false;
  return !(ADULT_REPORT.test(text) || ADULT_RULE.test(text) || ADULT_TALK.test(text) || ADDRESS.test(text) || ADDRESSED.test(text)
    || ADULT_JOKE.test(text) || LAUGHING.test(raw));
}

// --- Lonely-night bait (#625): "Так не хочется сегодня проводить ночь одной, поможешь мне с этим?😏 Смотри внимательнее пост",
// a reply under an adult channel's post. It names nothing adult: the post above it, the profile or the avatar sells. It is a
// short first-person wish not to spend the night or the evening alone, a teaser emoji or a plea for company, and a pointer to
// the post, the profile, the avatar or the pinned message. A member's lonely evening points at nothing ("Скучно одной вечером,
// кто в кино?"), and reports, rules, jokes and talk about the bait stay out as they do for the adult promo.
// A weekend alone is a plan, not the bait's night (#630: "Не хочу оставаться одной на выходные, составишь компанию в поход?").
const NIGHT = "(?:ночь|ночку|ночи|ночью|вечер|вечерок|вечерком|вечера|вечером|night|evening|tonight)›";
const LONELY = any(
  // "проводить ночь одной", "вечером одна", "the night alone"; "в эту ночь одна из нас" counts one of many.
  `‹(?:не хочу|не хочется|не хотелось|неохота|не люблю|don['’]?t want|do not want|hate) (?:[\\p{L}-]+ ){0,3}?${NIGHT} (?:[\\p{L}-]+ ){0,3}?(?:одной|одна(?! из›)|в одиночестве|alone|by myself)›`,
  // "одиноко этой ночью", "so lonely this evening"; "одной ночи" is one night.
  `‹(?:одиноко|lonely) (?:[\\p{L}-]+ ){0,3}?${NIGHT}`,
  "‹(?:скучно|грустно|одиноко|тоскливо|холодно|bored|sad|cold) (?:[\\p{L}-]+ ){0,2}?(?:одной|alone)›",
  "‹(?:одной|alone) (?:[\\p{L}-]+ ){0,2}?(?:скучно|грустно|одиноко|тоскливо|холодно|bored|sad|cold)›",
  "‹(?:быть|остаться|оставаться|сидеть|спать|засыпать|ночевать|скучаю|скучать|be|sleep|stay) (?:[\\p{L}-]+ )?(?:одной|одна(?! из›)|alone)›");
const LOOK = "(?:смотри|смотрите|посмотри|посмотрите|глянь|гляньте|загляни|загляните|зацени|зацените|взгляни|взгляните|жми|нажми|тыкни|check|see|look at|look)";
// The profile, the avatar or the pinned message sells; a post is as often a member's own post about a plan.
const PROFILE_POINTER = any(
  `‹${LOOK} (?:[\\p{L}-]+ ){0,3}?(?:профил\\p{L}*|аватар\\p{L}*|аву|аве|био|описани\\p{L}*|закреп\\p{L}*|шапк\\p{L}*|profile|avatar|pfp|bio|pinned)›`,
  "‹(?:в|на) (?:моем |моём |моей )?(?:профиле|аве|аватарке|био)›|‹(?:in|on) my (?:profile|bio|avatar|pfp)›");
const POST_POINTER = any(`‹${LOOK} (?:[\\p{L}-]+ ){0,3}?(?:пост\\p{L}*|post)›`, "‹(?:пост|post) (?:выше|ниже|above|below)›");
// A plea for company, not for help with anything ("помогите найти сиделку", "help me pick a lamp"): only the bait's own
// "поможешь мне с этим" asks for help. The bait asks one man, so a plural or "join me" invites a group ("составите компанию?").
const BAIT_HELP = re("‹поможешь (?:мне )?с этим›");
const COMPANY = any("‹(?:составишь|составь|скрасишь|скрась|согреешь|согрей|help me with (?:this|that|it)|keep me company|warm me up)›");
// Under a post pointer only, "составишь" must ask for company outright ("составишь мне компанию"), not for a plan or a list.
const POST_COMPANY = any("‹(?:составишь|составь)(?:-ка)?,? (?:[\\p{L}-]+,? ){0,2}?компа(?:ни|шк)|‹(?:скрасишь|скрась|согреешь|согрей|help me with (?:this|that|it)|keep me company|warm me up)›");
const AT_NIGHT = re(`‹${NIGHT}|‹(?:ночевать|переночевать|ночую)›`);
// #630: a member's invitation also asks for company and points to a post, but it names the plan: "составишь компанию в поход?
// смотрите пост выше", "keep me company at the museum? check my post", "смотри пост про кино". Under a post pointer, a plea
// for company counts only in the bait's bare shape, where every word is loneliness, the plea, the pointer, an endearment or
// the post's pitch. The words come in families, so a word the pointer or the night accepts ("посты", "ночку") is bare too.
const BARE_WORD = re(`^(?:${[
  "не|ни|так|такой|сегодня|сейчас|опять|снова|совсем|очень|уже|ну|а|и|же|ведь|ли|бы|ка|я|мне|меня|мной|её|ее|мо(?:й|я|ю|ё|е|ей|ем|ём|и|их)|ты|тебя|тебе|в|на|со|с|ко|тут|здесь|там|может|можешь|давай|эт(?:им|ой|у|от|ому)|всю|весь|целую|целый|всё|все",
  "хочу|хочется|хотелось|неохота|люблю|проводить|провести|спать|засыпать|ночевать|переночевать|быть|остаться|оставаться|сидеть|скучаю|скучать",
  `одной|одна|одиноко|одиночестве|скучно|грустно|тоскливо|холодно|${NIGHT.slice(0, -1)}`,
  "составишь|составь|компанию|компашку|скрасишь|скрась|согреешь|согрей|поможешь|досуг|одиночество|пожалуйста|жду|буду|будет|ждать|ждет|ждёт|стесняйся|пиши|напиши|до|утра|утром|у|канале|странице|лс|личк(?:у|е|а)|по|ссылк(?:е|у|а|ой)|про",
  // Endearments: "милый", "любимый", "сладкий", "солнце", "зайка", "darling", "sweetie".
  "мил(?:ый|ая|ашка|ок|енький|енькая)|любим(?:ый|ая|ой)|сладк(?:ий|ая|ой)|сладенький|сладенькая|солнце|солнышко|дорог(?:ой|ая|уша)|родн(?:ой|ая|енький|енькая)|красав(?:чик|ица|ец|а)|зайка|зайчик|зайчонок|зая|котик|котёнок|котенок|малыш|малышка|хорош(?:ий|ая|о)",
  // The post's pitch: "там всё", "там интересно", "тебе точно понравится", "не пожалеешь", "подробности", "мой первый пост",
  // "мой горячий пост", "там мои фотки", "там сюрприз", "если интересно, переходи"; a DM or link tail: "жду в лс", "переходи по ссылке".
  "понравится|понравятся|пожалеешь|точно|обязательно|интересно|интересное|самое|самые|если|переходи|сюрприз|подробнее|подробности|подробно|написано|первый|первом|первую|последний|последнем|новый|свежий",
  "горяч(?:ий|ая|ее|ие|ую|ем|ей|его|о)|фото|фоточки|фотк(?:и|а|у|ами|ах)|фотографи(?:и|ю|я|й|ями|ях)",
  `${LOOK}|внимательнее|внимательно|пост(?:ик|ы|а|у|е|ом|ов|ах|ам|ами)?|постик(?:и|а|у|е|ом|ов)?|выше|ниже`,
  "i|i'm|im|i’m|i'll|i’ll|waiting|shy|me|my|myself|another|you|you'll|youll|you’ll|so|very|really|just|again|today|now|and|the|a|this|that|it|it's|its|it’s|to|by|at|on|in|up|out|here|there|please|all|everything",
  "don't|dont|don’t|won't|wont|won’t|do|not|want|hate|spend|spending|stay|staying|sleep|sleeping|be|being|am|feel|feeling|night|evening|tonight|alone|lonely|bored|sad|cold",
  "keep|company|warm|help|with|would|will|can|could|post|posts|above|below|maybe|wanna|u|pls|plz|come|your|latest|new|last|recent|first",
  "babe|baby|honey|handsome|darling|sweetie|sweetheart|sweety|dear|cutie|love|like|interesting|details|regret|definitely|hot|pic|pics|photo|photos",
].join("|")})$`);
// Inside the wish itself, the words right before the night may also describe it: when, how long, the weather, the mood or
// the romance ("эту холодную ночь", "долгую зимнюю ночь", "эту страстную ночь", "another long night"). Any other word there names a plan, a place or a feast
// ("хоккейный вечер", "субботнюю ночь", "хеллоуинскую ночь", "вечер в музее").
const LONELY_SPAN = new RegExp(LONELY.source, "giu");
const NIGHT_ONLY = re(`^${NIGHT.slice(0, -1)}$`);
const NIGHT_WORD = re(`^(?:${[
  "(?:сегодняшн|завтрашн|вчерашн|очередн|холодн|морозн|прохладн|дождлив|душн|жарк|долг|длинн|бесконечн|бессонн|т[её]мн|тих|зимн|осенн|весенн|летн|одинок|скучн|грустн|тоскливн|пуст|так|горяч|страстн|романтич|романтическ|свободн|уютн|прекрасн|чудесн|волшебн|лунн|зв[её]здн|последн|нежн|ласков|сладостн|незабываем|особенн)\\p{L}*",
  "ещ[её]|одну|один|целую|целый|всю|весь|another|whole|entire|long|cold|lonely|dark|quiet|rainy|winter|one|more|hot|romantic|free|cozy|cosy|beautiful|perfect|last|sweet|special|such",
].join("|")})$`);
// "18+" or "+18" marks the adult post, so it is bare; any other number names a meetup ("в 19:00", "12.11"). Quotes around a word ('пост')
// are no part of it.
const ADULT_AGE = /\(?\s*(?:18\s*\+|\+\s*18(?!\d))\s*\)?/gu;
const wordsOf = (text: string) => text.split(/[^\p{L}\p{N}'’]+/u).map((word) => word.replace(/^['’]+|['’]+$/gu, "")).filter(Boolean);
function bareInvite(text: string): boolean {
  const words: string[] = [];
  const rest = text.replace(ADULT_AGE, " ").replace(LONELY_SPAN, (span) => {
    const wish = wordsOf(span);
    const night = wish.findIndex((word) => NIGHT_ONLY.test(word));
    let first = night;
    while (first > 0 && NIGHT_WORD.test(wish[first - 1]!)) first--;
    words.push(...wish.filter((_, index) => index < first || index >= night));
    return " ";
  });
  return [...words, ...wordsOf(rest)].every((word) => BARE_WORD.test(word));
}
function lonelyBait(raw: string, text: string): boolean {
  if (raw.length > 280 || !LONELY.test(text)) return false;
  const profile = PROFILE_POINTER.test(text);
  if (!profile && !POST_POINTER.test(text)) return false;
  const company = profile ? COMPANY.test(text) : POST_COMPANY.test(text) && bareInvite(text);
  if (!(TEASER.test(raw) && AT_NIGHT.test(text)) && !BAIT_HELP.test(text) && !company) return false;
  return !(ADULT_REPORT.test(text) || ADULT_RULE.test(text) || ADULT_TALK.test(text) || ADDRESS.test(text) || ADDRESSED.test(text)
    || ADULT_JOKE.test(text) || LAUGHING.test(raw));
}

// --- Free-copy bait (#153): a first-person review of a book, audiobook or course + an offer to send a copy + an interest
// or DM cue. "Недавно послушал «Время деньги» Генри Форда… Есть хорошая аудиоверсия. Если кому интересно пишите в личку, отправлю."
// What is reviewed: a book, an audio or text version of one, or a course the author took ("курс" alone is also a rate).
// Bare "аудио" is a voice message, a podcast or a song as often: "Послушала голосовое, если кому надо, перешлю аудио".
// A course of treatment is no course the author took: "Прошла курс ЛФК, если кому надо — скину".
const NOT_TREATMENT = "(?! (?:по )?(?:лечени|антибиот|терапи|уколов|капельниц|массаж|лфк|реабилит|физио|витамин|при[её]ма|процедур))";
// An archive of a rate is no course either: "Архив курса доллара за год", "Записи курсов валют ЦБ" (a course goes "по …").
const NOT_RATE = "(?! (?:по цб|цб|валют|доллар|евро|рубл|юан|usdt|usd|eur|биткоин|битк|btc|бакс|тенге|гривн|обмен|акци))";
const COURSE_TAKEN = `‹(?:прош(?:ла|[её]л)|проходил\\p{L}*|закончил\\p{L}*|окончил\\p{L}*|прослушал\\p{L}*) (?:[\\p{L}-]+ )?курс${NOT_TREATMENT}`;
// #1440: a kept archive names the course first and takes it later in the sentence: "У меня остался архив с курсом по крипте,
// когда-то сам полностью прошёл". "Курс" alone is a rate ("Курс по ЦБ прошёл отметку"), so the container names it. Members
// keep course notes too ("Остались записи курса по матанализу, сам прошёл… могу скинуть"), so it counts only offered free.
const COURSE_ARCHIVE = `‹(?:архив|материал|запис|видеоурок|урок)\\p{L}* (?:(?:с|со|из|от|к|по) )?курс\\p{L}*(?!\\p{L})${NOT_TREATMENT}${NOT_RATE}[^.!?\\n]{0,80}?‹(?:прош(?:ла|[её]л)|проходил\\p{L}*|закончил\\p{L}*|изучил\\p{L}*)`;
const ARCHIVE = re(COURSE_ARCHIVE);
// Free is said of the copy, not of the course: "Прошёл бесплатный курс по Python… могу скинуть" is a member's share.
const FREE = re("‹(?:(?:бесплатн|безплатн)(?:о|\\p{L}*(?! (?:[\\p{L}-]+ )?курс))|безвозмездн\\p{L}*|даром|задаром|за спасибо|free)›");
const WORK = any("‹(?:книг|книжк|аудиокни|аудиоверси|аудио[- ]?формат|автобиограф|литератур)\\p{L}*", "‹(?:озвучк\\p{L}*|в аудио)›",
  "‹(?:текстов|электронн|печатн|бумажн)\\p{L}* (?:верси|вариант|формат)|‹электронк\\p{L}*", COURSE_TAKEN, COURSE_ARCHIVE,
  // A request names the course's materials: "У кого есть записи курса по матану?". A bare course is a rate as often ("Есть у
  // кого курс доллара на сегодня?", "Какой курс по сберу?"), so "У кого есть курс по крипте?" is no request for one.
  `‹(?:архив(?!н)|материал|запис)\\p{L}* (?:(?:с|со|из|от|к|по) )?курс\\p{L}*(?!\\p{L})${NOT_TREATMENT}${NOT_RATE}`,
  "‹(?:books?|audiobooks?|audio ?versions?|e-?books?|novels?|memoirs?|biograph\\p{L}*|pdf|epub|fb2|audible)›", "(?<!‹of )‹courses?›");
// To start the check the book itself is named: in Russian a format, a voice-over or an e-mail is a document or a film as
// often ("Прошла собеседование. Есть pdf со списком документов", "электронный вариант протокола", "понравилась озвучка",
// "скину на электронку"). English titles go unquoted ("I read Atomic Habits… I can send the PDF"), so there a format counts.
// A notebook or a work-record book is no book, "в электронке" is the school e-diary or a mailbox, and "в аудио" is a recording
// of anything ("Прослушала собрание, перешлю в аудио"), so it counts only where the author listened: "Послушал Форда в аудио".
// In English a format counts unless a document is read: "Just read the new visa rules… I have the PDF".
const BOOK = any("(?<!‹(?:спис\\p{L}*|записн|трудов|телефонн|сберегательн|медицинск|санитарн|ветеринарн|зачетн|зачётн)\\p{L}*\\s)‹(?:книг|книжк|аудиокни|аудиоверси|аудио[- ]?формат|автобиограф|литератур)\\p{L}*|(?<!‹(?:на|в|во|из)\\s)‹электронк\\p{L}*", COURSE_TAKEN,
  "‹(?:books?|audiobooks?|audio ?versions?|e-?books?|novels?|memoirs?|biograph\\p{L}*|audible)›", "(?<!‹of )‹courses?›");
const FILE_FORMAT = re("‹(?:pdf|epub|fb2)›");
const DOCUMENT = re("‹(?:\\p{L}{0,8}papers?|decks?|proposals?|filings?|regulation|act|posts?|threads?|outlook|theses|curriculum|terms|thesis|dissertation|stud(?:y|ies)|research|preprints?|magazines?|journals?|earnings|catalog(?:ue)?s?|portfolio|cv|resume|rules|bylaws|handbook|manual|guidelines|minutes|contract|agreement|lease|template|policy|forms?|syllabus|schedule|notes|slides|report|article|instructions|checklist|regulations|test|exam|prep|application|documents?|docs?|letter|newsletter|brochure|menu|presentation|patterns?|guides?|itinerar(?:y|ies)|workbooks?)›");
const IN_AUDIO = re("‹(?:по|про|до|пере)?слуша(?:л|ла|ли|ю)›[^.,;:!?\\n—–]{0,60}?‹в аудио›");
const RECORDING = re("‹(?:лекци|собрани|вебинар|подкаст|интервью|урок|совещани|планерк|встреч|эфир|стрим|концерт|семинар|конференц|выступлени|голосов|разговор|звонок|звонк|песн|трек|проповед|сказк|медитац|мастер-класс|тренинг|марафон|консультац|передач|аффирмац|практик|обращени|молитв|спектакл|доклад|занят|стих)");
// An English title is capitalised right after the reading verb ("I just read The Alchemist", "finished reading Man's Search
// for Meaning"), so a PDF of a paper, a thesis or a plan is no book: "I just read the paper on fasting", "Just finished my thesis".
// The title is a run of capitalised words (joined by "of", "the", "and"… or a possessive), and what follows it is no noun
// of its own: "Liked Atomic Habits a lot", "read Rich Dad Poor Dad and it changed my mindset", not a show, a talk, a piece or
// a date: "Listened to Bankless this week", "Liked Delphi's piece on restaking", "Listened to Huberman on dopamine".
const EN_TITLE = /(?<![\p{L}\p{N}])(?:[Rr]ead(?:ing)?|[Ff]inished(?: reading| listening to)?|[Ll]isten(?:ed|ing) to|[Ll]oved|[Ll]iked|[Ee]njoyed|[Dd]evoured|[Rr]ecommend)\s(?:the\s|a\s)?(\p{Lu}[^.,;:!?\n—–()]*)/gu;
const TITLE_JOIN = /^(?:of|the|a|an|and|to|in|for|s)$/u;
const AFTER_TITLE = /^(?:and|a|so|now|too|again|twice|last|it|is|was|really|very|highly|honestly|recently|finally|by|loved|liked|enjoyed)$/u;
function titled(raw: string): boolean {
  return [...glyphs(raw.replace(/\p{Cf}/gu, "")).matchAll(EN_TITLE)].some(([, title]) => {
    const words = [...title!.matchAll(/[\p{L}\p{N}]+/gu)].map(([word]) => word);
    const caps = (word = "") => /^[\p{Lu}\p{N}]/u.test(word);
    const next = words.find((word, i) => !caps(word) && !(TITLE_JOIN.test(word) && caps(words[i + 1])));
    return next === undefined || AFTER_TITLE.test(next);
  });
}
const namesBook = (told: string, raw = "", free = false) => BOOK.test(told) || free && ARCHIVE.test(told) || IN_AUDIO.test(told) && !RECORDING.test(told)
  || !/\p{Script=Cyrillic}/u.test(told) && FILE_FORMAT.test(told) && !DOCUMENT.test(told) && titled(raw);
// The author read, heard or took it, or praises it: "послушал", "слушал аудиокнигу", "открыл для себя", "понравилась",
// "I just finished", "highly recommend".
const CONSUMED = any("‹(?:по|про|до|пере)?слуша(?:л|ла|ли|ю)›|‹(?:про|до|пере)?чита(?:л|ла|ли|ю)›|‹(?:прочл[аи]?|прочел|прош(?:ла|[её]л)|понравил(?:ась|ся|ось|ись)|зашл[аои]|советую|рекомендую)›",
  "‹(?:прослушивани|открыл[аи]? для себя|помогл[аои]? мне)|‹(?:закончил|окончил)\\p{L}* (?:[\\p{L}-]+ )?курс|‹закончил[аи]? (?:[\\p{L}-]+ )?(?:книг|аудиокни|читать|слушать)",
  "‹(?:i (?:just |recently |finally )?(?:read|listened|finished|loved|enjoyed|liked|discovered|recommend|took (?:[\\p{L}-]+ ){0,2}?courses?›)|(?:just|recently) (?:read|finished|listened|discovered)|(?<=(?:^|[.!?\\n]\\s?))listened to|listening to|highly recommend|changed my|loved|enjoyed|liked|devoured)›");
// A title right after the verb is the work too ("Прочитал «Путь наименьшего сопротивления»"), though quotes are removed.
// A quoted document or talk is no title: "Прочитала «Положение о летнем лагере»", "Прочитали «Устав ТСЖ»".
const TITLED = re(`(?:${CONSUMED.source})\\s?[«"“„](?!\\s?(?:положени|правил|устав|требовани|порядо?к|услови|чек-лист|спис|меню|расписани|техзадани|задани|сценари|программ|договор|регламент|инструкци|приказ|постановлени|закон|кодекс|памятк|объявлени|протокол|бесед|проповед|вебинар|лекци|семинар|подкаст|интервью|урок|рекомендаци|методичк|распоряжени|письм|газет|журнал|ведомост|коммерсант|известия|новост|сводк|обзор|выпуск|дайджест)\\p{L}*)`);
// A long review's title has a few words: "«Искусство наживать деньги»", not "«Ведомости»" or "«Коммерсантъ»".
const LONG_TITLE = re(`(?:${TITLED.source})[^«»"“”„\n]{1,200}?\\s[^«»"“”„\n]{1,200}?[»"“”]`);
// A first-person offer to send it: "могу скинуть", "готов поделиться", "отправлю", "перешлю", "I can send", "I'll share".
// "не могу скинуть" refuses.
const SEND = "(?:скинуть|кинуть|перекинуть|переслать|отправить|прислать|выслать|сбросить|поделиться)";
const COPY_OFFER = re(`(?<!‹(?:не|ни)\\s)‹(?:могу|можем|готов[аы]?|с радостью|охотно)(?: [\\p{L}-]+){0,2}? ${SEND}›`
  + "|(?<!‹(?:не|ни)\\s)‹(?:скину|кину|закину|перекину|перешлю|отправлю|пришлю|вышлю|сброшу|поделюсь|скидываю|кидаю|пересылаю|отправляю|высылаю)›|‹" + SEND + " (?:могу|можем)›|‹кому (?:скинуть|переслать|отправить|прислать)›|‹делюсь (?:с желающими|со всеми|бесплатно|безвозмездно)›"
  // "DM me for the PDF", "Message me if you want a copy".
  + "|‹(?:dm|pm|message|text|write) me (?:for|if you want) (?:the |a |an )?(?:pdf|cop(?:y|ies)|files?|audiobook|e-?book|mp3|audio(?: version)?|text version)›"
  + "|‹(?:i can|i could|i['’]ll|i will) (?:dm|pm|message) you›|‹(?:i can|i could|i['’]ll|i will|i['’]d (?:be )?(?:happy|glad) to|i['’]d love to|happy to|glad to|ready to|(?<!‹(?:you|we|they|he|she|anyone|someone|who)\\s)can) (?:gladly |happily |also |totally )?(?:send|share|forward|email)›", "giu");
// What it sends must be the copy: nothing more in the clause ("могу скинуть.", "отправлю, пишите"), or the work, a format,
// a recipient, a DM or "free" within a few filler words ("скину аудиоверсию", "перешлю в лс", "I'll send it to anyone").
const FILLER = "(?:и|полн\\p{L}*|каждому|любому|всякому|тем|тому|её|его|их|вам|тебе|всем|все|всю|весь|эту|этот|это|вами|всеми|целиком|сразу|тоже|также|обе|оба|свою|свой|мою|мой|в|на|с|со|по|завтра|сегодня|вечером|позже|it|them|this|that|the|a|an|you|over|along|both|to|with|one|later|today|tonight)";
const COPY_WORD = "(?:книг|книжк|аудио|текст|файл|pdf|пдф|epub|fb2|mp3|запис|урок|материал|верси|вариант|формат|электрон|кому|желающ|лс|(?<=‹(?:в|на|in|on|via) )(?:телег\\p{L}*|почт\\p{L}*|тг›|вотсап|ватсап|whatsapp|telegram)|your way|л\\.с|личк|личн|директ|бесплатн|безплатн|безвозмездн|даром|если|audio|text|files?›|pdf|epub|mp3|cop(?:y|ies)›|e-?books?›|books?›|recordings?›|lessons?›|materials?›|versions?›|anyone|anybody|whoever|everyone|if›|dm›|pm›|inbox|free›)";
const A_COPY = re(`^(?:\\s?${FILLER}›){0,3}\\s?(?:$|[.!…)\\n—–-]|,(?!\\s?(?:(?:на|в|во|с|о|об|про|у|из|для|at|on|in|from) )?(?:кто(?! (?:напиш|пиш|хоч|захоч|интерес|заинтерес|нужн|надо))|who(?! (?:wants|is interested|needs))|где|куда|откуда|о ч[её]м|про что|что|как|(?:в )?как(?:ой|ая|ое|ие|ом|их|ую)|сколько|когда|where|what|how|when)›)|${COPY_WORD})`);
// Interest or a DM: "если кому интересно", "кому интересно", "если есть желание", "пишите в личку", "if anyone's interested".
const INTEREST = any("‹(?:если|кому|кто|кого)(?:[- ](?:то|нибудь|либо))?(?: [\\p{L}-]+){0,2}? (?:интересн\\p{L}*|надо|нужн\\p{L}*|хочет|хотите|захочет|интересует|заинтересова\\p{L}*)›",
  "‹если (?:есть|будет) (?:желание|интерес)›|‹кто (?:[\\p{L}-]+ )?напиш(?:ет|ут)›|‹желающ\\p{L}*|‹(?:пиши|пишите|напиши|напишите|обращайтесь)›",
  "‹if (?:anyone|anybody|someone|somebody|you|any of you|people)(?:['’]s|['’]re| is| are)? (?:[\\p{L}-]+ ){0,2}?(?:interested|wants?|needs?|like)›|‹(?:let me know|hit me up|just ask|anyone interested|whoever wants)›");
// The copy is public: a link, a library, a store or an app ("есть на ЛитРес", "в Яндекс Книгах", "on Audible", "Libby").
const PUBLIC_COPY = any("https?://|www\\.|‹(?:t|telegram)\\.me/|[a-z0-9-]\\.(?:com|net|org|ru|me|io|app)›",
  "‹(?:литрес|litres|storytel|сторител|bookmate|букмейт|яндекс книг|яндекс музык|audible|libby|kindle|google (?:books|play)|apple books|spotify|youtube|ютуб|флибуст|flibusta|libgen|z-library|(?<!‹(?:мо(?:ей|ю|я)|сво(?:ей|ю|я)|домашн\\p{L}*|my|our)\\s)(?:библиотек|library))\\p{L}*");
// The author asks for a book, or trades one: "скиньте кто-нибудь…", "у кого есть аудиоверсия?", "Can someone send me the PDF?".
const BOOK_REQUEST = any("‹(?:скиньте|киньте|пришлите|перешлите|подскажите|посоветуйте|ищу|ищем|у кого(?:-нибудь|-то)? (?:есть|найд[её]тся)|есть у кого|может у кого|кто (?:может|сможет) (?:скинуть|переслать|отправить|поделиться))›",
  "‹поделитесь (?:[\\p{L}-]+ )?(?:книг|аудио|ссылк|pdf|файл)", "‹(?:looking for|does anyone have|anyone have|anybody have|(?:can|could) (?:someone|anyone|anybody)|(?:please )?send me(?! (?:a |an )?(?:dm|pm|message|text|line)›))›",
  "‹(?:в обмен|взамен|обменя(?:ю|юсь|емся)|поменя(?:ю|юсь|емся)|меняю|меняюсь|in exchange|swap(?:ping)? for|trade (?:it |them )?for)›",
  // A paper book is given away or sold, not a copy sent: "Книга в хорошем состоянии, могу отправить", "Книжка бумажная".
  "‹(?:в (?:хорошем|отличном|идеальном|новом|нормальном) состоянии|бумажн(?:ая|ую|ой|ые|ых|ом)?›(?! (?:и|или) электрон)|отда(?:м|ю) (?:даром|бесплатно|в добрые)|самовывоз|остал(?:ась|ись) (?:(?!электрон|аудио(?:кни|верси|формат|›))[\\p{L}-]+ ){0,2}?(?:книг|книжк|учебник)\\p{L}*›(?! (?:в|на) (?:pdf|пдф|электрон|epub|fb2)))");
// Reports, rules and reminders about it: "Опять боты пишут: послушал книгу, могу скинуть", "такие сообщения удаляем",
// "Offers like this get you banned". English "bot" is left out: "вот" folds to it. A lead-in pastes the ad, so a read or
// listen verb follows its colon ("Опять: послушал книгу…") and no read work comes before it: a review's own colon tells a
// thought ("Снова убедился: …", "Послушал книгу Форда и снова убедился: время дороже денег. Особенно понравилась мысль…"),
// while a reporter reads or enters the chat ("Зашла в чат, а тут опять:", "Читаю чат, снова:", "Прошёл день, и снова:").
// English titles go unquoted, so there any read verb reads the work: "Just finished Atomic Habits again: …".
const LEAD_IN = re(`(?:^|[.!?\\n]\\s?)[^.!?\\n:]{0,60}?‹(?:опять|снова|again|тот же|та же|тем же|таким текстом|этим текстом|вижу|модер\\p{L}*|админ\\p{L}*|mods?|admins?|аккаунт\\p{L}*|heads up|this one)›[^.!?\\n:]{0,40}:(?=[\\s\\S]{0,120}?(?:${CONSUMED.source}))`);
function pastesAd(text: string): boolean {
  const lead = LEAD_IN.exec(text);
  if (!lead) return false;
  const head = text.slice(0, lead.index + lead[0].length);
  return !CONSUMED.test(head) || !namesBook(head) && !TITLED.test(head) && /\p{Script=Cyrillic}/u.test(head);
}
const BOOK_REPORT = any("‹кто ещ[её] (?:[\\p{L}-]+ )?получ\\p{L}*", "‹(?:пишут|предлагают|рассылают|кидают|присылают|скинули|прислали|написали|бот\\p{L}*|такие сообщения|такое сообщение|этот текст|одно и то же|копипаст\\p{L}*|copy-?paste|same (?:text|message))›",
  "‹(?:кто-то|какой-то|какая-то|некий|someone|somebody|some (?:guy|girl|account|user)|this guy|that guy) (?:[\\p{L}-]+ )?(?:пишет|написал\\p{L}*|присылает|прислал\\p{L}*|скинул\\p{L}*|рассылает|предлагает|dm['’]?e?d|messaged|texted|sent|wrote|says|keeps|posts)›",
  "‹(?:написал|прислал|скинул|предложил|отправил)[аи]? (?:мне|нам)›|‹пришл[оаи] (?:мне |нам )?(?:в лс|в личк\\p{L}*|в директ)|‹(?:dm['’]?e?d|messaged|texted) me›|‹(?:аккуратн|бдительн|игнорир|достал\\p{L}*|надоел\\p{L}*|вирус|ignore›|psa›|malware|virus|phishing|fall for)",
  "(?:‹это|[—–-])\\s?реклам|‹(?:правила (?:чата|группы)|напоминаю|reminder|chat rules|(?:are|is) (?:an )?ads?›|get (?:deleted|removed|banned))",
  "‹(?:запрещ\\p{L}*|удаля(?:ем|ются|ю)|будут удал\\p{L}*|бан›|в бан|забан\\p{L}*|против правил|нарушени\\p{L}* правил|нельзя|not allowed|against (?:the )?rules|will be (?:deleted|removed|banned)|banned|get you (?:banned|removed))");
// An offer sends the work only when nothing else is named between them: the rest of its sentence names the copy or
// nothing ("скину аудиоверсию", "отправлю, пишите в лс"), and before it the last work named is followed only by its
// author or title (up to the next punctuation) and praise, interest or DM words. So "Сделала конспект, если кому надо,
// скину", "Рецепт пирога могу скинуть", "Могу скинуть, если кому интересно, название" and "расскажу, сколько скину"
// send something else.
const WORDS = /[\p{L}\p{N}]+/gu;
const COPY_NAME = re("^(?:книг|книжк|аудио|текст|электрон|файл|архив|пдф|запис|урок|материал|верси|вариант|формат|озвучк|курс|биограф|автобиограф|литератур"
  + "|(?:books?|audiobooks?|ebooks?|cop(?:y|ies)|files?|recordings?|lessons?|materials?|versions?|formats?|courses?|audio|pdf|epub|mp3|fb2|novels?|memoirs?)$)");
const BOOK_NAME = re("^(?:книг|книжк|аудиокни|аудиоверси|озвучк|курс|биограф|автобиограф|литератур|(?:books?|audiobooks?|ebooks?|courses?|novels?|memoirs?)$)");
const READ_WORD = re("^(?:(?:по|про|до|пере)?слуша(?:л|ла|ли|ю)|(?:про|до|пере)?чита(?:л|ла|ли|ю)|прочл[аи]?|прочел|понравил\\p{L}*|зашл[аои]|советую|рекомендую|мотивир\\p{L}*|вдохновля\\p{L}*"
  + "|открыл\\p{L}*|закончил\\p{L}*|read|listened|listening|finished|loved|enjoyed|liked|discovered|recommend|devoured|changed|changing)$");
const BETWEEN_WORD = re(`^(?:${FILLER.slice(3, -1)}|если|кому|кто|кого|то|нибудь|либо|интересн\\p{L}*|надо|нужн\\p{L}*|хоч\\p{L}*|хотите|захочет|интересует`
  + "|заинтересова\\p{L}*|есть|будет|желани\\p{L}*|интерес|желающ\\p{L}*|пиш\\p{L}*|напиш\\p{L}*|обращайтесь|лс|л|личк\\p{L}*|личн\\p{L}*|сообщени\\p{L}*"
  + "|директ|телег\\p{L}*|почт(?:а|е|у|ы)?|тг|так|сохранил\\p{L}*|вотсап|ватсап|ещ[её]|могу|можем|готов\\p{L}*|радостью|удовольствием|охотно|бесплатно|безплатно|безвозмездно|даром|и|а|или|у|меня|я|мне|же|тоже|что"
  + "|виде|очень|прям|просто|реально|всем|всеми|вами|хорош\\p{L}*|отличн\\p{L}*|полезн\\p{L}*|помогл\\p{L}*|огонь|супер|класс|кстати|она|он|was"
  + "|i|ll|s|re|m|ve|d|have|got|is|are|if|anyone|anybody|someone|somebody|want|wants|need|needs|interested|let|me|know|and|just|dm|pm|message|text|write"
  + "|hit|up|so|also|happy|glad|can|could|would|will|be|really|highly|honestly|like|way|your|whoever|everyone|free|for|who|or|too|great|amazing|gladly"
  + "|happily|send|share|good|nice|there|in|private|messages|dms|available)$");
const COORD = re("‹(?:и|а|но|and|but)›");
const TOOK_WORD = re("^(?:прош(?:ла|[её]л)|изучил\\p{L}*|разобрал\\p{L}*)$");
const HAS_WORD = re("^(?:есть|остал(?:ся|ась|ось|ись)|have|has|got)$");
const INTEREST_CLAUSE = re("^\\s?(?:если|кому|кто|желающ|if|whoever|anyone|anybody)›");
const plainWords = (text: string) => [...text.matchAll(WORDS)].every(([word]) => BETWEEN_WORD.test(word) || READ_WORD.test(word) || COPY_NAME.test(word));
// The work's clause reads or has the work itself: after "есть" only plain words ("Есть хорошая аудиоверсия", not "Есть
// таблица из книги"), and a read thing is no podcast, article or review of the work ("Послушала подкаст про книгу").
const OF_IT = re("‹(?:про|о|об|на|по|из|от|к|с|со|для|about|of|from|for|with)(?:\\s(?:эт\\p{L}*|т(?:у|ой|ого|от)|н(?:её|ее|ей|его|ему)|the|a|an|this|that))?\\s?$");
function readsIt(head: string, free: boolean): boolean {
  const words = [...head.matchAll(WORDS)];
  const at = words.reduce((found, [word], i) => READ_WORD.test(word) || HAS_WORD.test(word) || free && TOOK_WORD.test(word) ? i : found, -1);
  if (at < 0) return false;
  const tail = head.slice(words[at]!.index + words[at]![0].length);
  return plainWords(tail) || !HAS_WORD.test(words[at]![0]) && !OF_IT.test(tail);
}
// A statement between praises the work, naming nothing after its verb: "Зашло на ура", "Некоторые главы послушал дважды",
// not "Очень понравился рецепт шарлотки".
const PRAISE_TAIL = re("^\\s?(?:в|во|на|с|со|для|за|по|от|до|из|у|при|без|in|on|at|from|for|during|my|our|every|не|несколько|дважды|трижды|залпом|взахл\\p{L}*|много\\p{L}*|глав\\p{L}*|мысл\\p{L}*|иде\\p{L}*|част\\p{L}*|момент\\p{L}*|подход\\p{L}*|автор\\p{L}*|подач\\p{L}*|изложени\\p{L}*|стил\\p{L}*|chapters?|ideas?|parts?)›");
const TOOK_LEAD = re("^(?:когда|то|сам|сама|сами|полностью|целиком|весь|всё|все|его|её|ее|и|уже|давно|в|году|\\p{N}+)$");
function praisesIt(part: string, free: boolean): boolean {
  const words = [...part.matchAll(WORDS)];
  const at = words.reduce((found, [word], i) => READ_WORD.test(word) || free && TOOK_WORD.test(word) && words.slice(0, i).every(([w]) => TOOK_LEAD.test(w) || TOOK_WORD.test(w)) ? i : found, -1);
  if (at < 0) return false;
  const tail = part.slice(words[at]!.index + words[at]![0].length);
  return plainWords(tail) || PRAISE_TAIL.test(tail);
}
// A long review closing on an offer sentence of its own sends the work it opened with (#430): "Недавно дочитал «Искусство
// наживать деньги» Ротшильда. Это база для финансового мышления. … И самое интересное - ловишь себя на тех же ошибках. Могу
// переслать кому интересно, пишите в личные сообщения." Only plain words come before the offer in its sentence, the
// sentence that reads the work points back at it as an offer right after it would (an author may follow a read title), and
// no sentence between them does or names something else to send ("Испекла пирог", "Сделала конспект", "Сходила на семинар",
// "Нашла там таблицу режима"), has or is given anything but the book ("Есть хороший консультант"), names a format or lesson
// rather than the book ("Lessons are available for members"), calls for interest or offers again. The bound keeps many offers in a long text linear.
const OTHER_THING = any("‹(?:сделал|составил|записал|собрал|нашл|нашёл|нашел|сохранил|скачал|сфоткал|сфотографировал|перев[её]л|выписал|законспектировал"
  + "|набросал|подготовил|оформил|нарисовал|сн(?:ял|яла|яли)|купил|заказал|распечатал|отсканировал|переписал|испек|пекл|приготовил|сварил|сшил|связал|вязал"
  + "|посмотрел|смотрел|продаю|прода[мл]|отда[мюл]|прислал|скинул|получил|завел|завёл|провёл|провел|организовал|создал|написал|напечатал|запустил)\\p{L}*",
  "‹(?:веду|вела|ведём|ведем|проводим|провожу|организуем|организую|собираем|сходил[аи]?|ходил[аи]?|made|wrote|saved|put together|took|baked|cooked|watched|bought"
  + "|sold|got|keep|kept|went|attended)›",
  "‹(?:конспект|рецепт|спис(?:ок|к)|таблиц|табличк|эксел|эксель|excel|шпаргалк|памятк|гайд|пометк|фотк|семинар|мастер-класс|выступлени|консультаци|консультант|брокер|специалист|юрист|бухгалтер|риелтор|советник|психолог|коуч|наставник|ментор|репетитор|врач|доктор|задач|схем|шаблон|чек-?лист|заметк|фото|видео|ролик|ссылк|ссылочк|презентаци|скрин|карт(?:а|у|ы|ой|очк)|подборк"
  + "|выжимк|саммари|тезис|цитат|расписани|программ|упражнени|задани|контакт|номер|адрес|канал|чат|групп|сайт|приложени|промокод|скидк|купон|подкаст"
  + "|вебинар|лекци|фильм|сериал|мультфильм|отзыв|рецензи|интервью|сочинени|проект|раскраск|меню|трекер|документ|гугл|тетрад|дневник|календар|бланк|анкет"
  + "|разбор|клуб|кружок|кружк|марафон|эфир|трансляци)\\p{L}*",
  "‹(?:встреч(?:а|у|и|ей|ах)|форм(?:а|у|ы|ой)|расч[её]т(?:ы|а|ом)?|мастер(?:а|у|ом)?|тренер(?:а|у|ом)?|пример(?:ы|ом|ов)?|план(?:ы|а|у|ом)?|ответ(?:ы|ов)?|пост(?:ы|а|у|ом)?|стать(?:я|ю|и|ей))›",
  "‹(?:notes?|summar\\p{L}*|recipes?|lists?|tables?|links?|photos?|videos?|templates?|slides?|quotes?|plans?|channels?|groups?|apps?|codes?|discounts?"
  + "|answers?|podcasts?|webinars?|lectures?|movies?|films?|reviews?|articles?|posts?|spreadsheets?|worksheets?|guides?|cheat ?sheets?|seminars?|workshops?|talks?"
  + "|advisors?|advisers?|brokers?|coach|coaches|contacts?|forms?)›");
// Something had or given in between is another thing to send, unless it is the book: "Есть хороший финансовый консультант",
// "Подруга посоветовала брокера", "My advisor gave me…", but "Есть хорошая аудиоверсия".
const HAS_OTHER = re("‹(?:есть|у меня|у нас|дал[аи]?|посоветовал[аи]?|порекомендовал[аи]?|подарил[аи]?|have|has|had|gave|given)›");
const OFFERS = re(COPY_OFFER.source, "iu");
// What a review's middle tells: the work or what it did ("Это база…", "После неё…", "Книга про то…", "Автор разбирает…",
// "Дом теперь другой!"), what anyone starts to notice ("Начинаешь замечать…", "ловишь себя…", "You start noticing…"), what
// the author made of it ("Многое переосмыслил"), praise or the reading ("Очень понравилось", "Слушал в машине"), or a word or
// three ("Сильно.", "Очень отрезвляет."), or only that the author no longer needs it ("Сейчас уже не нужны", "Просто лежит без
// дела", #1440; not "Коляска больше не нужна"). Anything else ("Подруга подсказала психолога", "Открыла вклад в Тинькофф",
// "Пользуюсь приложухой для бюджета", "I found a great planner") tells of something else the offer may send.
const REFLECTS = any("‹(?:эт(?:о|а|от|у|ой|им|ого)|она|её|ее|неё|нее|ней|нею|он|его|него|нём|нем|теперь|после|по-другому|иначе)›",
  "‹(?:книг|книжк|автор|вывод|мысл|иде|глав|литератур)\\p{L}*", "‹[\\p{L}-]+(?:ешь|ёшь|ишь)(?:ся)?›",
  "‹помог мне›", "‹(?:переосмысл|понял|осозна|задумал|узнал|заметил|пересмотрел|поменял|изменил|перевернул|цепля|зацепил)\\p{L}*",
  "‹(?:it|this|the book|the author|after it|differently|you (?:start|notice|realize|realise|see|begin|catch|understand)\\p{L}*)›");
const UNNEEDED = re("^(?:сейчас|теперь|уже|больше|давно|мне|просто|так|и|не|нуж(?:ен|на|но|ны)|лежит|пылится|без|дела)$");
const AUTHOR = re("^\\s?[\\p{L}-]+(?:\\s[\\p{L}-]+){0,2}\\s?$");
// When the review read it: "Недавно дочитал", "На днях прочитала", "Наконец дослушал".
const WHEN = re("‹(?:недавно|вчера|наконец|на днях|только что|сегодня|на выходных|за выходные|recently|finally|yesterday)›", "giu");
// A middle sentence where the author or someone else acts tells of what the offer sends: "Открыла вклад, теперь коплю",
// "После неё подруга подсказала финансиста", "Пользуюсь приложухой", "Я теперь в сообществе", "I use YNAB for it now". What
// anyone starts to notice ("Начинаешь замечать, как люди тратят"), reading, praise and insight ("Многое переосмыслил",
// "так не цепляла") still tell of the work, but not alongside an action ("Пользуюсь приложухой, сразу видишь все траты").
const PAST = re("^\\p{L}+[аеиоуыяё]л(?:а|и|о)?(?:сь|ся)?$");
const KEPT_PAST = re("^(?:был|стал[оа]?$|переосмысл|понял|осозна|задумал|узнал|заметил|пересмотрел|изменил|перевернул|цеплял|зацепил|удивил|впечатлил|вдохновил"
  + "|мотивировал|научил[аи]?$|помогл[аои]?$|понравил|зашл|прочитал|прочел|прочёл|читал|дочитал|перечитал|слушал|послушал|прослушал|дослушал|переслушал|закончил"
  + "|капитал|материал|идеал|сигнал|стол$|пол$|футбол|сил[аы]$|дел[аоу]$|тел[аоу]$|цел[иь]$|мал[оа]$|мил[оа]$|смел[оа]$|весел[оа]$|правил|школ|зл[оа]$|масл)");
const ACTOR = any("‹(?:мы|подруг\\p{L}*|друг|друга|другу|друзья|муж|мужа|мужу|жен[аеуы]|сын\\p{L}*|доч\\p{L}*|мам[аеуы]|пап[аеуы]|брат\\p{L}*|сестр\\p{L}*|коллег\\p{L}*"
  + "|знаком\\p{L}*|сосед\\p{L}*)›",
  "‹я›(?!\\s(?:(?:теперь|тоже|сразу|наконец|реально|правда|вдруг)\\s)?(?:понял|осознал|переосмыслил|задумал|узнал|заметил|увидел)\\p{L}*)",
  "‹(?:пользуюсь|использую|коплю|экономлю|инвестирую|вкладываю|откладываю|плачу|покупаю|хожу|занимаюсь|работаю|подписан\\p{L}*|сижу|живу|учусь)›",
  // "he" is left out: "не" folds to it.
  "‹(?:a |my |our |her |his )?(?:friend|husband|wife|partner|mom|mum|dad|brother|sister|colleague|coworker|advisor|adviser|neighbou?r)s?›",
  "‹(?:i|we|my|our|she|they)\\s(?:(?:also|now|just|then|even|really|finally|recently)\\s)?(?!(?:read|loved|liked|enjoyed|think|thought|realized|realised|learned"
  + "|understood|noticed|feel|felt|see|saw|was|am|can|could|would|will|highly|recommend)›)");
const NOT = re("^(?:не|ни|not|never|didn)$");
// An English past action: "set up an account", "joined a community"; reading, praise and insight are none.
const DONE = /^[a-z]{2,}ed$/u;
const KEPT_DONE = /^(?:loved|liked|enjoyed|finished|listened|realized|realised|learned|noticed|changed|inspired|motivated|surprised|impressed|amazed|helped|recommended|needed|wanted|interested|discovered|devoured|related|based|called|named|titled|written|aimed|focused|packed|filled|explained|described|covered|talked)$/u;
// "Открыл для себя" reads; "Открыла вклад" acts. English "he" only counts in an English sentence: "не" folds to it.
const OPENED = re("^открыл");
const FOR_ME = re("^для себя");
const HE = re("‹(?:he|his)\\s");
function acts(part: string): boolean {
  if (ACTOR.test(part) || HE.test(part) && !/\p{Script=Cyrillic}/u.test(part)) return true;
  const words = [...part.matchAll(WORDS)].map(([word]) => word);
  const read = (word: string, i: number) => READ_WORD.test(word) && (!OPENED.test(word) || FOR_ME.test(words.slice(i + 1, i + 3).join(" ")));
  return words.some((word, i) => (PAST.test(word) && !KEPT_PAST.test(word) && !read(word, i) || DONE.test(word) && !KEPT_DONE.test(word))
    && !NOT.test(words[i - 1] ?? ""));
}
function reviewsThenOffers(head: string, readsTitle: boolean, free: boolean): boolean {
  const parts = sentences(head);
  const own = /[.!?\n]\s*$/u.test(parts.at(-1) ?? "") ? "" : parts.pop()!;
  if (!plainWords(own)) return false;
  const at = parts.findIndex((part) => CONSUMED.test(part) && (namesBook(part, "", free) || readsTitle));
  return at >= 0 && pointsBack(parts.slice(0, at + 1).join(""), readsTitle, free)
    && parts.slice(at + 1).every((part) => {
      const words = [...part.matchAll(WORDS)].map(([word]) => word);
      return (REFLECTS.test(part) || CONSUMED.test(part) || words.length <= 3 || free && words.every((word) => UNNEEDED.test(word))) && !acts(part) && !OTHER_THING.test(part) && !INTEREST.test(part) && !OFFERS.test(part)
        && words.every((word) => !COPY_NAME.test(word) || BOOK_NAME.test(word))
        && (!HAS_OTHER.test(part) || words.some((word) => BOOK_NAME.test(word)));
    });
}
function sendsTheWork(told: string, start: number, end: number, longTitle: boolean, free: boolean): boolean {
  // A copy named ends the check at the end of its clause: "скину аудиоверсию, пишите", not "скину файл с дневником".
  let named = false;
  // An offer ending its line sends what the next line names: "Если кому надо, могу скинуть\nрецепт хлеба".
  const after = told.slice(end);
  let offered = after.split(/[.!?\n]/u)[0]!;
  if (!/[\p{L}\p{N}]/u.test(offered) && after[offered.length] === "\n") offered += after.slice(offered.length).split(/[.!?\n]/u)[1];
  for (const [word] of offered.matchAll(/[\p{L}\p{N}]+|[,;:—–()]/gu)) {
    if (!/[\p{L}\p{N}]/u.test(word)) { if (named) return true; continue; }
    if (COPY_NAME.test(word)) named = true;
    else if (!BETWEEN_WORD.test(word) && !READ_WORD.test(word)) return false;
  }
  // The work is named close by; the bound keeps many offers in a long text linear.
  const window = (size: number) => start > size ? told.slice(start - size, start).replace(/^[\p{L}\p{N}]+/u, "") : told.slice(0, start);
  return named || pointsBack(window(400), false, free) || reviewsThenOffers(window(1000), longTitle, free);
}
// What stands before an offer points back at the work.
function pointsBack(before: string, authored: boolean, free: boolean): boolean {
  const words = [...before.matchAll(WORDS)];
  const last = (test: RegExp) => words.filter(([word]) => test.test(word)).at(-1);
  const anchor = last(COPY_NAME) ?? last(READ_WORD);
  if (!anchor) return false;
  const BREAK = /[.,!?\n:;—–()]/u;
  const clause = (text: string) => text.split(BREAK).at(-1)!;
  // The offer's own clause names nothing else ("Рецепт пирога могу скинуть"), the work's clause reads, praises or has it
  // ("Прочитала книгу…", "Есть аудиоверсия", not "Список похожих книг составила"), and a statement between them may
  // praise ("Зашло на ура", "Life changing").
  const head = clause(before.slice(0, anchor.index));
  // The author or title runs to the next punctuation or "и"/"а"/"and": "Прочитала книгу и нашла там схему" names the scheme.
  const [rest, ...clauses] = before.slice(anchor.index + anchor[0].length).split(BREAK);
  const [named, ...coordinated] = rest!.split(COORD);
  clauses.unshift(...coordinated);
  // A read or praise verb standing for a quoted title names nothing after it: "Прочитала «…», понравилась таблица оттуда";
  // a long review may name the title's author ("Недавно дочитал «…» Ротшильда.").
  if (!COPY_NAME.test(anchor[0]) && !plainWords(rest!) && !PRAISE_TAIL.test(rest!)
    && !(authored && AUTHOR.test(named!) && !OTHER_THING.test(named!) && !OF_IT.test(named!))) return false;
  // A format, unlike the book, has no author or title after it: "Есть pdf с билетами ПДД" sends the tickets.
  if (COPY_NAME.test(anchor[0]) && !BOOK_NAME.test(anchor[0]) && !plainWords(named!)) return false;
  return plainWords(clause(before)) && (plainWords(authored ? head.replace(WHEN, " ") : head) || readsIt(head, free)) && clauses.every((part) => plainWords(part)
    || !INTEREST_CLAUSE.test(part) && praisesIt(part, free));
}

// The same bait with "материал" for the course and no commas: "Ребят нашёл на ноуте старый материал по крипте который когда-то
// сам проходил выкидывать жалко если кому сейчас надо пишите в лс перекину." The clause checks above need punctuation, so this shape
// rests on its topic instead: kept materials on making money that are of no use to the author (a pity to throw out, lying idle).
// Notes on anything else ("материал по матану… выкидывать жалко") stay a member's share.
const STASH = re("‹(?:материал|архив|запис|урок|видеоурок|гайд|обучени|обучалк|методичк|конспект)\\p{L}* (?:[\\p{L}-]+ ){0,2}?(?:по|про) (?:[\\p{L}-]+ )?(?:крипт|трейдинг|арбитраж|p2p|инвестиц|инвестировани|биткоин|заработк)\\p{L}*");
const STASH_KEPT = any("‹(?:выкидывать|выкинуть|выбрасывать|выбросить|удалять|удалить) (?:[\\p{L}-]+ )?жал(?:ко|ь)›|‹жал(?:ко|ь) (?:[\\p{L}-]+ )?(?:выкидывать|выкинуть|выбрасывать|выбросить|удалять|удалить)›",
  "‹(?:без дела|пылится|(?:уже|больше) не нуж(?:ен|на|но|ны))›");

function bookCopyOffer(message: ModerationMessage, raw: string, text: string): boolean {
  if (ADDRESS.test(text) || ADDRESSED.test(text) || PUBLIC_COPY.test(text) || BOOK_REQUEST.test(text) || BOOK_REPORT.test(text) || pastesAd(promoText(raw))) return false;
  const told = sentences(text).filter((part) => !isQuestion(part)).join("");
  const readsTitle = TITLED.test(promoText(raw));
  const readsLongTitle = LONG_TITLE.test(promoText(raw));
  // #1440: a course taken by a later verb, or a copy no longer needed, counts only offered free (see COURSE_ARCHIVE).
  const free = sentences(told).some((part) => OFFERS.test(part) && FREE.test(part));
  const stash = STASH.test(told) && STASH_KEPT.test(told);
  if (!stash && (!namesBook(told, raw, free) && !readsTitle || !CONSUMED.test(told)) || !INTEREST.test(told) && !callsToDm(told)) return false;
  if (![...told.matchAll(COPY_OFFER)].some((match) => A_COPY.test(told.slice(match.index + match[0].length, match.index + match[0].length + 60))
    && (stash || sendsTheWork(told, match.index, match.index + match[0].length, readsLongTitle, free)))) return false;
  return !answersRequest(message, (source) => WORK.test(source) || STASH.test(source));
}

// #465: the investment-testimonial funnel ("…sir Charles Johnson who turned my €500 to €38,600 within 48 hours … contact him
// … Click the link below and thank me later 👇 https://t.me/+…"), kept at 0.7956. It needs a first-person claim that a stake
// grew at least twofold, a contact or click call, and an invite, channel or contact link.
// An amount is a number with an optional scale and currency; at least one side of a claim carries a currency.
const NUMBER = "\\d{1,3}(?:[ .,]\\d{3}){1,3}(?:[.,]\\d{1,2})?(?!\\d)|\\d{1,9}(?:[.,]\\d{1,2})?(?!\\d)";
const SCALE = "(?:k|к|тыс\\p{L}*\\.?|тысяч\\p{L}*|thousand|grand|m|mln|млн|million)›";
const CURRENCY = "(?:\\p{Sc}|usdt?›|eur›|euros?›|dollars?›|bucks›|pounds?›|gbp›|naira›|руб\\p{L}*|р\\.|р›|долл\\p{L}*|бакс\\p{L}*|евро›|грн›|гривен\\p{L}*|гривн\\p{L}*|тенге›)";
const MONEY = re(`(?<![\\p{L}\\p{N}.,])(?:(\\p{Sc})\\s?(${NUMBER})(?:\\s?(${SCALE}))?|(${NUMBER})(?:\\s?(${SCALE}))?(?:\\s?(${CURRENCY}))?)`, "giu");
type Amount = { start: number; end: number; value: number; money: boolean; currency?: string };
// A conversion is no gain ("поменял 100 usdt в 9500₽"): the result names a currency, and the stake names the same one or none.
// Marks are folded text ("рублей" reads "pyблeй"), so the patterns are folded too.
const CURRENCIES: [RegExp, string][] = [[re("^(?:\\$|usdt?|dollar|buck|долл|бакс)"), "usd"], [re("^(?:€|eur|евро)"), "eur"], [re("^(?:₽|руб|р\\.?$)"), "rub"],
  [re("^(?:£|pound|gbp)"), "gbp"], [re("^(?:₴|грн|гривн|гривен)"), "uah"], [re("^₹"), "inr"], [re("^(?:₦|naira)"), "ngn"], [re("^(?:₸|тенге)"), "kzt"]];
const currencyOf = (mark: string) => CURRENCIES.find(([pattern]) => pattern.test(mark))?.[1] ?? mark;
// "38,600", "38.600", "38 600" and "1,250.50" group thousands; a separator before one or two final digits is a decimal point.
function amountValue(number: string): number {
  const digits = number.replace(/ /g, "");
  const fraction = /[.,](\d{1,2})$/u.exec(digits);
  return Number((fraction ? digits.slice(0, fraction.index) : digits).replace(/[.,]/gu, "")) + (fraction ? Number(`0.${fraction[1]}`) : 0);
}
function amounts(sentence: string): Amount[] {
  return [...sentence.matchAll(MONEY)].map((match) => {
    const scale = match[3] ?? match[5];
    // Text and patterns are folded, so "млн" reads "mлh" and "тыс" reads "tыc".
    const value = amountValue((match[2] ?? match[4])!) * (!scale ? 1 : scale.startsWith("m") ? 1e6 : 1e3);
    const mark = match[1] ?? match[6];
    return { start: match.index, end: match.index + match[0].length, value, money: Boolean(mark), currency: mark && currencyOf(mark) };
  });
}
// The claim's verbs, right before the first amount (within four words) or between the two.
const NEAR = "(?:\\s[\\p{L}'’]+){0,4}\\s?$";
const GROWN = re(`‹(?:turn(?:ed|s|ing)?|grew|grow(?:n|s|ing)?|flip(?:ped|s|ping)?|multipl\\p{L}*|increas\\p{L}*|boost\\p{L}*|превратил\\p{L}*|превращ\\p{L}*|увеличил\\p{L}*|приумножил\\p{L}*|поднял\\p{L}*|разогнал\\p{L}*)›${NEAR}`);
// A bare range tells no gain by itself: "Маникюр с 1500₽ до 3000₽", "My premium went from $800 to $1,900". It counts only for
// the author's own stake ("took my $500 to…"), an earning verb in its clause, the author or their account as its subject with a
// trading word or a titled guru in its clause ("I went from $500 to $12,000 trading with Mrs Anna"), or as the opener
// ("From $200 to $7,800 in 5 days!!!").
const RANGED = re(`‹(?:took|taken|went|gone|from|из|с|со)›${NEAR}`);
const EARNS = re("‹(?:earn(?:ed|ing|s)?|made|making|profit\\p{L}*|заработал\\p{L}*|заработа[лв]|зарабатыва\\p{L}*)›");
// The author or the author's account as the subject of the range: "I went from $500 to…", "Мой счёт вырос с 1000$ до…".
const RANGED_SUBJECT = re("‹(?:i|we|i['’]ve|we['’]ve|i have|we have|я|мы|(?:my|our|мой|наш)\\s(?:account|balance|deposit|portfolio|сч[её]т|депозит|баланс|портфель))\\s(?:went|gone|вырос)\\s(?:from|с|со)\\s?$");
// A titled guru in the range's clause ("…with sir David"); "благодаря новому тарифу" or "as a coach" credits no one.
const HONORIFIC = re("‹(?:sir|mr|mrs|ms|miss|madam|сэр|мистер|миссис)›");
const GROWN_GAP = re("^\\s?(?:[\\p{L}'’]+\\s){0,3}?(?:to|into|in to|до|в)\\s?$");
// "My $250 became $6,800", "мои 500$ превратились в 38 600$".
const OWNED = re("‹(?:my|our|мои|мой|моих|мою|моя|наши|свои|своих)(?:\\s[\\p{L}'’]+){0,2}\\s?$");
// The author's own money right before the amount: "took my $500 to…", "с моих 500$ до…" ("My premium went from…" is no stake).
const OWN_STAKE = re("‹(?:my|our|мои|моих|свои|своих|наши|наших)(?:\\s(?:only|just|initial|small|little|first|всего|лишь|только|первые|первых))?\\s?$");
const BECAME_GAP = re("^\\s?(?:[\\p{L}'’]+\\s){0,2}?(?:became|become|turned into|grew (?:to|into)|grown (?:to|into)|is now|are now|now|превратил\\p{L}* в|стал[аио]?|выросл?\\p{L}* до|увеличил\\p{L}* до)\\s?$");
const STAKED = re(`‹(?:invest(?:ed|ing)?|deposit(?:ed|ing)?|put in|put|started with|start with|staked|funded|вложил\\p{L}*|вложив|инвестировал\\p{L}*|внес\\p{L}*|внёс\\p{L}*|закинул\\p{L}*|пополнил\\p{L}*|начал\\p{L}* с|начинал\\p{L}* с)›${NEAR}`);
// #1973: the author's account as the subject of the growth: "I started with an investment of $350, and within 5 days, my account had
// grown to $3,600", "my balance grew to", "my account is now at". "My salary grew to" is no account, and "it" only grows: "I invested
// in BTC at $16,000, it climbed to $100,000" and "it is now at $100,000" tell the coin's price.
const ACCOUNT = "(?:account|balance|portfolio|investment|capital|deposit|wallet|money)(?:\\s(?:balance|value))?";
const GREW_HAS = "(?:['’]s|\\s(?:has|had|have|already|now|quickly|slowly|steadily|rapidly|just)){0,3}";
const ACCOUNT_GREW = `‹(?:${ACCOUNT}${GREW_HAS}\\s(?:(?:grew|grown|increased|risen|rose|climbed|jumped|skyrocketed|soared|gone up|went up|turned)\\s(?:in)?to|reached|hit)`
  + `|it${GREW_HAS}\\s(?:grew|grown)\\s(?:in)?to`
  + `|(?:my|our|the)\\s(?:[\\p{L}'’]+\\s)?${ACCOUNT}(?:['’]s|\\s(?:is|stands|sits))(?:\\s(?:now|already|currently|sitting)){0,2}\\s(?:at|worth|now))›`;
const PAID_GAP = re(`^.{0,80}?(?:${ACCOUNT_GREW}|‹(?:got|get|gotten|received|receive|earned|earn|made|make|withdrew|withdraw|withdrawn|cashed out|profit(?:ed)?(?: of)?|returns? of|paid (?:me )?out|have|has|получил\\p{L}*|получаю|заработал\\p{L}*|вывел\\p{L}*|вывожу|снял\\p{L}*|забрал\\p{L}*|пришл\\p{L}*|стало|имею|у меня)›)(?:\\s[\\p{L}'’]+){0,3}?\\s?$`);
// #1973: a balance the author can't take out is a victim's story, told in the claim's sentence or the next one: "…my account had grown
// to $3,600, but I can't withdraw it", "…Then they froze the account", "…Now they want a tax before withdrawal".
const BLOCKED_AFTER = re("‹(?:can['’]?t|cannot|couldn['’]?t|could not|unable to|not able to|(?:won|wouldn|didn|don|doesn)['’]?t let me)\\s(?:[\\p{L}'’]+\\s)?(?:withdraw|cash out|access|get (?:it|(?:my|the|any) (?:money|funds|profits?)) (?:out|back))›"
  + "|‹(?:refused|denied|blocked|froze|locked|suspended|rejected|declined) (?:me›|(?:my|the) (?:\\p{L}+ )?(?:account|withdrawal|funds|money)s?›)"
  + "|‹(?:account|withdrawal|funds|money|it)s? (?:(?:was|were|is|are|got|has|have|been|then|suddenly|now|still) ){1,3}(?:refused|denied|blocked|frozen|locked|suspended|rejected|declined|pending)›"
  + "|‹(?:withdrawal|payout|money)s? (?:never|hasn['’]?t|didn['’]?t|did not|has not) (?:arriv|c[ao]me|go|went|show)\\p{L}*"
  + "|(?<!‹(?:no|not|never|without|don['’]?t|didn['’]?t|doesn['’]?t)\\s(?:(?!(?:and|but|normal|ok|okay|right)›)[\\p{L}'’]+\\s){0,2})‹(?:want|demand|ask|need)\\p{L}* (?:[\\p{L}\\p{N}\\p{Sc}'’,.%]+ ){0,3}?(?:tax|fee|deposit)(?:es|s)? (?:before|for|to) (?:[\\p{L}'’]+ )?(?:withdraw|release|payout|unlock)"
  + "|(?<!‹never\\s)‹(?:stopped (?:answering|replying|responding)|(?:vanished|disappeared)›|(?:it['’]?s |is |was )?all gone›|never paid|now silence)");
const EARNED = re(`‹(?:earned|made|received|got|withdrew|cashed out|profit(?:ed)?(?: of)?|заработал\\p{L}*|получил\\p{L}*|вывел\\p{L}*|поднял\\p{L}*|сделал\\p{L}*)›${NEAR}`);
const FROM_GAP = re("^\\s?(?:[\\p{L}'’]+\\s){0,3}?(?:from|with|off|out of|on|by investing|after investing|investing|depositing|с|со|из|вложив|имея|при вложении(?: в)?)(?:\\s(?:only|just|a|an|my|мои|моих|всего|лишь|только|initial|small|little|tiny))*\\s?$");
const CLAIM_GUARD = re("‹(?:if|wish|hope|hoping|want(?:ed|s)? to|trying to|try to|promis\\p{L}*|claim\\p{L}*|says?|said|supposed\\p{L}*|allegedly|pretend\\p{L}*|если|бы|хоч\\p{L}*|хотел\\p{L}*|обеща\\p{L}*|якобы|говорил\\p{L}*|говорит|сказал\\p{L}*)›");
// "не" folds to "he", so the Russian negations count only in a sentence with Cyrillic: "he turned my $500…" is no "не".
const NEGATED_EN = re("‹(?:not|never|didn['’]?t|did not|can['’]?t|cannot|won['’]?t|don['’]?t|do not)\\s(?:[\\p{L}'’]+\\s)?$");
const NEGATED_RU = re("‹(?:not|never|не|ни|никогда)\\s(?:[\\p{L}'’]+\\s)?$");
const negated = (head: string, sentence: string) => (CYRILLIC.test(sentence) ? NEGATED_RU : NEGATED_EN).test(head);
const FIRST_EN = re("‹(?:i|i['’](?:m|ve|d)|im|me|my|mine|myself|we|we['’](?:ve|re)|our|us)›");
const FIRST_RU = re("‹(?:я|мне|меня|мной|мой|моя|мои|моих|моим|мою|моего|мы|нам|нас|наш\\p{L}*|сама?)›");
// "Вложила 500$, через 2 дня вывела 15 000$": a sentence opening with the author's own past verb.
const FIRST_RU_VERB = re("^\\s?(?:(?:недавно|вчера|сегодня|когда-то|однажды|просто|лично)\\s)*(?:вложил|инвестировал|внес|внёс|закинул|пополнил|начал|начинал|заработал|получил|вывел|поднял|превратил|увеличил|приумножил)\\p{L}*›");
const PRICE = "(?:rent|bills?|prices?|costs?|fees?|tax(?:es)?|salary|wages?|tuition|mortgage|fundrais\\p{L}*|donations?|аренд\\p{L}*|квартплат\\p{L}*|коммуналк\\p{L}*|цен[аыуе]›|стоимост\\p{L}*|зарплат\\p{L}*|налог\\p{L}*|тариф\\p{L}*|сбор›)";
// #468: French and German, read only in French and German sentences ("don't" reads "don", "courses" is English too).
const PRICE_FR_DE = `(?:${PRICE}`
  + "|loyers?›|prix›|frais›|couts?›|factures?›|impots?›|salaires?›|tarifs?›|abonnements?›|cotisations?›|dons?›"
  + "|assurance\\p{L}*|prets?›|mensualit\\p{L}*|creche\\p{L}*|electricite|chauffage|essence›|courses›|miete\\p{L}*|preis\\p{L}*|kosten›|nebenkosten|versicherung\\p{L}*|kredit\\p{L}*|kita\\p{L}*|strom\\p{L}*|heizung\\p{L}*|benzin|sprit›|einkauf\\p{L}*|gebuhr\\p{L}*|steuer\\p{L}*|gehalt\\p{L}*|lohn›|lohne›|rechnung\\p{L}*|beitrag\\p{L}*|spende\\p{L}*)";
const PRICED = re(`‹(?:${PRICE}|pay›|paying|плач\\p{L}*|плати\\p{L}*)`);
const PRICED_FR_DE = re(`‹(?:${PRICE_FR_DE}|pay›|paying|pay(?:e|er|ez|ons|ait)›|paie›|paies›|bezahl\\p{L}*)`);
// A price named right after the result ("from $1,000 to $2,000 in rent", "с 30 000₽ до 60 000₽ аренду"), not "…with zero fees".
const PRICED_AFTER = re(`^\\s?(?:(?:a|per|в|за) (?:month|year|week|месяц|год|неделю)\\s)?(?:(?:in|on|for|за|на)\\s(?:[\\p{L}'’]+\\s)?)?‹${PRICE}`);
const PRICED_AFTER_FR_DE = re(`^\\s?(?:(?:a|per|par|pro|im|chaque) (?:month|year|week|mois|an|annee|semaine|monat|jahr|woche)\\s)?`
  + `(?:(?:in|on|for|de|d'|en|pour|fur|als)\\s?(?:[\\p{L}'’]+\\s)?)?‹${PRICE_FR_DE}`);
// "From $200 to $7,800 in 5 days!!! I'm so grateful…" opens with the claim.
const OPENS_FROM = re("^\\s?(?:from|с|со|из)\\s?$");
const CYRILLIC = /\p{Script=Cyrillic}/u;
const firstPerson = (sentence: string) => (CYRILLIC.test(sentence) ? FIRST_RU : FIRST_EN).test(sentence) || FIRST_RU_VERB.test(sentence);
// Sentences end at ! ? and line breaks, and at a period that is no decimal point ("€38.600") or abbreviation ("Mr. Smith").
const claimSentences = (text: string) => text.split(/(?<=[!?\n]|(?<!(?:^|[^\p{L}])(?:mr|mrs|ms|dr|sr|st))\.(?!\d))(?![.!?\n])/u);
// French and German titles end no sentence either: "J'ai investi 1 000 € avec M. Petit et j'ai obtenu…", "Hr. Weber", "Fr. Lang".
const claimSentencesFrDe = (text: string) => text.split(/(?<=[!?\n]|(?<!(?:^|[^\p{L}])(?:mr|mrs|ms|dr|sr|st|m|mme|mlle|hr|hrn|fr|frl))\.(?!\d))(?![.!?\n])/u);

// #468: the same claims in French and German. Each language has its own words for the claim; English and Russian share one
// lexicon and tell each other apart by script. German puts the verb last ("Ich habe lediglich 2.000 $ investiert und einen
// Gewinn von 20.072,06 $ erzielt", "aus 500 € 5.000 € gemacht"), so its claims may also read the verb after an amount.
type Lexicon = {
  first: (sentence: string) => boolean; negated: (head: string, sentence: string) => boolean; guard: RegExp;
  grown: RegExp; grownGap: RegExp; owned: RegExp; becameGap: RegExp; staked: RegExp; paidGap: RegExp; earned: RegExp; fromGap: RegExp;
  opensFrom: RegExp;
  // The opener alone ("De 250 € à 6 900 €…") claims only next to a trading word: "De 15 € à 30 € la manucure" is a price list.
  opensFromTraded?: boolean;
  // A growth verb the claim must carry somewhere ("aus 500 € wurden…", "von 500 € auf 5.000 € gesteigert").
  done?: RegExp;
  // A negation between the amounts: "…investiert und keinen Gewinn von 5.000 € erzielt".
  gapNegated?: RegExp;
  // A stake verb right after the stake ("2.000 $ investiert und…"), a payout verb right after the result ("…33.000 Euro
  // erhalten"), the join between them, and a profit verb right after the profit ("5.000 € eingebracht – und das mit nur 500 €").
  stakedAfter?: RegExp; paidLast?: RegExp; joinGap?: RegExp; earnedAfter?: RegExp;
  // The stake told in the previous sentence: "…investiert – konkret einen Betrag von 1.000 €. Innerhalb von 72 Stunden hat sie
  // mein Investment in einen Gewinn von 10.780 € verwandelt!"
  backref?: RegExp; stakeWord?: RegExp;
  // A price on the stake's side or right after the result.
  priced: RegExp; pricedAfter: RegExp;
  // A negation after a call: German imperatives negate after the verb ("Kontaktiert sie nicht").
  negatedAfter?: RegExp;
  // The author's own stake that paid the result: "Meine Investition von 1.000 € hat mir 15.000 € eingebracht".
  stakeOwnedGap?: RegExp;
  // A loss, a debt or someone else's payout named with the result: "5.000 € Verlust gemacht", "5.000 € von mir bekommen".
  lostAfter?: RegExp;
  // A withdrawal refused or impossible in the result's sentence.
  blockedAfter?: RegExp;
  // The same named before the result: "…et aujourd'hui je dois 7 450 €", "…und heute fehlen 7.450 € auf meinem Konto".
  lostBefore?: RegExp;
};
const EN_RU: Lexicon = { first: firstPerson, negated, guard: CLAIM_GUARD, grown: GROWN, grownGap: GROWN_GAP, owned: OWNED,
  becameGap: BECAME_GAP, staked: STAKED, paidGap: PAID_GAP, earned: EARNED, fromGap: FROM_GAP, opensFrom: OPENS_FROM, priced: PRICED,
  pricedAfter: PRICED_AFTER, blockedAfter: BLOCKED_AFTER };
// Text is folded: "transformé" reads "transforme", "bénéfice" "benefice", "für" "fur".
const FR_CAPITAL = "(?:capital|investissement|compte|portefeuille|solde|mise|depot|placement)s?";
// A loss word after a negation is none: "sans aucune perte", "sans la moindre perte", "sans avoir perdu un centime", "nichts verloren", "ohne Verlust".
const UNLOST = "(?<!‹(?:sans|zero|aucune?|pas|jamais|ni|rien|nichts|kein\\p{L}*|ohne|null)\\s(?:[\\p{L}'’]+\\s){0,2})";
const NEGATED_FR = re("‹(?:pas|jamais|aucun\\p{L}*|nullement|ne)\\s(?:[\\p{L}'’]+\\s)?$");
const FRENCH: Lexicon = {
  first: (sentence) => FIRST_FR.test(sentence),
  // "je n'ai pas transformé", "je n'ai jamais investi"; "je n'ai investi que 300 €" is a claim.
  negated: (head) => NEGATED_FR.test(head),
  guard: re("‹(?:si|s['’]il|aimerais|voudrais|souhaiterais|esper\\p{L}*|promet\\p{L}*|promis|pretend\\p{L}*|soi[- ]disant|aurait|auraient|disait|disent|dit|affirm\\p{L}*|veux|veut|veulent|voulais|voulait)›"),
  // "passé de … à" only for a capital: "Mon assurance est passée de 800 € à 1 900 €" is a price.
  grown: re(`‹(?:transform\\p{L}*|multipli\\p{L}*|fructifi\\p{L}*|fait fructifier|fait passer|double|triple|decuple|${FR_CAPITAL} (?:est |sont |a |ont )?pass\\p{L}*)›${NEAR}`),
  grownGap: re("^\\s?(?:‹(?:en|dans|apres|au bout de)(?: seulement| moins de| a peine)? (?:\\d+|\\p{L}+) (?:jours?|semaines?|mois|heures?|ans?)›\\s)?(?:[\\p{L}'’]+\\s){0,3}?(?:en|a|jusqu['’]a)\\s?$"),
  owned: re("‹(?:mes|mon|ma|nos|notre)(?:\\s[\\p{L}'’]+){0,2}\\s?$"),
  becameGap: re("^\\s?(?:[\\p{L}'’]+\\s){0,2}?(?:sont devenu\\p{L}*|est devenu\\p{L}*|devenu\\p{L}*|se sont transforme\\p{L}* en|s['’]est transforme\\p{L}* en|m['’]ont rapporte|ont rapporte|m['’]a rapporte|a rapporte)\\s?$"),
  staked: re(`‹(?:investi|investis|investit|investissant|depose|deposant|place|placant|mis|commence avec|commencant avec|debute avec|demarre avec|mise de|mise initiale de|apport de|depot de|investissement de)›${NEAR}`),
  paidGap: re("^.{0,80}?‹(?:recu|recois|retire|gagne|obtenu|encaisse|touche|realise|empoche|recolte|rapporte|benefices?|profits?|gains?|retour|rendement|recupere|pu retirer)›(?:\\s[\\p{L}'’]+){0,3}?\\s?$|‹(?:maintenant|aujourd['’]hui),? j['’](?:en )?(?:ai|avais)(?:\\s(?:un|mon) (?:capital|solde|portefeuille) de)?(?:\\s(?:deja|plus de|pres de|environ|au moins|presque))*\\s?$"),
  earned: re(`‹(?:gagne|recu|retire|encaisse|touche|realise|empoche|obtenu|fait)›${NEAR}`),
  fromGap: re("^\\s?(?:[\\p{L}'’]+\\s){0,3}?(?:avec|a partir de|en partant de|en investissant|en misant|en placant|grace a|apres avoir investi|d['’]un investissement de|pour un investissement de)(?:\\s(?:seulement|juste|que|mes|mon|ma|un|une|petit|petite|modeste|initial|initiale|simple|investissement de|mise de|depot de))*\\s?$"),
  opensFrom: re("^\\s?(?:de|d['’])\\s?$"), opensFromTraded: true,
  gapNegated: re("‹(?:pas|jamais|aucun\\p{L}*)›|‹rien (?:pu |su )?(?:recu|touche|toucher|obtenu|retire|retirer|recuperer|vu|eu|percu|encaisse|recupere)›"
    + "|‹n(?:e\\s|['’])(?:(?:peux|peut|pouvons|pouvez|peuvent|arrive|arrivons|arrivent|parviens|parvient|ai|avons|a)\\s)?plus\\s(?:a\\s)?"
    + "(?:recu|retirer|retire|toucher|touche|recevoir|rien|acces|pu)›|‹n(?:e\\s|['’])(?:touche|touchons|touchent|recois|recoit|recevons|vois|voit|voyons)\\splus›|‹impossible d(?:e\\s|['’])(?:retir|recup|touch|recev|obten)\\p{L}*"
    + "|‹(?:que|quand|si|des que|lorsque) je retire›"),
  backref: re("‹(?:transform\\p{L}*|multipli\\p{L}*|fructifi\\p{L}*|fait passer)\\s(?:[\\p{L}'’]+\\s)?(?:mon|ma|mes|notre|nos) (?:investissement|capital|depot|mise|argent|placement)s?\\s(?:initial\\p{L}*\\s)?(?:en|a)\\s(?:(?:un|une) (?:benefice|profit|gain|somme) de\\s)?$"),
  stakeWord: re("‹(?:investi\\p{L}*|depose|place|mise|depot)›"),
  priced: PRICED_FR_DE, pricedAfter: PRICED_AFTER_FR_DE,
  // "…7 450 € sont bloqués sur mon compte", "…9 000 € de dettes".
  // A negated loss ("sans aucune perte", "zéro perte", "sans rien perdre") is none, "en moins de 48 heures" is a duration, and "dois"
  // owes only right before the amount or a repayment ("je dois 7 450 €", "je dois rembourser 7 450 €", not "je dois dire merci" or "que je dois à M. Dupont").
  lostAfter: re(`${UNLOST}‹(?:dettes?|pertes?|bloque\\p{L}*|gele\\p{L}*|perdu\\p{L}*|de (?:penalit\\p{L}*|decouvert|amendes?)|a (?:leur |lui )?(?:payer|regler|rembourser|verser|envoyer))›`),
  // A balance the author can't withdraw, anywhere in the result's sentence: "…2 000 € sur le compte, impossible de les retirer".
  blockedAfter: re(`${UNLOST}‹(?:impossible d(?:e\\s|['’])(?:les |le |l['’]|en |y )?(?:(?:retir|recup|touch|acced|sortir|debloqu|encaiss|utilis|transfer|vir|disposer)\\p{L}*|faire (?:de |un |des )?retraits?)`
    + `|n(?:e\\s|['’])(?:peux|peut|pouvons|pouvez|peuvent|pourrai\\p{L}*|parviens|parvient|arrive) (?:toujours |encore )?(?:pas|plus|rien)(?:\\s(?:toujours|encore|jamais|vraiment))? (?:a\\s)?(?:les |le |l['’]|en |y )?(?:(?:retir|recup|touch|acced|sortir|debloqu|encaiss|utilis|transfer|vir|disposer)\\p{L}*|faire (?:de |un |des )?retraits?)`
    + `|(?:pas (?:moyen|possible) d(?:e\\s|['’])|sans pouvoir |(?:jamais|pas) pu )(?:les |le |l['’]|en |y )?(?:(?:retir|recup|touch|acced|sortir|debloqu|encaiss|utilis|transfer|vir|disposer)\\p{L}*|faire (?:de |un |des )?retraits?)›(?!\\s(?:autant|aussi|(?:si|plus) (?:vite|facilement|rapidement|simplement)|ailleurs)›)`
    + "|(?:refus|bloqu)\\p{L}* (?:toujours |encore )?(?:le |mon |les |mes )?retraits?|retraits? (?:a ete |ont ete |est |sont )?(?:bloque\\p{L}*|refuse\\p{L}*|impossible)"
    + "|retraits? (?:n['’](?:est|a) (?:toujours )?(?:pas|jamais) (?:possible|autorise\\p{L}*|accepte\\p{L}*|valide\\p{L}*|passe\\p{L}*|abouti|arrive\\p{L}*|fonctionne|parvenu\\p{L}*|recu\\p{L}*|credite\\p{L}*"
    + "|ete (?:valide|accepte|effectue|traite|verse)\\p{L}*)|ne passe\\p{L}* pas|ne sont pas (?:possibles?|autorise\\p{L}*|acceptes?|valides?|passes?)))›"),
  lostBefore: re(`(?:${UNLOST}‹(?:perdu|perdre|dettes? de|pertes? de|manquent|manque|bloque\\p{L}*|gele\\p{L}*)(?:\\s[\\p{L}'’]+){0,2}|‹(?:dois|doit|devons|devez|doivent)(?:\\s(?:encore|toujours|maintenant|plus de|pres de|environ|rembourser|rendre|verser|regler|payer)){0,2})\\s?$`),
};
const DE_NEGATION = "‹(?:nicht|nie|niemals|kein\\p{L}*)";
const DE_TIME = "‹(?:in|innerhalb|nach|binnen)(?: von)?(?: nur| weniger als| knapp| gerade mal)? (?:\\d+|\\p{L}+) (?:tag\\p{L}*|woche\\p{L}*|monat\\p{L}*|stunde\\p{L}*|jahr\\p{L}*)›";
const NEGATED_DE = re(`${DE_NEGATION}\\s(?:[\\p{L}'’]+\\s){0,2}$`);
const DE_PAID_VERB = "(?:erhalten|erzielt|verdient|bekommen|gemacht|ausgezahlt|abgehoben|zuruckbekommen|zuruckerhalten|eingebracht|zuruck|abheben|auf meinem konto|auf mein konto)";
const GERMAN: Lexicon = {
  first: (sentence) => FIRST_DE.test(sentence),
  negated: (head) => NEGATED_DE.test(head),
  // "würde" and "hätte" fold to "wurde" (became) and "hatte" (had), which claims use.
  guard: re("‹(?:wenn|falls|hoffe|hoffentlich|mochte|mochten|will|wollte|wollten|verspricht|versprach|versprochen|angeblich|behauptet\\p{L}*|sagte|sagt|soll|sollen|sollte|sollten|meinte|meint)›"),
  // No "von … auf … gestiegen": that is how a price rises ("Meine Versicherung ist von 800 € auf 1.900 € gestiegen").
  grown: re(`‹(?:verwandel\\p{L}*|umgewandelt|vermehr\\p{L}*|machte|gemacht|verdoppel\\p{L}*|verzehnfach\\p{L}*|aus)›${NEAR}`),
  // A time may stand between the amounts: "Aus 400 € wurden in 5 Tagen 9.000 €", "meine 300 € in nur einer Woche in 6.200 €".
  grownGap: re(`^\\s?(?:(?:wurden|wurde|sind)\\s)?(?:${DE_TIME}\\s?)?(?:(?:[\\p{L}'’]+\\s){0,3}?(?:in|zu|auf|bis auf|wurden|wurde|machte ich|habe ich)\\s?)?$`),
  owned: re("‹(?:mein|meine|meinen|meiner|unser\\p{L}*)(?:\\s[\\p{L}'’]+){0,2}\\s?$"),
  becameGap: re(`^\\s?(?:${DE_TIME}\\s)?(?:[\\p{L}'’]+\\s){0,2}?(?:wurden zu|wurden|wurde zu|wurde|sind (?:jetzt |nun )?|in|zu|auf)\\s?(?:${DE_TIME}\\s?)?$`),
  stakeOwnedGap: re(`^\\s?(?:[\\p{L}'’]+\\s){0,2}?(?:hat|haben) (?:mir|uns)\\s?(?:${DE_TIME}\\s?)?$`),
  lostAfter: re(`${UNLOST}‹(?:verlust\\p{L}*|minus|miese|schulden|arger|strafe\\p{L}*|zinsen|statt|anstatt|von mir|von uns|eingefroren|gesperrt|blockiert|fehl\\p{L}*)›`),
  lostBefore: re(`${UNLOST}‹(?:fehl\\p{L}*|schulde\\p{L}*|verlor\\p{L}*|verlust von|minus von|schulden von|eingefroren|gesperrt|blockiert)(?:\\s[\\p{L}'’]+){0,2}\\s?$`),
  // "Meine Investition von 1.000 € hat mir 15.000 € eingebracht", "…geholfen, aus 300 € 6.000 € zu machen".
  done: re("‹(?:verwandel\\p{L}*|umgewandelt|vermehr\\p{L}*|machte|gemacht|machen|wurden|wurde|verdoppel\\p{L}*|verzehnfach\\p{L}*|eingebracht|erwirtschaftet)›"),
  staked: re(`‹(?:investierte|investiere|zahlte|steckte|mit|einzahlung von|einsatz von|investition von|einlage von|startete mit|begann mit|anfing mit|angefangen mit)›${NEAR}`),
  paidGap: re("^.{0,80}?‹(?:erhielt|erhalte|bekam|bekomme|verdiente|verdiene|erzielte|erziele|machte|hob|habe jetzt|habe nun|habe heute|gewinn\\p{L}*(?: in hohe)? von|profit von|rendite von|auszahlung von|ertrag von)›(?:\\s[\\p{L}'’]+){0,3}?\\s?$"),
  earned: re(`‹(?:verdiente|verdiene|erzielte|erziele|erhielt|bekam|gewann|machte|hob)›${NEAR}`),
  fromGap: re("^\\s?(?:[\\p{L}'’]+\\s){0,3}?(?:mit|durch|bei)(?:\\s(?:nur|lediglich|gerade|mal|einer?|einem|meinen?|meiner|meinem|anfanglich\\p{L}*|kleinen?|einsatz von|investition von|einlage von))*\\s?$"),
  opensFrom: re("^\\s?aus\\s?$"), opensFromTraded: true,
  gapNegated: re(`${DE_NEGATION}›|‹nichts (?:von|davon|vom)›|‹nichts (?:\\p{L}+ )?(?:erhalten|bekommen|ausgezahlt|abgehoben|zuruckbekommen|zuruckerhalten|gesehen)›`),
  stakedAfter: re("^\\s?(?:investiert|eingezahlt|angelegt|eingesetzt|angefangen|begonnen|gestartet|eingestiegen)(?:\\s(?:habe|hatte))?›"),
  paidLast: re(`^\\s?(?:[\\p{L}'’]+\\s){0,3}?${DE_PAID_VERB}›`),
  // "…investiert und … erhalten", or verb-second "Mit nur 300 € habe ich in einer Woche 7.500 € verdient".
  joinGap: re("^\\s?(?:(?:[\\p{L}'’]+\\s){0,2}?und\\s[^.!?\\n]{0,80}|(?:habe|hab|hatte) ich(?:\\s(?!(?:und|aber|doch|dann|sondern|weil|statt|er|man)›)[\\p{L}\\p{N}'’]+){0,8}\\s?)?$"),
  earnedAfter: re(`^\\s?(?:[\\p{L}'’]+\\s)?${DE_PAID_VERB}\\s?(?:[,–—-]\\s?)?(?:und (?:das|zwar)\\s)?(?:mit|durch|bei)(?:\\s(?:nur|lediglich|gerade|mal|einer?|einem|meinen?|meiner|meinem))*\\s?$`),
  backref: re("‹(?:mein|meine|meinen|unser\\p{L}*) (?:investment|investition|einsatz|einlage|kapital|geld)\\s(?:in|zu|auf)\\s(?:(?:einen|ein|eine) (?:gewinn|profit|betrag|summe) von\\s)?$"),
  stakeWord: re("‹(?:investiert\\p{L}*|eingezahlt|einzahlung|investition|einsatz|einlage|angelegt)›"),
  priced: PRICED_FR_DE, pricedAfter: PRICED_AFTER_FR_DE,
  negatedAfter: re("^\\s?(?:[\\p{L}'’]+\\s){0,2}?(?:nicht|nie|niemals|keinesfalls|auf keinen fall)›"),
};
type Language = "en" | "fr" | "de";
const LEXICONS: Record<Language, Lexicon> = { en: EN_RU, fr: FRENCH, de: GERMAN };
// Function words name a sentence's language; a sentence with none takes the message's, and a tie stays English.
const MARKS: [Language, RegExp][] = [
  ["en", re("‹(?:the|and|is|are|was|to|of|with|my|i|you|it|that|for|have|this|me|on|just|so|we|our|us|he|she|his|her|him|they|their|from|into|after|within)›", "giu")],
  ["fr", re("‹(?:je|vous|nous|avec|pour|dans|les|des|une|est|et|que|tres|mais|grace|merci|apres|avoir|ai|mon|ma|mes|cette|du|au|aux|sur|pas|ce|en|le|la)›|‹[ljcdmnsq]u?['’](?=\\p{L})", "giu")],
  ["de", re("‹(?:ich|und|der|die|das|nicht|mit|ist|ein|eine|einen|einem|habe|hat|von|zu|auf|fur|sie|wir|mir|mich|mein|meine|dass|auch|euch|ihr|den|dem|bei|nur|innerhalb|sich|aus|wurde|wurden|dank|seinem|seine|seinen|ihrem|ihre|ihren|nach|wie|noch)›", "giu")],
];
function language(sentence: string, fallback: Language): Language {
  if (CYRILLIC.test(sentence)) return "en";
  const counts = MARKS.map(([name, marks]) => ({ name, count: sentence.match(marks)?.length ?? 0 }));
  const best = Math.max(...counts.map(({ count }) => count));
  if (!best) return fallback;
  const top = counts.filter(({ count }) => count === best).map(({ name }) => name);
  return top.length === 1 ? top[0]! : top.includes("en") ? "en" : fallback;
}
const FIRST_FR = re("‹(?:je|moi|me|mon|ma|mes|nous|notre|nos)›|‹[jm]['’](?=\\p{L})");
const FIRST_DE = re("‹(?:ich|mich|mir|mein|meine|meinen|meinem|meiner|meines|wir|uns|unser\\p{L}*)›");
// "…mein Investment in einen Gewinn von 10.780 € verwandelt", "…transformé mon investissement en 8 000 €": the stake is in the
// sentence before.
const BACKREF = re("‹(?:mein|meine|meinen|unser\\p{L}*|mon|ma|mes|notre|nos) (?:investment|investition|einsatz|einlage|kapital|geld|investissement|capital|depot|mise|placement)s?\\s(?:initial\\p{L}*\\s)?(?:in|zu|auf|en|a)›");

// The claim is the author's: a first-person word in its own clause, or a sentence that opens with it and a first-person word in the
// next ("From $200 to $7,800 in 5 days!!! I'm so grateful…").
// A sentence of an English message, or one with a word only English has, is also read in English, as before #468: "Mrs Ursula Von
// Der Leyen-Aus turned my $500 into $9,000 trading" counts more German marks.
const ENGLISH_ONLY = re("‹(?:the|and|is|are|was|to|of|with|my|i|you|it|that|for|have|this|just|we|our|he|she|his|her|him|they|their|from|into|after|within)›");
function claimsProfit(sentence: string, next = "", fallback: Language = "en"): boolean {
  const found = amounts(sentence);
  if (found.length < 2 || isQuestion(sentence)) return false;
  // The "me" of a t.me/ link is no English word, and a French or German sentence in an English message is also read in its own language.
  const guess = language(sentence.replace(HANDLES, " "), fallback);
  const lex = fallback === "en" ? EN_RU : LEXICONS[guess];
  return claimsIn(lex, sentence, next, fallback, found) || lex !== EN_RU && ENGLISH_ONLY.test(sentence) && claimsIn(EN_RU, sentence, next, fallback, found)
    // The English guard still holds over that reading: "…Message her @… if you want the flat J'ai investi…".
    || lex === EN_RU && guess !== "en" && !CLAIM_GUARD.test(sentence) && claimsIn(LEXICONS[guess], sentence, next, fallback, found);
}
function claimsIn(lex: Lexicon, sentence: string, next: string, fallback: Language, found: Amount[]): boolean {
  if (!lex.first(sentence) && !LEXICONS[language(next, fallback)].first(next)) return false;
  // The result is the next amount, or the next one with a currency: "Вложила 10 000 ₽, через 2 дня вывела 150 000 ₽".
  return found.some((a, i) => [found[i + 1], found.slice(i + 1).find((next) => next.money)].some((b) => {
    // The result is money ("got 5,000 kWh", "100 usdt в 9500" are no gain), in the stake's currency if it names one.
    // A hypothetical or someone's claim guards the claim's own clause, up to its result: "…$38,600 in 48 hours, if you want the
    // same contact him" still claims it.
    if (!b || !b.money || a.currency && a.currency !== b.currency || lex.guard.test(sentence.slice(0, b.end))) return false;
    const before = sentence.slice(Math.max(0, a.start - 60), a.start);
    const gap = sentence.slice(a.end, b.start);
    // The claim's own clause: "Bitcoin went from $16k to $100k, I'm holding" or "I saw a post: sir X turned his $500…" is
    // no claim of the author's, and a price is no stake ("My rent went from $1,000 to $2,000").
    const lead = sentence.slice(Math.max(0, a.start - 120), a.start);
    const tail = sentence.slice(b.end, b.end + 120);
    const stake = () => lead.slice(Math.max(...[",", ":", ";"].map((mark) => lead.lastIndexOf(mark))) + 1) + gap;
    const clause = () => stake() + tail.split(/[,:;]/u)[0];
    const opensFrom = lex.opensFrom.test(sentence.slice(0, a.start)) && (!lex.opensFromTraded || TRADING.test(sentence) || TRADING_FR_DE.test(sentence));
    const mine = () => lex.first(clause()) || opensFrom;
    const cue = (lead: RegExp) => {
      const match = lead.exec(before);
      const head = match && sentence.slice(0, a.start - before.length + match.index);
      return head !== null && !lex.negated(head, sentence);
    };
    if (lex.gapNegated?.test(gap)) return false;
    // English and Russian ranges ("I went from $500 to…") need the author's stake, an earning verb or a trading subject; a French or
    // German sentence opening with the range needs a trading word.
    const ranged = () => lex === EN_RU ? cue(RANGED) && (OWN_STAKE.test(before) || EARNS.test(clause()) || opensFrom
      || RANGED_SUBJECT.test(before) && (TRADING.test(clause()) || HONORIFIC.test(clause()))) : opensFrom;
    const done = !lex.done || lex.done.test(before.slice(-40) + gap + tail.slice(0, 60));
    // German verbs after the stake: "Ich habe nicht 2.000 $ investiert" is negated before the stake.
    const stakedAfter = () => lex.stakedAfter?.test(gap) && !lex.negated(sentence.slice(0, a.start), sentence);
    // "…investiert und 10.000 € nie erhalten": the negation stands between the result and the verb.
    const paidAfter = () => { const paid = lex.paidLast?.exec(tail); return Boolean(paid) && !lex.gapNegated?.test(paid![0]); };
    const paidLast = () => paidAfter() && lex.joinGap!.test(gap);
    const grew = b.value >= 2 * a.value && a.value > 0
      && ((cue(lex.grown) || ranged()) && lex.grownGap.test(gap) && done || lex.owned.test(before) && (lex.becameGap.test(gap) || lex.stakeOwnedGap?.test(gap) && lex.stakeWord!.test(before)) && done
        || (cue(lex.staked) || stakedAfter()) && (lex.paidGap.test(gap) || paidLast())
        || lex.backref?.test(gap) && lex.stakeWord!.test(before) && done);
    const earned = a.value >= 2 * b.value && b.value > 0 && (cue(lex.earned) && lex.fromGap.test(gap)
      || Boolean(lex.earnedAfter?.test(gap) || lex.paidLast && lex.fromGap.test(gap) && paidAfter()) && !lex.negated(sentence.slice(0, a.start), sentence));
    // A price on the stake's side is no stake; an ad's "…with zero fees" after the result is still an ad.
    return (grew || earned) && mine() && !lex.priced.test(stake()) && !lex.pricedAfter.test(tail)
      && !lex.lostAfter?.test(tail.split(/[,;:.!?–—]/u)[0]!.slice(0, 40)) && !lex.blockedAfter?.test(tail.split(/[.!?]/u)[0]! + (lex === EN_RU ? ` ${next}` : ""))
      && !lex.lostBefore?.test(gap);
  }));
}
const CONTACT_CALL = any(
  "‹(?:contact|reach out to|reach|message|text|write to|dm|pm|inbox|call|chat with|talk to|get in touch with|connect with|whatsapp) (?:him|her|them|sir|mr|mrs|ms|miss|madam|ma['’]?am|the (?:expert|admin|manager|mentor|coach|trader|broker|team|account manager))›",
  "‹thank me later›",
  // An endorsement aimed at the contact: "would recommend @Mentor_…", "all thanks to @…".
  "‹(?:recommend\\p{L}*|thanks to|grateful to)\\s(?:[\\p{L}'’.-]+\\s){0,3}?(?=@[a-z]|t\\.me/|wa\\.me/|telegram\\.me/)",
  "‹(?:свяжитесь|связывайтесь|свяжись|обращайтесь|обратитесь|обратись|пишите|напишите|пиши|напиши) (?:с ним|с ней|ему|ей|к нему|к ней)›",
  "‹(?:потом|позже) (?:скажете|скажешь) (?:мне )?спасибо|‹спасибо (?:мне )?(?:скажете|скажешь) (?:потом|позже)");
const CONTACT_CALL_ALL = new RegExp(CONTACT_CALL.source, "giu");
// #468: French words that tell rather than call before "contacte" or "écris": the tu-imperative folds into the participle ("j'ai
// contacté M. X", "m'a contacté moi aussi") and the first person ("j'écris à M. X", "je contacte M. X").
// "après avoir contacté", "je l'ai déjà contacté", "je les ai tous contactés".
const TOLD_WORDS_FR = "‹(?:j['’]|(?:je|tu|il|elle|on|a|ai|as|ont|avons|avez|avait|avais|ete|avoir|deja|aussi|tous|toutes)\\s)";
// An adverb may stand between: "J'ai personnellement contacté M. Dupont".
const TOLD_FR = `(?<!${TOLD_WORDS_FR}(?:(?:\\p{L}+ment|deja|aussi|enfin|hier|souvent|bien|tous|toutes|plusieurs fois|moi-meme|lui-meme|elle-meme)\\s){0,2})`;
// A French infinitive calls only after an imperative: "N'hésitez pas à le contacter", "veuillez contacter M. X"; "Impossible de le
// contacter", "j'ai voulu contacter M. X" tell.
const URGED_FR = "‹(?:veuillez|hesitez pas a|hesite pas a|il suffit de|pensez a|vous pouvez|tu peux|(?:je|nous) (?:vous|te) (?:conseill\\p{L}*|recommand\\p{L}*) de|(?:je|nous) (?:vous|te) invit\\p{L}* a)\\s";
// French and German calls aimed at a person, read only in a French or German message: "contactez-le", "contactez M.", "contactez-moi",
// "n'hésitez pas à le contacter", "écrivez-lui", "rejoignez-le", "Kontaktieren Sie den Administrator", "Kontaktieren Sie mich",
// "schreibt ihr", "schreibt mir", "setzt euch … in Verbindung", "nehmt Kontakt auf". A pronoun is the object only when hyphenated
// ("contactez le service client" or "écrivez leur nom" name a thing), and the formal "Sie" is the subject ("Kontaktieren Sie den
// Kundenservice" calls no one). A bank's adviser is no funnel ("contactez le conseiller de votre banque", "den Berater"). "Kontaktiert",
// "schreibt" and "wendet" call only first in their clause ("Seitdem schreibt mir jemand" tells, and so does a clause whose subject is a
// third person: see thirdPersonTold), and "kontaktiere" or "schreib" only without "ich". "Rejoignez le groupe" or "cliquez sur le lien"
// only point (POINTER_CALL).
const CONTACT_CALL_FR_DE = any(
  "‹(?:contactez|contacte)-(?:le|la|les|lui|leur|moi)›", `‹contactez moi›|${TOLD_FR}‹contacte moi›`,
  `(?:‹contactez|${TOLD_FR}‹contacte|${URGED_FR}contacter) (?:m|mr|mme|mlle|monsieur|madame|l['’]expert\\p{L}*|l['’]administrat\\p{L}*|le (?:gestionnaire|mentor|coach|trader|courtier)|la (?:gestionnaire|mentore|coach))›`,
  "‹(?:ecrivez|ecris)-(?:lui|leur|moi)›", `(?:‹ecrivez|${TOLD_FR}‹ecris) (?:lui|moi|a (?:m|mr|mme|mlle|monsieur|madame))›`, "‹(?:rejoignez|joignez)-(?:le|la|les)›", "‹(?:rejoignez|joignez) (?:m|mr|mme|mlle|monsieur|madame)›",
  `${URGED_FR}(?:le|la|les|lui|leur) (?:contacter|ecrire|joindre|rejoindre)›`,
  "‹(?:remerciez-moi|me remercier(?:ez)?|me remercierez) (?:plus tard|ensuite|apres)|‹(?:vous|tu) (?:me remercierez|me remercieras|pourrez ensuite me remercier)",
  "‹(?:kontaktieren|schreiben|wenden) sie (?:sich )?(?:an )?(?:ihn|ihr|ihm|sie|mich|mir|frau|herrn?|den (?:administrator|admin|manager|mentor|experten|trader|broker)|die (?:administratorin|managerin|mentorin|expertin|traderin|brokerin))›",
  "(?:(?<=^\\s?|[,:;–—-]\\s?|‹(?:und|einfach|bitte|also)\\s)(?:kontaktiert|schreibt)|(?<!‹ich\\s)‹(?:kontaktiere|schreib)) (?:euch |dich )?(?:an )?(?:ihn|ihr|ihm|sie|mich|mir|frau|herrn?|den (?:administrator|admin|manager|mentor|experten|trader|broker)|die (?:administratorin|managerin|mentorin|expertin|traderin|brokerin))›",
  "(?:(?<=^\\s?|[,:;–—-]\\s?|‹(?:und|einfach|bitte|also)\\s)wendet euch|(?<!‹ich\\s)‹wende dich) an (?:ihn|sie|frau|herrn?|den (?:administrator|admin|manager|mentor|experten|trader|broker)|die (?:administratorin|managerin|mentorin|expertin|traderin|brokerin))›",
  "‹(?:setzt euch|setzen sie sich|setz dich) (?:[\\p{L}'’]+ ){0,5}?in verbindung›", "‹(?:nehmt|nehmen sie|nimm) (?:[\\p{L}'’]+ ){0,3}?kontakt auf›",
  "‹bedank\\p{L}* (?:dich |euch |sie sich )?(?:spater|danach) bei mir›");
const CONTACT_CALL_FR_DE_ALL = new RegExp(CONTACT_CALL_FR_DE.source, "giu");
// "…, aber Herr Weber ignoriert mich, schreibt mir nur Ausreden", "Seit Wochen ruft er an und kontaktiert mich": a German verb in
// the third person after a comma or "und" whose sentence names a third-person subject tells what that person does to the author.
// A third person as the object ("Frau Lang hat mir geholfen, kontaktiert sie") still calls, and so does "Ich habe es geschafft,
// schreibt mir".
const THIRD_PERSON_DE = re("(?<!‹(?:mit|bei|von|vom|an|fur|uber|dank|zu|zur|zum|durch|gegen|ohne|um|den|dem)\\s)(?:‹(?:er|sie|jemand|herrn?|frau|hr|fr)›"
  // A person as the subject: "Der Manager sagt…", "Der Broker hat mein Konto gesperrt", "Mein Berater will jetzt Gebühren". A noun ads
  // praise counts only doing something to the author ("Die Plattform sperrt mein Konto"): "die Plattform funktioniert" or "mein Mentor
  // hilft gern" tells nothing against the author.
  // One person, not the author's partner ("Mein Mann und ich haben…"), plural staff ("Die Admins hier wissen Bescheid") or a recommendation
  // ("Der Broker ist seriös").
  + "|(?:‹(?:der|mein|dein|sein|unser)\\s(?:manager|broker|berater|betreuer|mann|typ|kerl|betruger|admin|chef|ansprechpartner)|‹(?:die|meine|deine|seine|unsere)\\s(?:managerin|brokerin|beraterin|betreuerin|betrugerin|adminin|chefin|ansprechpartnerin))›"
  + "(?!\\s(?:und (?:ich|wir)|(?:ist|war|bleibt)\\s(?:(?:wirklich|sehr|absolut|echt|total|einfach)\\s)?(?:serios|zuverlassig|ehrlich|top|super|toll|klasse|kompetent|professionell|vertrauenswurdig|gut|spitze|der beste|die beste))›)"
  + "|‹(?:der|die|mein|meine|dein|deine|sein|seine|unser|unsere)\\s(?:mentor\\p{L}*|trader\\p{L}*|experte\\p{L}*|support|kundenservice|plattform|firma)\\s(?:[\\p{L}'’]+\\s){0,2}?(?:ignoriert|verlangt|droht|ruft|antwortet|fordert|sperrt|blockiert|lugt|betrugt|reagiert|schweigt|vertrostet|meldet|sagt|erzahlt|will|(?:hat|haben)\\s(?:[\\p{L}'’]+\\s){0,3}?(?:gesperrt|blockiert|eingefroren|gestohlen))›)");
const TOLD_VERB_DE = re("^(?:kontaktiert|schreibt) (?:mich|mir)›");
const AFTER_JOIN_DE = re("(?:,|‹und)\\s?$");
// A third person after a preposition is no subject: "Ich habe mit Frau Lang 500 € investiert und 9.000 € erhalten, schreibt mir" calls.
const thirdPersonTold = (head: string, call: string) => TOLD_VERB_DE.test(call) && AFTER_JOIN_DE.test(head.slice(-6)) && THIRD_PERSON_DE.test(head);
// A call to click, tap, follow or join only points, like an arrow: "Join my channel t.me/my_notes", "link in bio @my_notes" share the
// author's own channel; "Click the link below … t.me/+…" points at a private invite.
const POINTER_CALL = any(
  "‹click (?:on )?(?:the |this |my )?(?:link|below|here|button)", "‹(?:tap|follow|use|open|visit) (?:on )?(?:the|this|my) link›", "‹links? (?:below|here|in (?:my |the )?bio)›",
  "‹join (?:the|his|her|their|my|this|our) (?:channel|group|community|team)›", "‹join (?:now|today|here|us)›",
  "‹(?:переходите|переходи|перейдите|перейди|жмите|жми|нажмите|нажми|кликайте) (?:по |на )?(?:ссылк|кнопк)", "‹ссылк\\p{L}* (?:ниже|внизу|в профиле|в био)",
  // #468: "cliquez sur le lien", "lien ci-dessous", "rejoignez ma chaîne", "klicken Sie auf den Link", "Link unten", "untenstehenden Link".
  "‹(?:cliquez|clique|cliquer|appuyez|appuie) (?:sur |ici)?(?:le |ce |mon )?(?:lien|bouton)", "‹liens? (?:ci-dessous|ci dessous|en bas|dans (?:ma |la )?bio)›",
  "‹rejoignez (?:sa|son|ses|le|la|notre|nos|mon|ma|leur) (?:chaine|canal|groupe|communaute|equipe)›", "‹rejoignez-nous›",
  "‹(?:klicken|klickt|klicke|klick|tippen|tippt|tippe) (?:sie |einfach |jetzt |hier |unten )*(?:auf )?(?:den |diesen |meinen |ihren |seinen )?(?:link|button)",
  "‹links? (?:unten|unter (?:diesem|dem) (?:post|beitrag)|in (?:meiner |der )?bio)›", "‹(?:untenstehenden|folgenden|unteren|unten stehenden) link›");
// #468: a French or German word introducing a link only points too, like "Details: t.me/…" or "here @…" in callsToDm: "Détails ici :
// t.me/…", "Infos hier: @…". Read only in French or German ("hier" is yesterday in French, so each language has its own words).
const POINTER_BEFORE_LINK: Record<"fr" | "de", RegExp> = {
  fr: re("‹(?:details?|ici|liens?|infos?|informations?|ci-dessous|ci dessous)›[^.!?]{0,20}?(?:@[a-z][a-z0-9_]{3,}|t\\.me/|wa\\.me/|https?://)|‹contact\\p{L}*[^.!?]{0,20}?(?:@[a-z][a-z0-9_]{3,}|t\\.me/|wa\\.me/|https?://)"),
  de: re("‹(?:details?|hier|links?|infos?|informationen|unten|(?<!(?:nicht|nie|niemand|nichts|kein\\p{L}*) )mehr)›[^.!?]{0,20}?(?:@[a-z][a-z0-9_]{3,}|t\\.me/|wa\\.me/|https?://)|‹kontakt\\p{L}*[^.!?]{0,20}?(?:@[a-z][a-z0-9_]{3,}|t\\.me/|wa\\.me/|https?://)"),
};
const ARROW = new RegExp(ARROWS.source, "u");
// A public link the author labels as their own right before it, at most three filler words between ("My channel 👇 @…", "My notes
// are here: t.me/…", "Мой канал тут 👇", "Join my channel t.me/…",
// "link in my bio @…", "Мой канал 👇") shares, even after thanking a public figure: "Thanks Mr Buffett 😄 My notes 👇 t.me/my_brk_notes".
// Only "my": "our group" is the chat the ad is posted in, and a label elsewhere in the text ("he commented on my page") labels no
// link, nor does "my page" inside the credit ("Sir Daniel turned my page around 👇"). A private invite stays a funnel whatever its
// label.
const OWN_LINK = re(`‹(?:my|мой|мои|моя)\\s(?:own\\s|personal\\s|личн\\p{L}*\\s)?(?:channel|notes|blog|journal|diary|newsletter|substack|page|bio|telegram|канал|блог|заметки|дневник|страниц\\p{L}*|телеграм\\p{L}*)›(?:[^\\p{L}\\p{N}@\\n]{1,6}(?:is|are|here|below|link|links|free|on|in|telegram|тут|здесь|ниже|вот|ссылка|бесплатно|в|телеграм\\p{L}*)›){0,3}[^\\p{L}\\p{N}@]{0,12}(?:https?://)?(?:${"(?:t\\.me|telegram\\.(?:me|dog))/"}|@[a-z])`);
// #468: the same in French and German, read only there: "Mes notes ici : t.me/…", "Ma chaîne 👇 @…", "Mein Kanal 👇 @…", "Meine
// Notizen hier: t.me/…". "sa chaîne" or "ihr Kanal" is someone else's.
const OWN_LINK_FR_DE = re(`‹(?:ma|mon|mes|mein|meine|meinen|meinem)\\s(?:propre\\s|perso\\s|personnel\\p{L}*\\s|eigene[nmr]?\\s|personliche[nmr]?\\s)?(?:chaine|canal|blog|notes|journal|page|bio|telegram|kanal|notizen|seite|tagebuch|newsletter)›(?:[^\\p{L}\\p{N}@\\n]{1,6}(?:est|sont|ici|ci-dessous|la|voici|gratuit\\p{L}*|sur|dans|en|telegram|ist|sind|hier|unten|auf|in|im|kostenlos|gratis|link)›){0,3}[^\\p{L}\\p{N}@]{0,12}(?:https?://)?(?:${"(?:t\\.me|telegram\\.(?:me|dog))/"}|@[a-z])`);
// An arrow is a call only toward a private invite or a third party the message credits ("sir X… 👇", "thanks to Mr…"); "Good book on
// it 👇 t.me/…" or "My channel 👇 @…" shares content.
// The credited third party is a named person: a title before a name ("sir Daniel", "Mrs Kate", "Мистер Джон", "all thanks to miss
// zala horvat" as the prod copies write it) or a role word right before a capitalised name in the same sentence ("mentor Anna",
// "Expert Sarah", "EXPERT SARAH", "с ментором Анной", "Спасибо ментору Ольге"). A bare role or thanks word credits no one: "As a
// trader I turned…", "I'm a swing trader. Patience…", "I'm no expert", "via my broker in 2015", "Thanks to compound interest",
// "Спасибо, что читаете". Noun cases only ("с ментором Анной"), not adjectives such as "экспертный совет"; bare pronouns ("его",
// "she") are in most messages. Both are look-aheads, so "my mentor mr ben" still reaches "mr ben".
const TITLE_CREDIT = re("‹(sir|mr|mrs|ms|miss|madam|(?:сэр|мистер)(?:[аеуы]|ом)?|миссис)›(?=\\.? (\\p{L}+))", "giu");
const ROLE_CREDIT = re("‹(mentors?|experts?|coach|trader|account manager|(?:ментор|эксперт|трейдер)(?:[аеуы]|ом|ов|ам|ами|ах)?)(?= (\\p{L}+))", "giu");
// A capitalised word after a role names a tool or a product, not a person: "Expert Advisor", "Mr Market". A broker is a firm ("my
// broker Revolut"), so it credits no one without a title.
const NOT_NAME = re("^(?:advisors?|advice|level|mode|tips?|signals?|team|group|channel|course|program|bot|trading|trader|investor|account|market)$");
// A function word is no name, even capitalised elsewhere: "I miss my old portfolio… My notes 👇", "yes sir I turned…".
const FUNCTION_WORD = re("^(?:i|me|my|you|your|he|him|his|she|her|it|its|we|us|our|they|them|their|the|a|an|this|that|these|those|and|or|but|so|if|to|of|in|on|at|for|with|from|by|out|up|is|was|are|were|be|been|do|did|have|has|had|not|no|yes|what|how|who|why|when|then|just|all|any|some|i['’]m|я|мне|меня|мой|мои|ты|вы|он|она|они|мы|и|а|но|не|да|нет|что|как|это|в|на|с|за|по)$");
const NO_CREDIT_EN = re("‹(?:no|not|never|without|any)\\s(?:[\\p{L}'’]+\\s)?$");
const NO_CREDIT_RU = re("‹(?:no|not|never|without|без|ни|не|никаких|никакого|никакой)\\s(?:[\\p{L}'’]+\\s)?$");
// "miss" is a verb unless it follows words that take a person ("all thanks to miss zala", "with miss…") or is written "Miss" mid-sentence
// or before a capitalised name: "I miss Bitcoin at $3k", "…and miss nothing" and "Miss buying BTC…" credit no one. "sir" and "madam"
// after "yes", "no" or "ok" address the reader ("Yes, sir…"); "Thank you sir Daniel" credits him.
const MISS_LEAD = re("‹(?:(?:thanks|thank|grateful) to|with|by|from|via|met|meet|contact|thank|thanks)\\s$");
const MISS = re("^miss$");
const VOCATIVE = re("^(?:sir|madam)$");
// A capital "Miss" opening a sentence is the verb ("Miss buying BTC at $3k"), unless a capitalised name follows ("Miss Vera turned…").
const capitalMiss = (raw: string) => new Set([...raw.matchAll(/(?<![\p{L}\p{N}])(?:Miss|MISS)[ \t\u00a0\u202f]+(\p{L}+)/gu)]
  .filter(({ index, 1: name }) => /^\p{Lu}/u.test(name!) || !/(?:^|[.!?\n])\s*$/u.test(raw.slice(0, index)))
  .map(([, name]) => promoText(name!)));
const VOCATIVE_LEAD = re("‹(?:yes|yeah|no|ok|okay|da|да|нет)[,!]?\\s$");
// Adjacent word pairs of the raw text, folded, whose second word is capitalised ("mentor Anna") or both are in capitals ("EXPERT
// SARAH"): case is gone from the folded text the patterns read. A look-ahead keeps every overlapping pair.
function namedPairs(raw: string): Set<string> {
  const pairs = new Set<string>();
  for (const [, first, second] of raw.matchAll(/(?<![\p{L}\p{N}_@/])(?=(\p{L}+)[ \t\u00a0\u202f]+(\p{Lu}\p{Ll}+|\p{Lu}{2,})(?![\p{L}\p{N}]))/gu)) {
    if (/^\p{Lu}+$/u.test(second!) && first !== first!.toUpperCase()) continue;
    pairs.add(`${promoText(first!)} ${promoText(second!)}`);
  }
  return pairs;
}
// #468: French and German titles and roles, read only in a French or German message. "M." needs its period ("I'm" folds to "i'm"),
// and so do "Hr." and "Fr." ("…site.fr Merci"). "meine Frau" is the author's wife, not a credit; a role still needs a capitalised name
// ("le coach Pierre", "Mentorin Anna"), and German capitalises every noun, so more words name no person ("Experten Tipps", "Trader
// Gruppe").
const TITLE_CREDIT_FR_DE = re("‹(m(?=\\.)|mr|mme|mlle|monsieur|madame|herrn?|frau|(?:hr|fr)(?=\\.))›(?=\\.? (\\p{L}+))", "giu");
const ROLE_CREDIT_FR_DE = re("‹(mentore?s?|experte?s?|coachs?|conseill(?:er|ere)s?|mentorin|expertin|experten|berater(?:in)?|trader(?:in)?)(?= (\\p{L}+))", "giu");
const NOT_NAME_FR_DE = re("^(?:gruppe|kanal|programm|konto|markt|signale|tipps?|kurs|kurse|plattform|rat|meinung|strategie|community|groupe|canal|programme|compte|marche|conseils?|cours|equipe|plateforme|signaux|strategies?|communaute|forex|krypto|crypto|bitcoin)$");
const FUNCTION_WORD_FR_DE = re("^(?:je|j|moi|me|m|tu|te|vous|il|elle|on|nous|ils|elles|le|la|les|l|un|une|des|du|de|d|et|ou|mais|donc|car|si|a|au|aux|en|dans|sur|pour|par|avec|sans|est|sont|ai|as|ont|etait|ce|cette|ces|cet|que|qui|ne|pas|oui|non|merci|tres|plus|ich|mich|mir|du|dich|dir|er|sie|es|wir|ihr|uns|euch|der|die|das|den|dem|des|ein|eine|einen|einem|einer|und|oder|aber|wenn|mit|von|zu|auf|in|im|an|am|bei|fur|aus|nach|so|wie|was|wer|dass|auch|nur|noch|schon|sehr|ist|sind|war|hat|habe|haben|hatte|wird|wurde|nicht|kein|keine|ja|nein|danke)$");
const NO_CREDIT_FR_DE = re("‹(?:sans|aucun\\p{L}*|pas|jamais|ni|kein\\p{L}*|ohne|nicht|nie|niemals)\\s(?:[\\p{L}'’]+\\s)?$");
const OWNER_DE = re("‹(?:mein|meine|meiner|meinem|meinen|dein\\p{L}*|sein|seine|seiner|seinem|seinen|ihr|ihre|ihrer|ihrem|ihren|unser\\p{L}*|euer|eure\\p{L}*)\\s(?:\\p{L}+\\s)?$");
// "Frau", "Herr", "Hr." and "Fr." credit only before a capitalised name in the raw text: "Die Frau meines Bruders", "eine Frau namens
// Anna" and "Mo.–Fr. bis 18 Uhr" credit no one.
const germanTitled = (raw: string) => new Set([...raw.matchAll(/(?<![\p{L}\p{N}])(?:Frau|FRAU|Herrn?|HERRN?|Hr\.|Fr\.)[ \t  ]+(\p{Lu}\p{L}*)/gu)]
  .map(([, name]) => promoText(name!)));
function thirdParty(text: string, raw: string, lang: Language = "en"): boolean {
  const pairs = namedPairs(raw);
  const lead = CYRILLIC.test(text) ? NO_CREDIT_RU : NO_CREDIT_EN;
  const credited = (match: RegExpMatchArray, ok: (before: string) => boolean) => {
    const before = text.slice(Math.max(0, match.index! - 40), match.index);
    return !NOT_NAME.test(match[2]!) && !FUNCTION_WORD.test(match[2]!) && !lead.test(before) && ok(before);
  };
  if ([...text.matchAll(TITLE_CREDIT)].some((match) => credited(match, (before) => {
    if (MISS.test(match[1]!)) return MISS_LEAD.test(before) || capitalMiss(raw).has(match[2]!);
    return !VOCATIVE.test(match[1]!) || !VOCATIVE_LEAD.test(before);
  })) || [...text.matchAll(ROLE_CREDIT)].some((match) => credited(match, () => pairs.has(`${match[1]!.split(" ").at(-1)} ${match[2]}`)))) return true;
  if (lang === "en") return false;
  const named = (match: RegExpMatchArray) => {
    const before = text.slice(Math.max(0, match.index! - 40), match.index);
    return ![NOT_NAME, NOT_NAME_FR_DE, FUNCTION_WORD, FUNCTION_WORD_FR_DE].some((words) => words.test(match[2]!)) && !NO_CREDIT_FR_DE.test(before)
      && (!/^(?:herrn?|frau|hr|fr)$/u.test(match[1]!) || !OWNER_DE.test(before) && germanTitled(raw).has(match[2]!));
  };
  return [...text.matchAll(TITLE_CREDIT_FR_DE)].some(named)
    || [...text.matchAll(ROLE_CREDIT_FR_DE)].some((match) => named(match) && pairs.has(`${match[1]} ${match[2]}`));
}
// A private invite or a direct contact is a funnel nobody uses to share a post or their own public channel.
const PRIVATE_INVITE = re("(?:t\\.me|telegram\\.(?:me|dog))/(?:\\+|joinchat/)|wa\\.me/|chat\\.whatsapp\\.com/");
// A channel post's permalink ("t.me/finance_books/12", "t.me/c/123/45") shares a post like a web link: no funnel.
const TG_CHAT = "(?:t\\.me|telegram\\.(?:me|dog))/(?![a-z0-9_]+/\\d)";
// An invite, channel or contact link: t.me or WhatsApp, a handle (not an e-mail), a phone number, or URL buttons.
const CONTACT_LINK = re(`${TG_CHAT}|(?:wa\\.me|chat\\.whatsapp\\.com)/|(?<![\\p{L}\\p{N}._])@[a-z][a-z0-9_]{3,}›|(?<![\\p{L}\\p{N}])\\+\\d(?:[ -]?\\d){9,13}(?![\\p{L}\\p{N}])`);
// A contact on the message's last line, alone or after a label: "…all thanks to miss X.\n@message_Admin_…".
const closingLink = (frDe: boolean) => re(`(?:^|\\n)\\s?(?:(?:contact|whatsapp|telegram|tg|контакт\\p{L}*|телеграм|тг|ватсап${"|contactez|ecrivez|kontakt".repeat(Number(frDe))})\\s?:?\\s?)?(?:https?://)?(?:(?:${TG_CHAT}|wa\\.me/|chat\\.whatsapp\\.com/)\\S+|@[a-z][a-z0-9_]{3,}|\\+\\d(?:[ -]?\\d){9,13})\\s?$`);
// #468: "Contactez : @…", "Kontakt: @…" label the contact only in French or German.
const CLOSING_LINK = { en: closingLink(false), frDe: closingLink(true) };
// A contact verb or label right before the link or handle calls on its own: "Contact @…", "Пишите в телеграм @…", "Связь: @…",
// "Join t.me/…", "My contact: @…"; "here" or "Details:" before it only points, and so does the author's own Telegram or WhatsApp
// ("My Telegram 👇 @…").
const NAMED_CALL = re(`‹(?:contact|write(?: to)?|message|text|(?<!‹(?:my|мой|мои)\\s)(?:whatsapp|telegram)|join|пиши(?:те)?|напиши(?:те)?|связь|контакт\\p{L}*|обращайтесь|жми(?:те)?|переходи(?:те)?|(?:свяжитесь|свяжись|связывайтесь|обратитесь|обращайтесь) (?:с|со|к) \\p{L}+(?: \\p{L}+)?)(?:\\s(?:в|on|in|via)\\s(?:telegram|whatsapp|телеграм\\p{L}*|тг|ватсап\\p{L}*))?\\s?:?\\s?(?:https?://)?(?:@[a-z]|${TG_CHAT}|wa\\.me/)`);
// #468: "Contactez-le @…", "Écrivez-lui sur Telegram : @…", "Rejoignez : t.me/…", "Kontaktieren Sie @…", "Kontakt: @…", read only in
// French or German; "ici" or "Détails :" before the link only points (POINTER_BEFORE_LINK).
// "contacte", "écris" and "schreib" are also a participle or the first person ("Impossible de contacter @…", "j'écris @…", "ich schreib
// @…" tell), so they call only as CONTACT_CALL_FR_DE reads them.
const NAMED_CALL_FR_DE = re(`(?:‹(?:contactez(?:-le|-la)?|contacte-(?:le|la|moi)|ecrivez(?:-lui)?|ecris-lui|rejoignez(?:-le|-la)?|kontaktieren(?: sie)?|schreiben sie|kontakt)|${TOLD_FR}‹(?:contacte|ecris)|${URGED_FR}contacter|(?<!‹ich\\s)‹(?:kontaktier|schreib)|(?<=^\\s?|[.!?\\n,:;–—-]\\s?|‹(?:und|einfach|bitte|also)\\s)(?:kontaktiert|schreibt))(?:\\s(?:sur|via|par|auf|uber|per|bei|im|in)\\s(?:telegram|whatsapp))?\\s?:?\\s?(?:https?://)?(?:@[a-z]|${TG_CHAT}|wa\\.me/)`);
// A French or German word on "contact" or "joindre" points at a link after it only as a label, an imperative or an urged infinitive:
// "Contacts : t.me/+…", "Contactez l'équipe sur t.me/+…", "Pour le contacter : @…", "N'hésitez pas à le contacter", "Kontaktdaten:
// t.me/+…", "Kontaktiert ihn hier", "Jetzt kontaktieren t.me/+…", "Zögert nicht, ihn zu kontaktieren". Every other form tells and is
// blanked before the pointers and the calls read the text: "m'a contacté moi aussi, @…", "Je l'ai déjà contactée sur @…", "Après
// avoir contacté…", "Impossible de le contacter, t.me/+…", "Je n'arrive plus à le joindre…", "Wir kontaktieren ihn jeden Tag
// t.me/+…", "Seitdem kontaktiert mich niemand mehr, t.me/+…", "Unmöglich, ihn zu kontaktieren: t.me/+…".
// The raw imperative may hide behind homoglyphs ("Cоntacte-le" with a Cyrillic о), so the folded "contacte" turns participle only when
// the raw text writes "contacté" with its accent and never without.
const UNACCENTED_CONTACTE = /(?<![\p{L}\p{N}])[cс][oо0]nt[aа][cс]t[eе](?![\p{L}\p{N}\p{M}])/iu;
const ACCENTED_CONTACTE = /(?<![\p{L}\p{N}])[cс][oо0]nt[aа][cс]t(?:[éè]|[eе]\u0301)/iu;
const FOLDED_CONTACTE = re("‹contacte›", "giu");
const CONTACT_WORD_FR_DE = re("‹(?:contact|kontakt)\\p{L}+|‹joi(?:gn|nd)\\p{L}*", "giu");
// Labels of a channel, not "Kontaktabbruch" or "Kontaktsperre".
const CONTACT_LABEL_FR_DE = re("^(?:contacts|contactez|joignez|kontakt(?:e|daten|infos?|informationen|adressen?|person|aufnahme|formular|nummer|moglichkeit(?:en)?|details|link))$");
const URGED_BEFORE_FR_DE = re(`(?:${URGED_FR}|‹pour\\s)(?:(?:le|la|les|lui|leur|me|nous)\\s|l['’])?$`
  + "|‹(?:empfehle\\p{L}*|rate|zogert nicht|zogere nicht|zogern sie nicht|solltet|solltest|sollten sie|konnt|konnen sie|kannst|musst|mussen sie)(?:\\s?,)?\\s(?:[\\p{L}'’]+(?:\\s?,)?\\s){0,4}?(?:zu\\s)?$");
const UNABLE_BEFORE_FR_DE = re("‹(?:pas|plus|jamais|impossible|nicht|nie|niemals|kein\\p{L}*|kaum|unmoglich|schwer|niemand)›(?:\\s?,)?\\s(?:[\\p{L}'’]+\\s){0,3}?$");
// An imperative opens its clause: "Contacte-le…", "Kontaktiert ihn hier", "Bitte kontaktieren Sie…"; "et" and "und" may join a told verb
// ("…ruft er an und kontaktiert mich").
const OPENS_CLAUSE_FR_DE = re("(?:^|[.!?\\n,:;–—-]|‹(?:einfach|bitte|jetzt|gerne?|direkt|sofort))\\s?$");
// "Kontaktiert habe ich ihn über t.me/+…" tells.
const TOLD_AFTER_DE = re("^\\s(?:habe|hab|hat|haben|hatte|hatten)›");
// Advice against a contact, or a try that fails, urges nothing: "Ich rate euch, ihn nicht zu kontaktieren", "Ich rate euch ab…", "Ich
// empfehle niemandem, ihn zu kontaktieren", "Du kannst versuchen, ihn zu kontaktieren, er antwortet nie". The veto reads from the urging
// word to the verb, and a negation right before the urging word ("Ich würde nicht empfehlen, …"): "Ab sofort könnt ihr ihn
// kontaktieren" or "Keine Angst, ihr könnt ihn kontaktieren" still urge.
const URGE_VETO_FR_DE = re("‹(?:nicht|nie|niemals|kein\\p{L}*|niemand\\p{L}*|ab›(?!\\s(?:sofort|heute|morgen|jetzt))|versuch\\p{L}*|probier\\p{L}*|jamais|deconseill\\p{L}*|essaye\\p{L}*|essayer|tenter|tente\\p{L}*)›");
// French needs no lead veto: URGED_FR is never negated in front ("Je ne vous conseille pas de…" doesn't urge), while "N'attendez pas
// pour le contacter" does.
const URGE_VETO_LEAD_FR_DE = re("‹(?:nicht|nie|niemals|kein\\p{L}*|niemand\\p{L}*)\\s(?:[\\p{L}'’]+\\s){0,2}?$");
const URGE_PHRASE_DE = re("‹(?:(?:zogert|zogere|zogern sie) nicht|nicht lange|keine (?:angst|sorge|sorgen))›", "giu");
// "…, il ne répond plus (depuis des semaines)", "er antwortet nie wieder": the negation, and only a time or object phrase after it, closes
// the clause. "Il répond plus vite", "il ne répond jamais avec du retard" or "er reagiert nie genervt" praise.
const NO_ANSWER_AFTER_FR_DE = re("‹(?:antwortet|reagiert|meldet sich|schreibt zuruck|repond|reagit)\\s(?:[\\p{L}'’]+\\s)?(?:nie|nicht|niemals|mehr nicht|pas|jamais|plus)(?:\\s(?:mehr|plus|wieder|du tout|(?:seit|depuis|auf|aux|sur|per|uber|bei)\\s[\\p{L}'’]+(?:\\s[\\p{L}'’]+)?)){0,2}\\s?(?=$|[.,!?;:\\n–—-]|t\\.|@|https?:|wa\\.)");
// "Kontaktaufnahme über t.me/+… (ist seit Wochen) nicht möglich": a label whose link is said right after to be unreachable points at
// nothing. Only time words may stand between: "Kontaktdaten: t.me/+… – nichts ist unmöglich!" or "… Verluste unmöglich" still point.
const UNREACHABLE_AFTER_FR_DE = re("^\\s?:?\\s?(?:(?:uber|via|par|sur|auf|per|bei)\\s)?\\S*[^\\s.!?]\\s?(?:[–—-]\\s)?(?:(?:ist|est|leider|derzeit|aktuell|momentan|zurzeit|gerade|seit|wochen|tagen|monaten|gestern|heute|noch|immer|schon|bereits|jetzt|wieder|n['’]est|toujours|depuis|des|semaines|jours|mois|hier|actuellement|malheureusement)\\s){0,4}?‹(?:nicht (?:moglich|erreichbar)|unmoglich|geht nicht|funktioniert nicht|klappt nicht|pas possible|impossible|ne marche pas|ne fonctionne pas)›");
function callingContact(word: string, before: string, after: string): boolean {
  if (CONTACT_LABEL_FR_DE.test(word)) return !UNREACHABLE_AFTER_FR_DE.test(after);
  if (TOLD_AFTER_DE.test(after)) return false;
  const urged = /^(?:contacter|joindre|kontaktieren)$/u.test(word) ? URGED_BEFORE_FR_DE.exec(before) : null;
  if (urged) {
    return !URGE_VETO_FR_DE.test(urged[0].replace(URGE_PHRASE_DE, " ")) && !URGE_VETO_LEAD_FR_DE.test(before.slice(0, urged.index).replace(URGE_PHRASE_DE, " "))
      && !NO_ANSWER_AFTER_FR_DE.test(after);
  }
  return !UNABLE_BEFORE_FR_DE.test(before) && /^(?:contacte|kontaktiert|kontaktiere|kontaktieren)$/u.test(word) && OPENS_CLAUSE_FR_DE.test(before);
}
const LINKED_URL = re(`${TG_CHAT}|(?:wa\\.me|whatsapp\\.com)/`);
// Gain and trading words inside a handle or link ("@trade_mike", "t.me/invest_ru") tell nothing.
const HANDLES = /@[\p{L}\p{N}_]+|(?<![\p{L}\p{N}.\/-])(?:https?:\/\/)?(?:[\p{L}\p{N}-]+\.)+[a-z]{2,}\/\S*/giu;
// A victim's story or a warning: "…promised to turn my $500 into $38,000, I lost everything", "это обман".
// Talk about such posts, or a joke about them: "lol who falls for these posts", "такие сообщения уже достали".
const ABOUT_ADS = any("‹(?:falls? for|who believes|ads? like|posts? like|messages? like|such (?:posts|ads|messages)|these (?:ads|posts|messages)|this (?:ad|post)›|lol›|lmao|a?(?:ha|ха){2,}h?›|лол›|такие (?:посты|сообщения|объявления)|подобн\\p{L}* (?:посты|сообщения|объявления)|эти (?:посты|сообщения|объявления))",
  );
// #468: "ce genre de messages", "ces pubs", "mdr"; "solche Nachrichten", "wer fällt darauf rein". Read only in French or German, like
// every #468 word.
const ABOUT_ADS_FR_DE = any("‹(?:ce genre de|ces|de tels|de telles) (?:messages|posts|pubs?|publicites|annonces)›|‹(?:mdr|ptdr)›",
  "‹(?:solche|diese|derartige) (?:posts|nachrichten|beitrage|werbung|anzeigen)›|‹(?:fallt|fallen) (?:\\p{L}+ )?(?:darauf|auf (?:sowas|so etwas|das)) rein›");
const VICTIM = any("‹(?:fraud\\p{L}*|ponzi|pyramid|warning|warn(?:ed|s)?›|avoid|lost (?:my|all|everything|it|money|\\p{Sc}|\\d)|stole|stolen|stealing|thie(?:f|ves)|police|обман\\p{L}*|лохотрон\\p{L}*|пирамид\\p{L}*|потерял\\p{L}*|украл\\p{L}*|полици\\p{L}*)",
);
// #468: French and German warnings and victims, read only in French or German. German ads tell of an earlier fraud ("…da ich schon
// oft betrogen wurde"), so only a scammer, a scheme or a loss counts there; "perdu mes 500 €" is the French "lost my".
const VICTIM_FR_DE = any("‹(?:arnaque\\p{L}*|escroc\\p{L}*|escroquer\\p{L}*|mefie\\p{L}*|mefiez|mefiance|plainte|pyramid\\p{L}*|c['’]est faux›|j['’]ai (?:tout )?perdu|tout perdu|perdu (?:mes|mon|ma|nos|notre|\\p{Sc}|\\d)|m['’](?:a|ont) vole)",
  "‹(?:betruger\\p{L}*|betrugsmasche\\p{L}*|abzock\\p{L}*|vorsicht|warnung|achtung|polizei|anzeige|(?:habe|hat|haben) (?:\\p{L}+ ){0,3}?verloren|gestohlen|(?:ist|sind|war|waren) (?:\\p{L}+ )?betrug›)");
// #468: a French or German warning before a quoted ad, read in the lead before the first amount. "Signalez", "Ne tombez pas",
// "C'est faux", "Finger weg!" and "Bitte melden" warn on their own; "attention", "prudence", "faites gaffe", "faux", "aufpassen" and
// "passt auf" only with a word about a received or circulating message ("Attention, je reçois ça en privé : J'ai investi…", "Passt
// auf, das kursiert gerade! Ich habe…"). So an ad's opener ("ATTENTION : J'ai investi 500 €…", "Attention, ceci n'est pas une
// blague :", "Finger weg von Banken:"), its closer or call after the amounts, and "son attention" warn of nothing.
const WARNING_STRONG_FR_DE = re("(?<!‹(?:tiens a|voulais|voudrais|veux) (?:vous )?)‹(?:signalez|signaler|signalons|signalement|tombez pas|c['’]est faux›|finger weg›(?!\\s?(?:von|vom)›)"
  + "|bitte melden›(?!\\s(?:sie\\s)?(?:sich|dich|euch|bei)›)|melden sie (?:diese\\p{L}*|den|das|solche\\p{L}*|ihn)›)");
const WARNING_FR_DE = re("(?<!(?:son|sa|votre|ton|leur|mon|notre|ihre|seine|meine) )‹(?:attention|faites gaffe|prudence|faux|fausse|aufpassen|passt (?:gut )?auf)›");
const REPORT_CUE_FR_DE = re("‹(?:messages?|circule\\p{L}*|tourne\\p{L}*|prive|privee|comptes?|ne (?:le |la |les |lui )?(?:repondez|cliquez|contactez|ecrivez)|n['’](?:ecrivez|y repondez)|ne (?:le |la |les )croyez|ne croyez (?:pas|rien) (?:ca|cela|a ce|ce|ces)"
  + "|partout(?!\\s(?:en|dans|au|aux|a)›)|tous les groupes|post(?:e|ent|ee) (?:ca|ce|ces|cela)|copie[- ]colle\\p{L}*|encore lui|reinfall\\p{L}*|schreibt \\p{L}+ an|fake"
  + "|m['’](?:a |ont )?ecri\\p{L}*|kursier\\p{L}*|bekomm\\p{L}*|nachricht\\p{L}*|account|privat|nicht antworten|schon wieder)›");
const warnedLead = (text: string) => {
  const lead = text.slice(0, (text.search(/[\d\p{Sc}]/u) + 1 || text.length + 1) - 1);
  return WARNING_STRONG_FR_DE.test(lead) || WARNING_FR_DE.test(lead) && REPORT_CUE_FR_DE.test(lead);
};
// Gains, not prices: "My rent went from $1,000 to $2,000, contact the landlord @…" tells no profit.
const GAIN = any("‹(?:earn\\p{L}*|profit\\p{L}*|multipl\\p{L}*|приумнож\\p{L}*|торговл\\p{L}*|income|returns?›|withdr\\p{L}*|pay(?:s|out)›|paid out|my account|massive\\p{L}*|заработ\\p{L}*|доход\\p{L}*|прибыл\\p{L}*|вывел\\p{L}*|вывела|вывод\\p{L}*)",
  // Money paid out to a card, not "оплата/перевод на карту" in a classified ad.
  "‹(?:пришл\\p{L}*|пришел|зачисл\\p{L}*|упал\\p{L}*|капнул\\p{L}*)(?:\\s[\\p{L}\\p{N}\\p{Sc}.,]+){0,4}?\\sна (?:сч[её]т|карт\\p{L}*)");
// #468: read only in a French or German message ("retired", "placement" are English too).
const GAIN_FR_DE = any("‹(?:gagn\\p{L}*|benefice\\p{L}*|retir\\p{L}*|rendement\\p{L}*|revenus?›|retrait\\p{L}*|gewinn\\p{L}*|verdien\\p{L}*|verdient|rendite\\p{L}*|auszahlung\\p{L}*|ausgezahlt|abheb\\p{L}*|abgehoben|ertrag\\p{L}*|einkommen)");
const TRADING = any("‹(?:trad(?:e|er|ers|ing)›|invest\\p{L}*|влож\\p{L}*|crypto\\p{L}*|bitcoin|btc›|forex|signals?›|broker\\p{L}*|mentor\\p{L}*|account manager|portfolio|profit\\p{L}*|трейд\\p{L}*|инвест\\p{L}*|крипт\\p{L}*|биткоин\\p{L}*|форекс|сигнал\\p{L}*|брокер\\p{L}*|ментор\\p{L}*|прибыл\\p{L}*|доход\\p{L}*|заработ\\p{L}*)");
const TRADING_FR_DE = any("‹(?:courtier\\p{L}*|placement\\p{L}*|signaux›|krypto\\p{L}*|handel\\p{L}*|anleger\\p{L}*|trader\\p{L}*)");
// #1973: the ad's own trust line ("Be careful who you invest with, Mrs. Crystal has been trustworthy and supportive") is no report,
// unlike a bare "Be careful who you invest with". Only this rule reads past it, and only next to praise of the contact, told as still true.
// "I thought she is honest", "She is a professional liar" and "supportive until you ask for a withdrawal" are no praise.
const TRUST_LINE = re("‹be (?:(?:very|always|really|extra) )?careful (?:about |of |with )?whom? (?:you|u)(?:['’]re| are)? (?:invest|trad|trust|deal|work)(?:e|ing)?(?: with)?›", "giu");
const TRUST_PRAISE = re("(?:^|[.!?\\n,;:–—-]\\s?|‹(?:and|but)\\s)(?:(?:sir|mr|mrs|ms|miss|madam)\\.? (?:\\p{L}+ ){1,2}|s?he )(?:is|has (?:always )?been|(?:has )?prove[dn] to be)(?: (?:very|so|really|truly|always|both|extremely|incredibly|a|an|the most)){0,2}"
  + " (?:trustworthy|trusted|honest|reliable|genuine|legit|legitimate|supportive|professional|transparent)›(?!\\sand\\s\\p{L}+\\s(?:until|till|when|only)›)(?=\\s?(?:$|[.!,;\\n])|\\s(?:and|all|throughout|so far|to me|with me|since|trader|broker|manager|mentor|expert|account)›)");
const MY_BALANCE = re("‹my balance›");
function profitTestimonial(message: ModerationMessage, raw: string, text: string): boolean {
  // Cheap checks first: most messages carry no link.
  const linked = CONTACT_LINK.test(text) || (message.inlineButtons?.length ?? 0) > 0 || message.embeddedLinks.some((url) => LINKED_URL.test(url));
  if (!linked) return false;
  const words = text.replace(HANDLES, " ");
  const lang = language(words, "en");
  // #1973: "my balance" is also a card's or a debt's, so it speaks of gains only next to a titled guru.
  if (!GAIN.test(words) && !TRADING.test(words) && !(MY_BALANCE.test(words) && HONORIFIC.test(words)) && (lang === "en" || !GAIN_FR_DE.test(words) && !TRADING_FR_DE.test(words))) return false;
  const undenied = text.replace(DENIAL, " ");
  if (ADDRESS.test(text) || ADDRESSED.test(text) || VICTIM.test(undenied) || ABOUT_ADS.test(text) || /😂|🤣|😹/u.test(raw)
    || lang !== "en" && (VICTIM_FR_DE.test(undenied) || warnedLead(undenied) || ABOUT_ADS_FR_DE.test(text))) return false;
  const told = (lang === "en" ? claimSentences : claimSentencesFrDe)(text).filter((part) => !isQuestion(part));
  if (!told.some((part, i) => claimsProfit(part, told[i + 1], lang)
    || i > 0 && BACKREF.test(part) && claimsProfit(told[i - 1]! + part, told[i + 1], lang))) return false;
  // A link or handle pointed at ("Details: t.me/…", "here @…", a closing @handle, 👇, "Join my channel", "Click the link") is a call
  // only toward a private invite or a third party the message credits: "Wrote about it here t.me/my_notes" or tagging a friend shares
  // or addresses, and so does a public link labelled as the author's own.
  // "DM me" and "пиши в лс" call on their own, so they are also read with links and handles stripped.
  // Folded "contacte" is the participle "contacté" unless the raw text writes the imperative: "Contacté plusieurs fois sur t.me/+…".
  const reading = lang === "en" || !ACCENTED_CONTACTE.test(raw) || UNACCENTED_CONTACTE.test(raw) ? told : told.map((part) => part.replace(FOLDED_CONTACTE, "contactee"));
  const said = reading.join("");
  // The English "contact" or "join" before a link points (callsToDm), but a French or German verb built on it may tell
  // (callingContact).
  const calling = lang === "en" ? said
    : said.replace(CONTACT_WORD_FR_DE, (word: string, offset: number) => callingContact(word, said.slice(Math.max(0, offset - 60), offset),
      said.slice(offset + word.length, offset + word.length + 60)) ? word : " ");
  const pointed = callsToDm(calling) || CLOSING_LINK[lang === "en" ? "en" : "frDe"].test(text) || ARROW.test(raw) || POINTER_CALL.test(said) || lang !== "en" && POINTER_BEFORE_LINK[lang].test(calling);
  const own = OWN_LINK.test(text) || lang !== "en" && OWN_LINK_FR_DE.test(text);
  const funnel = PRIVATE_INVITE.test(text) || !own && thirdParty(words, raw, lang);
  const calls = reading.some((part) => {
    // German imperatives negate after the verb: "Kontaktiert sie nicht". English negation holds in every message ("Don't contact Mr.
    // Le Roux" reads French by its marks), and an English message reads no other. Each negation reads a few words next to the call.
    const lex = lang === "en" ? EN_RU : LEXICONS[language(part, lang)];
    const english = CYRILLIC.test(part) ? NEGATED_RU : NEGATED_EN;
    return [...part.matchAll(CONTACT_CALL_ALL), ...lang === "en" ? [] : part.matchAll(CONTACT_CALL_FR_DE_ALL)].some((match) => {
      const head = part.slice(Math.max(0, match.index! - 80), match.index), end = match.index! + match[0].length;
      return !english.test(head) && (lex === EN_RU || !lex.negated(head, part)) && !lex.negatedAfter?.test(part.slice(end, end + 80))
        && (lex === EN_RU || !NO_ANSWER_AFTER_FR_DE.test(part.slice(end, end + 60)))
        && !(lex === GERMAN && thirdPersonTold(part.slice(Math.max(0, match.index! - 160), match.index), match[0]));
    });
  }) || callsToDm(said.replace(HANDLES, " ")) || NAMED_CALL.test(said) || lang !== "en" && NAMED_CALL_FR_DE.test(calling) || pointed && funnel;
  return calls && !answersRequest(message, (source) => TRADING.test(source) || GAIN.test(source)
    || language(source, "en") !== "en" && (TRADING_FR_DE.test(source) || GAIN_FR_DE.test(source)));
}

// #716: the amount-free variant of the same funnel ("…sehr skeptisch… stetige Fortschritte… Was mich überzeugt hat, war meine erste
// Auszahlung… sie lief reibungslos. Sie können sie über den untenstehenden Link erreichen: t.me/InvestwithEmma"). profit_testimonial
// needs a stake and a result; this shape names no amount, so it needs four other parts instead:
// - the author's own withdrawal that went fine, told in a sentence that asks nothing (PAYOUT_CLAIM);
// - an investing or platform word, read with handles and links stripped;
// - a contact call toward a third person ("reach her", "Sie können sie … erreichen", "contactez-la", "свяжитесь с ней") or a pointer
//   ("link below", "untenstehenden Link", "lien ci-dessous", "ссылке ниже", 👇);
// - a destination that is a private invite, an investing-named handle or link ("t.me/InvestwithEmma", "@Clara_Trading_Invest"), or a
//   credited third party, and not the author's own labelled channel.
// The #465/#468 exclusions apply: victims, warnings, talk about such ads, laughter, an address to a member, an answer to a request.
const PAYOUT_NOUN = {
  en: "‹(?:(?:my|our|the) (?:(?:very )?(?:first|second|third|latest|last|recent|next|1st) )?|(?<!(?:his|her|your|their|its|ihre?|seine?|deine?|eure?|sa|son|ses|ta|ton|leur|votre|его|её|ее|их|твой|твоя|ваш\\p{L}*) )(?:very )?(?:first|1st) )(?:withdrawals?|payouts?|cash ?outs?|cashouts?)›",
  de: "‹(?:(?:meine|unsere|die) (?:(?:allererste|erste|zweite|dritte|letzte|neueste) )?|(?<!(?:his|her|your|their|its|ihre?|seine?|deine?|eure?|sa|son|ses|ta|ton|leur|votre|его|её|ее|их|твой|твоя|ваш\\p{L}*) )(?:allererste|erste) )(?:auszahlung\\p{L}*|abhebung\\p{L}*)",
  fr: "‹(?:(?:mon|notre|le) (?:(?:tout )?(?:premier|deuxieme|second|dernier) )?|(?<!(?:his|her|your|their|its|ihre?|seine?|deine?|eure?|sa|son|ses|ta|ton|leur|votre|его|её|ее|их|твой|твоя|ваш\\p{L}*) )(?:tout )?premier )retraits?›",
  ru: "‹(?<!(?:his|her|your|their|its|ihre?|seine?|deine?|eure?|sa|son|ses|ta|ton|leur|votre|его|её|ее|их|твой|твоя|ваш\\p{L}*) )(?:(?:мой|наш) )?(?:(?:самый )?(?:первый|второй|последний) )?(?:вывод\\p{L}*|выплат\\p{L}*)",
};
const PAYOUT_VERB = {
  en: "‹(?:i|we) (?:(?:have|had|just|finally|already|then|successfully) ){0,2}(?:withdrew|cashed out|received my (?:\\p{L}+ )?(?:payout|withdrawal|profits?|earnings))›",
  de: "‹(?:ich|wir) (?:\\p{L}+ ){0,8}?(?:ausgezahlt|abgehoben|auszahlen lassen)›",
  fr: "‹(?:j['’]ai|nous avons) (?:\\p{L}+ ){0,2}?retire›",
  ru: "‹(?:я|мы) (?:\\p{L}+ ){0,2}?(?:вывел[аи]?|вывела|получил[аи]? (?:свои |мои |первые )?(?:деньги|выплат\\p{L}*|прибыль))›",
};
const PAYOUT_FINE = {
  en: "‹(?:smooth\\p{L}*|seamless\\p{L}*|without (?:any |a )?(?:issues?|problems?|delays?|stress|hassle|hiccups?)|no (?:issues?|problems?|delays?|hassle)|hassle[- ]free|successful\\p{L}*|went through|came through|arrived|landed|instant\\p{L}*|on time|fine›|perfect\\p{L}*|quick\\p{L}*|fast›|easy›|easily›)",
  de: "‹(?:reibungslos|problemlos|ohne (?:jegliche |irgendwelche )?(?:probleme|verzogerung\\p{L}*|schwierigkeiten|stress)|erfolgreich|einwandfrei|schnell|sofort|punktlich|(?:hat |hatte )?geklappt|kam (?:\\p{L}+ ){0,2}?an›|angekommen|lief (?:\\p{L}+ )?(?:gut|glatt|perfekt))",
  fr: "‹(?:sans (?:aucun |le moindre )?(?:probleme|souci|accroc|difficulte|retard|stress)|s['’]est (?:tres |super |vraiment )?(?:bien |parfaitement )?(?:passe|deroule)|arrive|reussi|rapide\\p{L}*|fluide|parfait\\p{L}*|instantane\\p{L}*|en temps et en heure)",
  ru: "‹(?:без (?:каких-либо |каких либо |всяких )?(?:проблем|задерж\\p{L}*|вопросов|заминок)|успешно|быстро|моментально|мгновенно|вовремя|пришл\\p{L}*|пришел|прош[её]л|прошла|прошло|гладко)",
};
const PAYOUT_CLAIM = Object.fromEntries((Object.keys(PAYOUT_NOUN) as (keyof typeof PAYOUT_NOUN)[]).map((lang) =>
  [lang, { said: re(`${PAYOUT_NOUN[lang]}|${PAYOUT_VERB[lang]}`), fine: re(PAYOUT_FINE[lang], "giu"), noun: re(PAYOUT_NOUN[lang]), verb: re(PAYOUT_VERB[lang]) }])) as
  Record<keyof typeof PAYOUT_NOUN, { said: RegExp; fine: RegExp; noun: RegExp; verb: RegExp }>;
// A withdrawal that failed or waits is a complaint: "My first withdrawal is stuck", "Auszahlung blockiert", "вывод заблокировали".
const PAYOUT_FAILED = any("‹(?:stuck|blocked|froze|frozen|pending|refused|declined|rejected|denied|delayed|still waiting|never (?:came|arrived)|can['’]?t withdraw|cannot withdraw|unable)",
  "‹(?:blockiert|gesperrt|eingefroren|abgelehnt|verweigert|warte (?:\\p{L}+ )?(?:immer )?noch|bloque\\p{L}*|refuse\\p{L}*|en attente|toujours pas|impossible)",
  "‹(?:заблокир\\p{L}*|завис\\p{L}*|заморож\\p{L}*|замороз\\p{L}*|отказ\\p{L}*|не (?:приш\\p{L}*|могу|дают|выводят)|до сих пор)");
// A frozen, blocked or locked account anywhere after the claim tells a victim story ("My first withdrawal went smoothly, that's the
// hook. Then they froze my account…", "Потом счёт заморозили"): the first payout was the bait, and the link is the scammer's.
const ACCOUNT_FROZEN = any("‹(?:froze (?!the (?:moment|second|minute|instant|first)›)(?:my|our|the|his|her|their|all|everything|it|me|us|[\\p{L}\\p{N}]+['’]s?)›|frozen(?! (?:in|with|from|by) (?:disbelief|shock|fear|place|terror|awe|excitement|surprise))|(?<!(?:i|we) )blocked|suspended|locked (?:me out|us out|(?:him|her|them) out|my|our|the)|(?:account|funds|money|wallet|withdrawals?)s? (?:(?:was|were|got|is|are|has been|have been|had been) )?(?:\\p{L}+ )?locked)›",
  "‹(?:gesperrt|eingefroren|blockiert|sperrten|sperrte|froren)›",
  "‹(?:bloque\\p{L}*|gel(?:e|ee|es|ees|er|ent|a|aient)|suspendu\\p{L}*)›",
  "‹(?:замороз\\p{L}*|заморож\\p{L}*|заблокир\\p{L}*|блокир\\p{L}*)");
// Not frozen ("No frozen accounts", "nothing gets blocked", "No account has ever been frozen", "Nobody's account gets frozen",
// "Aucun compte bloqué", "Никаких блокировок", "без блокировок") is a boast.
const FROZEN_NEGATED = any(
  // "without", "ohne", "sans", "без" negate only the freeze word right after them ("без блокировок", "without any frozen funds"), not
  // a phrase of their own ("without any explanation they blocked my account", "мне без объяснений заблокировали").
  "‹(?:without|ohne|sans|без)\\s(?:[\\p{L}'’-]+\\s(?:and|or|und|oder|et|ou|и|или)\\s)?(?:(?:any|jegliche\\p{L}*|irgendwelche\\p{L}*|aucun\\p{L}*|le moindre|la moindre|каких-либо|каких либо|всяких|любых)\\s)?$",
  // Other negations reach up to four words, but not across a new subject, a conjunction or a "then" ("Not long after they froze my account").
  "‹(?:not|never|no|zero|nothing|nobody['’]?s?|no one['’]?s?|don['’]?t|doesn['’]?t|won['’]?t|didn['’]?t|isn['’]?t|wasn['’]?t|aren['’]?t|weren['’]?t|hasn['’]?t|haven['’]?t|nicht|nie|niemals|kein\\p{L}*|nichts|niemand\\p{L}*|pas|jamais|aucun\\p{L}*|personne|rien|не|ни|никто|ничей\\p{L}*|никаких|никак\\p{L}*)\\s(?:(?!(?:and|but|or|und|aber|oder|et|mais|ou|и|а|но|или)\\s(?!$))(?!(?:they|he|she|we|i|you|it|my|our|then|later|after|until|mein\\p{L}*|unser\\p{L}*|mon|ma|mes|notre|nos|мой|моя|мою|мои|моего|моём|наш\\p{L}*|sie|er|wir|ich|man|dann|danach|bis|ils|elles|il|elle|on|nous|je|puis|ensuite|apres|jusqu\\p{L}*|они|он|она|мы|я|мне|меня|нам|им|потом|через|затем|пока)›)[\\p{L}'’-]+\\s){0,4}?$");
// Someone else's blocked account is the ads' own story ("Her old account was blocked, so this is her new one", "Её старый аккаунт
// заблокировали, вот новый"): a possessive right on the account, with no first-person word in the sentence, tells it. A victim
// story naming the scammer ("Then her manager blocked the account") still counts.
const FROZEN_FIRST = re("‹(?:my|mine|me|our|ours|us|we|i|mein\\p{L}*|mich|mir|unser\\p{L}*|ich|wir|mon|ma|mes|mien\\p{L}*|notre|nos|me|m['’]|je|nous|мой|моя|мои|моего|мою|мне|меня|наш\\p{L}*|нас|нам|я|мы)›");
const FROZEN_OTHER = re("‹(?:her|his|their|ihr\\p{L}*|sein\\p{L}*|son|sa|ses|leur\\p{L}*|её|ее|его|их) (?:\\p{L}+ )?(?:accounts?|channels?|profiles?|pages?|konto|konten|kanal|profil|compte|chaine|canal|profil|аккаунт\\p{L}*|канал\\p{L}*|профил\\p{L}*|сч[её]т\\p{L}*|страниц\\p{L}*)›");
const ACCOUNT_FROZEN_ALL = new RegExp(ACCOUNT_FROZEN.source, "giu");
// A freeze verb that acts: "froze my", "locked the", "…и заблокировали" (a finite Russian verb after "и" starts a clause).
const FROZEN_ACTS = re("^(?:froze|locked|заблокирова(?:л|ли|ла)|заморози(?:л|ли|ла))›");
const LIST_CONJUNCTION = re("‹(?:and|or|und|oder|et|ou|и|или)\\s$");
// A verb negation inside the list ends it: "ни копейки не вернули и заблокировали" is a victim's new clause.
const LIST_NEGATION = re("‹(?:no|never|zero|without|nie|niemals|kein\\p{L}*|ohne|jamais|aucun\\p{L}*|sans|никаких|никогда|ни|без)\\s(?:(?!(?:не|not|nicht|pas|ne)›|n['’]|\\p{L}+n['’]t›)[\\p{L}'’-]+\\s){0,4}?(?:and|or|und|oder|et|ou|и|или)\\s$");
const FROZEN_OBJECT = re("^\\s(?:my|our|the|his|her|their|me|us|it|everything|all|access|tout|tous|toutes|mes|alles|zugang|все|всё|мне|нам|доступ\\p{L}*|средств\\p{L}*|деньги|mein\\p{L}*|unser\\p{L}*|das|den|die|mich|uns|mon|ma|mes|notre|nos|le|la|les|l['’]|мой|мою|мои|моего|наш\\p{L}*|меня|нас|аккаунт\\p{L}*|сч[её]т\\p{L}*|кошел\\p{L}*|вывод\\p{L}*)›");
const FROZEN_INSIDE = re("‹(?:not|never|isn['’]?t|aren['’]?t|wasn['’]?t|weren['’]?t|hasn['’]?t|haven['’]?t)›");
// Idioms with a negation of their own break the reach ("for no reason my account was blocked", "ни с того ни с сего заблокировали",
// "Keine Ahnung warum mein Konto gesperrt wurde", "не объяснив причин заблокировали").
const FROZEN_IDIOM = new RegExp(any("‹(?:for|with) no (?:\\p{L}+ )?(?:reason|explanation|warning|notice)›|‹no longer›|‹(?:nicht|nie) mehr›|‹больше не›|‹no (?:idea|clue) (?:why|how)›|‹without (?:any |a )?(?:reason|explanation|warning|notice)›",
  "‹(?:keine ahnung|ohne (?:jeden |jeglichen )?(?:grund|erklarung|vorwarnung)|aus keinem grund|sans (?:aucune |la moindre )?(?:raison|explication|prevenir|avertissement)|pour aucune raison)›",
  "‹(?:ни с того,? ни с сего|без (?:всяких |каких-либо )?(?:объяснени\\p{L}*|причин\\p{L}*|предупреждени\\p{L}*)|не объясн\\p{L}*(?: (?:никаких |нам |мне )?причин\\p{L}*)?|не предупреди\\p{L}*)›").source, "giu");
const tellsFrozen = (sentence: string) => {
  if (!FROZEN_FIRST.test(sentence) && FROZEN_OTHER.test(sentence)) return false;
  const read = sentence.replace(FROZEN_IDIOM, ", ");
  // A negation inside the match negates it too: "Funds are never locked", "Withdrawals are not locked".
  return [...read.matchAll(ACCOUNT_FROZEN_ALL)].some((match) => {
    if (FROZEN_INSIDE.test(match[0])) return false;
    const before = read.slice(Math.max(0, match.index! - 50), match.index);
    if (!FROZEN_NEGATED.test(before)) return true;
    if (!LIST_CONJUNCTION.test(before)) return false;
    // A conjunction right before the freeze word lists it under a "no", "never" or "никаких" ("No frozen or blocked accounts",
    // "nie gesperrt oder eingefroren", "Никаких комиссий и блокировок"). After a negated verb it starts a new clause ("Support didn't
    // answer and locked my account", "Поддержка не отвечает и заморозила все средства"), and so does a freeze acting on an object.
    const acts = FROZEN_ACTS.test(match[0]) || FROZEN_OBJECT.test(read.slice(match.index! + match[0].length));
    return !LIST_NEGATION.test(before) || acts;
  });
};
// A later payout that failed, waits or is held for a fee tells a victim story too ("My first withdrawal went smoothly. The second one
// never arrived", "has been pending for 3 weeks", "Then they asked for a 20% fee to release the rest", "Die zweite Auszahlung kam nie
// an", "Le deuxième n'est jamais arrivé", "Второй вывод так и не пришёл", "потребовали налог за вывод"): the first payout was the
// bait. A fee counts only when demanded for the payout, not the ads' "low fees on withdrawals" or "10% commission from profits".
const PAYOUT_RELEASE = "(?:withdraw\\p{L}*|release|unlock|unfreeze|get (?:my|the|our) (?:money|funds|profits?)|auszahl\\p{L}*|ausgezahlt|abheben|abzuheben|abgehoben|auszuzahlen|freigabe|freigeben|freizugeben|freischalt\\p{L}*|retir\\p{L}*|retrait\\p{L}*|debloqu\\p{L}*|liberer|recuperer|вывод\\p{L}*|вывести|выплат\\p{L}*|разблокир\\p{L}*)›";
const PAYOUT_FEE = "(?:fees?|tax(?:es)?|commissions?|charges?|insurance|versicherung\\p{L}*|assurance|gebuhr\\p{L}*|steuer\\p{L}*|provision\\p{L}*|frais|taxes?|commissions?|impots?|комисси\\p{L}*|налог\\p{L}*|сбор\\p{L}*|страховк\\p{L}*)";
// A negation that governs the fee, right after the demand verb, denies it ("Ich musste nie eine Gebühr zahlen", "keine Gebühren");
// one before an unrelated verb ("попросили не затягивать и оплатить комиссию") or a comparative ("не менее 20% комиссии", "nicht
// weniger als", "not less than", "pas moins de") does not.
const PAYOUT_FEE_DENIED = `(?:\\s[\\p{L}'’-]+)?\\s(?:not|never|nicht|nie|niemals|kein\\p{L}*|pas|jamais|aucun\\p{L}*|не|ни|никак\\p{L}*)›(?!\\s(?:less|more|weniger|mehr|moins|plus|менее|меньше|более|больше)›)(?:\\s(?:any|a|an|eine[nmr]?|einzige\\p{L}*|de|des|d['’]|le|la|les|une?|der|die|das|den|dem)›)?(?:\\s[\\p{L}'’-]+)?\\s‹${PAYOUT_FEE}›`;
const PAYOUT_FAILED_LATER = new RegExp(any(
  "‹(?:never (?:\\p{L}+ )?(?:arrived|came|showed up|went through|got paid|paid out)(?! (?:late|delayed|with a delay))|never (?:saw|got|received) (?:\\p{L}+ ){0,2}?(?:money|funds|savings|deposit|withdrawal|payout)|pending|stuck|on hold|still waiting|declined|rejected|(?:still )?(?:haven|hasn)['’]?t (?:\\p{L}+ ){0,2}?(?:received|arrived|come|got))›",
  "‹(?:kam (?:\\p{L}+ ){0,3}?nie an|nie (?:angekommen|eingegangen|ausgezahlt)|(?:hangt|hing|steckt|steckte) (?:\\p{L}+ ){0,3}?fest|(?:bis heute|immer noch) nicht (?:angekommen|eingegangen|da)|ausstehend|(?<!‹(?:kein\\p{L}*|nie|niemals|nicht) (?:\\p{L}+ ){0,3})abgelehnt|warte\\p{L}* (?:\\p{L}+ ){0,3}?(?:immer )?noch|nie wieder gesehen)›",
  "‹(?:jamais (?:\\p{L}+ ){0,2}?(?:arrive\\p{L}*|recu\\p{L}*|revu\\p{L}*)|en attente|(?<!n['’])(?:a ete|ont ete|est|sont|etait) refuse\\p{L}*|toujours (?:bloque\\p{L}*|rien))›",
  "‹(?:так и не (?:приш\\p{L}*|поступ\\p{L}*)|не (?:приш\\p{L}*|поступ\\p{L}*)|завис\\p{L}*|отклон\\p{L}*|в ожидании|до сих пор (?:нет|жду)|больше не (?:видел\\p{L}*|получил\\p{L}*))›",
  `‹(?:asked|demanded|wanted|required|requested|insisted|charged|(?:told|forced) (?:me|us) to pay|had to pay|sollte\\p{L}*|musste\\p{L}*|(?:du|devais|devait|devions) payer|verlang\\p{L}*|forder\\p{L}*|wollten|wollte|demand\\p{L}*|exig\\p{L}*|reclam\\p{L}*|потребова\\p{L}*|требу\\p{L}*|попроси\\p{L}*|просил\\p{L}*|просят|заплатить|оплатить|внести)›(?!${PAYOUT_FEE_DENIED})[^.!?\\n]{0,40}?‹${PAYOUT_FEE}›[^.!?\\n]{0,40}?‹${PAYOUT_RELEASE}`).source, "giu");
// A negation right before the failure is a boast: "No withdrawal ever got stuck", "Ни один вывод не завис", "They never asked for a fee",
// and so is one right after a demand verb ("Ich musste nie eine Gebühr zahlen, um abzuheben").
// "je" ("ever") and "n'" are read inside the German and French refusals: "Keine Auszahlung wurde je abgelehnt", "Aucun retrait n'a été refusé".
// It is read only in a sentence about money or a payout: "I was stuck in a dead-end job" tells nothing.
const PAYOUT_CONTEXT = re("withdr|pay ?out|cash ?out|money|funds|deposit|savings|second|rest›|auszahl|ausgezahlt|auszuzahl|abheb|abzuheb|abgehoben|geld|guthaben|zweite|rest›|retir|retrait|argent|fonds|deuxieme|reste›|вывод|вывел|выплат|деньг|средств|втор|остат");
const tellsPayoutFailed = (sentence: string) => PAYOUT_CONTEXT.test(sentence) && [...sentence.matchAll(PAYOUT_FAILED_LATER)].some((match) =>
  !FROZEN_NEGATED.test(sentence.slice(Math.max(0, match.index! - 50), match.index)));
// A negation right before the success word: "did not go smoothly", "kam nie an", "ne s'est pas bien passé", "не прошёл".
// "kein" negates a noun ("problemlos und keine Gebühren bezahlt, alles abgehoben"), not the withdrawal.
const VERB_NEGATED = re("‹(?:not|never|nicht|nie|niemals|nichts|pas|jamais|не|ни)›");
const PAYOUT_SPEED = re("^(?:quick\\p{L}*|fast|instant\\p{L}*|on time|schnell|sofort|punktlich|rapide\\p{L}*|instantane\\p{L}*|en temps et en heure|быстро|моментально|мгновенно|вовремя)$");
const PAYOUT_NEGATED = re("‹(?:not|never|didn['’]?t|isn['’]?t|wasn['’]?t|hasn['’]?t|nicht|nie|niemals|kein\\p{L}*|pas|jamais|не|ни)\\s(?:[\\p{L}'’]+\\s){0,2}?$");
// Hearsay is not the author's payout: "They say the first withdrawal goes smoothly", "Говорят, вывод без проблем".
const PAYOUT_HEARSAY = any("‹(?:they|people|someone|everyone|he|she|it) (?:say|says|said|claims?|claimed|promis\\p{L}*|told)›|‹(?:i )?(?:heard|read)›|‹(?:supposedly|allegedly|apparently)›",
  "‹(?:man sagt|sie sagen|angeblich|heißt es|heisst es|on dit|ils disent|parait-il|soi-disant|apparemment)›",
  "‹(?:говорят|говорил[иа]?|пишут|обещают|обещал\\p{L}*|якобы|слышал\\p{L}*|утверждают)›");
// Someone else's payout, read right before the noun: "his (very) first withdrawal", "my friend's first payout", "его первый вывод".
const OTHERS_PAYOUT = re("‹(?:his|her|your|their|its|ihre?|seine?|deine?|eure?|sa|son|ses|ta|ton|leur|votre|его|её|ее|их|твой|твоя|ваш\\p{L}*|(?!(?:it|let|that|here|there|what|who|he|she)['’]s)\\p{L}+['’]s)\\s(?:(?:very|самый|tout|aller)\\s?)?(?:(?:first|1st|second|last|latest|erste|allererste|zweite|letzte|premier|dernier|первый|второй|последний)\\s)?(?:withdrawal|payout|cash ?out|auszahlung|abhebung|retrait|вывод|выплат)");
// The author's own payout in the same sentence keeps the claim: "my first withdrawal went smoothly, and your first withdrawal will too".
const OWN_PAYOUT = re("‹(?:my|meine?|mon|ma|mes|мой|моя|мои)\\s(?:(?:very|самый|tout|aller)\\s?)?(?:(?:first|1st|second|last|latest|erste|allererste|zweite|letzte|premier|dernier|первый|второй|последний)\\s)?(?:withdrawal|payout|cash ?out|auszahlung|abhebung|retrait|вывод|выплат)");
// A first payout with no possessive: "First withdrawal went smoothly", "первый вывод прошёл без проблем".
const ORDINAL_PAYOUT = re("‹(?<!(?:his|her|your|their|its|ihre?|seine?|deine?|eure?|sa|son|ses|ta|ton|leur|votre|его|её|ее|их|твой|твоя|ваш\\p{L}*) )(?:first|1st|allererste|erste|premier|первый|самый первый|первая) (?:withdrawal|payout|cash ?out|auszahlung|abhebung|retrait|вывод|выплат)");
function claimsPayout(sentence: string, next: string, frozenLater: boolean, lang: keyof typeof PAYOUT_NOUN, words: string, herCall: boolean): boolean {
  const claim = PAYOUT_CLAIM[lang];
  if (!claim.said.test(sentence) || frozenLater || PAYOUT_FAILED.test(sentence) || PAYOUT_HEARSAY.test(sentence) || OTHERS_PAYOUT.test(sentence) && !OWN_PAYOUT.test(sentence)) return false;
  // Russian drops the possessive ("первый вывод прошёл без проблем"), so the author's own word may stand anywhere in the message.
  // So may "the", "die" or "le" ("Ich investiere seit zwei Monaten… Die Auszahlung hat problemlos geklappt").
  // Read with handles and links stripped: "t.me/…" is no "me". Terse copies drop every first-person word ("Сначала не верила…, но
  // первый вывод прошёл без проблем. Свяжитесь с ней 👇", "First withdrawal went smoothly… Reach out to her"): a first payout then
  // counts when the message calls toward her or him.
  if (!{ en: FIRST_EN, de: FIRST_DE, fr: FIRST_FR, ru: FIRST_RU }[lang].test(words) && !(herCall && ORDINAL_PAYOUT.test(sentence))) return false;
  // A withdrawal alone is no success: "I withdrew my money before the collapse". A verb ("I withdrew…", "Ich habe … abgehoben") or a
  // noun ("my first withdrawal") needs it to have gone fine, in its sentence or the next ("…war meine erste Auszahlung. Ich war
  // nervös 😅 aber sie lief reibungslos."). A negated verb with no noun tells no payout ("I never withdrew", "Ich habe nie abgehoben").
  // A verb alone tells only that money left: speed or timing ("Я быстро вывел деньги…, пока не поздно", "sofort abgehoben, bevor sie
  // pleite ging", "I withdrew … fast") is no success then; a noun's speed is ("my first withdrawal was fast").
  const verb = sentence.match(claim.verb);
  // A generic noun beside the verb ("before the withdrawals were halted", "пока можно было выводить") is no payout of the author's.
  const verbOnly = verb !== null && !claim.noun.test(sentence);
  if (verbOnly && (PAYOUT_NEGATED.test(sentence.slice(0, verb.index)) || VERB_NEGATED.test(verb[0]))) return false;
  const speedTells = verb === null || OWN_PAYOUT.test(sentence) || ORDINAL_PAYOUT.test(sentence);
  const told = PAYOUT_FAILED.test(next) ? sentence : `${sentence} ${next}`;
  return [...told.matchAll(claim.fine)].some((match) => !(!speedTells && PAYOUT_SPEED.test(match[0]))
    && !PAYOUT_NEGATED.test(told.slice(Math.max(0, match.index! - 40), match.index)));
}
const PAYOUT_WORD = re("withdr|pay ?out|cash ?out|auszahl|ausgezahlt|abheb|abgehoben|retir|retrait|вывод|вывел|выплат|получил");
// An investing platform or a profit word, besides TRADING: "diese Plattform", "mes gains sont réguliers", "Rendite".
const PLATFORM = re("‹(?:platforms?|plattform\\p{L}*|plateformes?|платформ\\p{L}*|exchange|broker\\p{L}*|courtier\\p{L}*|profit\\p{L}*|gains?|gewinn\\p{L}*|rendite\\p{L}*|rendement\\p{L}*|benefices?|plus-values?|прибыл\\p{L}*|доходност\\p{L}*)›");
// A handle or link named for investing: "@Clara_Trading_Invest", "t.me/InvestwithEmma", "wa.me/…" never names one.
const DESTINATION_NAME = /(?:(?<![\p{L}\p{N}._])@|(?:t\.me|telegram\.(?:me|dog))\/)([a-z0-9_]{4,64})/giu;
const INVESTING_NAME = /invest|trad(?:e|ing|er)|profit|crypto|krypto|forex|capital|kapital|wealth|financ|finanz|money|bitcoin|btc|broker|signal|(?<!l)earn|income|asset|dividend|stock|mining|miner/u;
// A support, help or admin contact is a service, not a funnel: "t.me/TradeRepublicSupport", "@crypto_admin_max", "t.me/broker_help".
const SERVICE_NAME = /support|(?:^|_)help|help(?:desk)?$|hilfe|admin|(?:^|_)service|service$|desk$|moderat|podderzh|kundendienst/u;
const investingNamed = (text: string) => [...text.matchAll(DESTINATION_NAME)].some(([, name]) =>
  INVESTING_NAME.test(name!) && !SERVICE_NAME.test(name!) && !/bot$/u.test(name!));
// A call toward a support desk or a chat admin points at a service ("contact the platform support", "message him, he's our group
// admin", "пишите ему, он админ чата"). Question and help phrases alone ("Bei Fragen…", "По всем вопросам…") are the ads' own
// stock calls, and praise ("her support is amazing", "thanks to the admins") names no service. Read only toward a public handle.
const SERVICE_CALL = re("‹(?:(?:the|our|customer|tech\\p{L}*|platform|exchange|broker) support|support (?:team|chat|service|desk|line|agents?)|help ?desk|customer (?:service|care)|(?:group|chat) (?:admin|moderator)s?|(?:he|she|who)(?: is|['’]s) (?:(?:our|the|an?|one of (?:the|our)) )?(?:group |chat )?(?:admins?|mods?|moderators?)›|(?:platform|exchange|broker|bank|company|app)['’]s support|support (?:manager|specialist|staff|employee|reps?|representatives?|officer|operator)s?|works? (?:in|at|for) (?:the )?(?:\\p{L}+['’]s |\\p{L}+ )?support|(?:er|sie) ist (?:hier |unser\\p{L}* |der |die |ein\\p{L}* )?(?:gruppen-?|chat-?)?(?:admin|moderator)\\p{L}*|(?:arbeit\\p{L}*|ist|sitzt|mitarbeiter\\p{L}*) (?:im|beim) support|(?<!(?:begeistert|berrascht|beeindruckt|zufrieden|profitier\\p{L}*(?: sie)?) )vom support|(?:il|elle) est (?:l['’]|un |une |notre )?(?:admin|moderat)\\p{L}*|admin\\p{L}* du (?:groupe|chat)|(?:travaill\\p{L}*|bosse\\p{L}*|est|fait partie) (?:au|du) support|kundenservice|kundendienst|support-team|service client|из поддержк\\p{L}*|(?:работа\\p{L}*|сид\\p{L}*) в поддержк\\p{L}*|в поддержк\\p{L}* (?:работа(?:ет|ют|ю|ешь|л\\p{L}*)|сид(?:ит|ят|ел\\p{L}*))|служб\\p{L}* поддержк\\p{L}*|техподдержк\\p{L}*|админ\\p{L}* (?:чата|группы|канала)|(?:он|она) (?:тут |здесь |наш |наша )?(?:админ|модератор)\\p{L}*)›");
// The author's own channel labelled with a qualifier: "My investing channel 👇 t.me/tom_invest", "Mein Trading-Kanal 👇 t.me/…",
// "I post my trading journal here 👇", "Ma chaîne trading 👇". OWN_LINK reads only a label right after "my". Only ownership and topic
// words qualify it ("my mentor's channel", "my favourite channel" are someone else's), and only filler words stand before the link.
const OWN_LABELLED = re(`‹(?:my|mein\\p{L}*|ma|mon|mes|мой|моя|мои|мою|моём|моем|свой|своя|свои|свою|своём|своем|своего|своих)\\s(?:(?:own|personal|private|free|small|daily|new|telegram|notes|signals?|long-term|longterm|investing|investment|invest|trading|crypto|krypto|forex|stock|stocks|finance|finanz|eigene[nmr]?|personliche[nmr]?|kleine[nmr]?|neue[nmr]?|propre|perso|petit\\p{L}*|nouve\\p{L}*|личн\\p{L}*|инвест\\p{L}*|трейдинг\\p{L}*|крипто\\p{L}*|торгов\\p{L}*|нов\\p{L}*)[\\s-]){0,2}(?:channel|blog|notes|journal|diary|newsletter|kanal|notizen|tagebuch|chaine|canal|канал\\p{L}*|блог\\p{L}*|заметк\\p{L}*|дневник\\p{L}*)›(?:\\s(?:trading|crypto|krypto|invest\\p{L}*|perso|personnel\\p{L}*|finance\\p{L}*|bourse|forex)›)?(?:\\s(?:about|on|for|with|of|про|о|об|по|zum(?: thema)?|über|uber|sur(?: (?:le|la|les|l['’]))?|de)\\s(?:daily |free |my )?(?:trading|trades|crypto|krypto|invest\\p{L}*|stocks?|forex|finance\\p{L}*|finanz\\p{L}*|signals?|bourse|инвестиц\\p{L}*|трейдинг\\p{L}*|крипт\\p{L}*|бирж\\p{L}*|акци\\p{L}*|сигнал\\p{L}*)›)?(?:[^\\p{L}\\p{N}@\\n]{1,6}(?:is|are|here|below|link|links|free|on|in|telegram|тут|здесь|ниже|вот|ссылка|бесплатно|в|телеграм\\p{L}*|est|sont|ici|ci-dessous|voici|gratuit\\p{L}*|sur|dans|en|ist|sind|hier|unten|auf|im|kostenlos|gratis)›){0,3}[^\\p{L}\\p{N}@]{0,12}(?:https?://)?(?:(?:t\\.me|telegram\\.(?:me|dog))/|@[a-z])`);
// A contact call toward a third person, read in a sentence that asks nothing. German puts the object first ("Sie können sie über den
// untenstehenden Link erreichen"), so both orders are read; a negation inside the call ("ich kann sie nicht mehr erreichen") tells.
// "Ihr" and "Sie" are also the subject "you": a first-person object between them and the verb ("Ihr könnt mich hier erreichen")
// calls toward the author.
const THIRD_CALL = any(
  "‹(?:contact|reach(?: out to)?|message|text|dm|write to|talk to|speak (?:to|with)|chat with|connect with|get in touch with) (?:her|him|the manager)›",
  "‹(?:kontaktier\\p{L}*|schreib\\p{L}*|erreich\\p{L}*|wend\\p{L}* (?:sie )?(?:sich|dich|euch) an) (?:sie|ihn|ihr|ihm)›(?! (?:gern\\p{L}* |einfach |ruhig |direkt )*(?:mich|mir)›)",
  "‹(?:sie|ihn|ihr|ihm)› (?:(?!(?:mich|mir|uns)›)[\\p{L}'’-]+ ){0,5}?(?:erreichen|kontaktieren|anschreiben|schreiben)›(?! (?:mich|mir)›)",
  "‹(?:la|le|lui) (?:contacter|joindre|ecrire)›|‹(?:contactez|joignez|ecrivez)-(?:la|le|lui)›",
  "‹(?:связаться|свяжитесь|свяжись|пишите|напишите|пиши|напиши|обращайтесь|обратитесь) (?:с |со |к )?(?:ней|ним|ей|ему)›",
  "‹(?:с ней|с ним|ей|ему) (?:можно |нужно )?(?:связаться|написать)›");
const THIRD_CALL_ALL = new RegExp(THIRD_CALL.source, "giu");
// A call toward the author marks the destination as their own ("You can reach me via the link below", "Ask me", "my profile 👇",
// "I post my portfolio updates at…", "Ihr könnt mich hier erreichen", "Можете написать мне", "Vous pouvez me contacter").
const DEST = "(?:(?:t\\.me|telegram\\.(?:me|dog))/|@[a-z]|https?://)";
// A profile label stands right before the link or a pointer: "my profile 👇 t.me/…", "Mein Profil: @…", "мой профиль ниже".
const LABEL_TO_LINK = `[^\\p{L}\\p{N}]{0,8}?(?:${DEST}|(?:is |ist |est |link |lien )?(?:below|here|unten|hier|ici|ci-dessous|ниже|тут|здесь)›)`;
const SELF_CALL = any(
  "‹(?:contact|reach(?: out to)?|message|text|dm|write(?: to)?|ask(?! me how)|ping|talk to|speak (?:to|with)|chat with|connect with|get in touch with|follow|add) me›",
  `‹my (?:profile|dms?|pms?|inbox|handle|contacts?(?: details)?)›${LABEL_TO_LINK}`,
  `‹(?:i|ich|je|я) (?:(?:also|regularly|usually|often|now|auch|regelmassig|aussi|regulierement|тоже|регулярно) )?(?:post|publish|poste|veroffentliche|publie|публикую|выкладываю|пишу)›[^.!?\\n]{0,80}?${DEST}`,
  "‹(?:kontaktier\\p{L}*|schreib\\p{L}*|erreich\\p{L}*|meld\\p{L}*|frag\\p{L}*|folg\\p{L}*) (?:(?:sie|gern\\p{L}*|einfach|ruhig|direkt) )*(?:mich|mir)›",
  "‹wend\\p{L}* (?:sie |euch |dich )?(?:sich |euch |dich )?an mich›",
  "‹(?:mich|mir)› (?:(?!(?:sie|ihn|ihm|ihr)›)[\\p{L}'’-]+ ){0,5}?(?:erreichen|kontaktieren|anschreiben|schreiben|fragen|folgen|finden)›",
  `‹mein\\p{L}* (?:profil|account)›${LABEL_TO_LINK}`,
  "‹(?:me (?:contacter|joindre|ecrire|parler|suivre|demander)|m['’](?:ecrire|ajouter|envoyer)|(?:contactez|ecrivez|joignez|demandez|suivez|ajoutez|contacte|ecris|demande)-moi)›",
  `‹mon profil›${LABEL_TO_LINK}`,
  "‹(?:свяжитесь|связаться|свяжись|пишите|напишите|написать|писать|пиши|напиши|обращайтесь|обратитесь|обращаться|спрашивайте|спросите|задавайте вопросы) (?:со |с |ко |к )?(?:мной|мне)›",
  "‹(?:мне|со мной|ко мне) (?:можно |нужно |лучше )?(?:написать|писать|связаться|обратиться|обращаться)›",
  `‹мой профиль›${LABEL_TO_LINK}`);
// A phrase handing over someone's link, running straight into it: "Hier ist der Link: t.me/…", "Here's her link 👇 @…", "Вот ссылка:".
// A link handed over to her or him counts too ("Here's the link to her channel", "Вот ссылка на неё"); "Hier ist der Link zur
// Gruppe: t.me/…" names what it links to and hands over nothing. "Schreiben Sie uns" calls toward a team, not the author.
const LINK_HANDOVER = re(`‹(?:hier (?:ist )?(?:der |ihr |sein )?link|here(?: is|['’]s) (?:the |her |his )?link|voici (?:le |son )?lien|вот (?:её |ее |его )?ссылка)›(?:[^\\p{L}\\p{N}]{0,8}?${DEST}| (?:to (?:her|his)|zu (?:ihr|ihm|ihrem|ihrer|seinem|seiner)|(?:vers|de) (?:elle|lui|sa|son)|на (?:неё|нее|него|её|ее|его))›)`);
const HER_HIM = re("‹(?:her|him|sie|ihn|ihr|ihm|la|le|lui|ней|ним|ей|ему)›");
const CALL_NEGATED = re("‹(?:not|never|don['’]?t|didn['’]?t|can['’]?t|cannot|nicht|nie|niemals|kein\\p{L}*|ne|n['’]|pas|jamais|plus|не|нельзя|никогда)›");
function payoutTestimonial(message: ModerationMessage, raw: string, text: string): boolean {
  // Cheap checks first: most messages carry no link, and fewer still a withdrawal word.
  const linked = CONTACT_LINK.test(text) || (message.inlineButtons?.length ?? 0) > 0 || message.embeddedLinks.some((url) => LINKED_URL.test(url));
  if (!linked || !PAYOUT_WORD.test(text)) return false;
  const words = text.replace(HANDLES, " ");
  const lang = language(words, "en");
  // A hidden text link or a URL button is a destination too.
  const destinations = [text, ...message.embeddedLinks, ...(message.inlineButtons ?? []).map((button) => button.url)].join(" ").toLowerCase();
  // An investing-named destination stands in for the platform word: "My first withdrawal went smoothly. Reach her: t.me/InvestwithEmma".
  if (!TRADING.test(words) && !PLATFORM.test(words) && (lang === "en" || !TRADING_FR_DE.test(words)) && !investingNamed(destinations)) return false;
  const undenied = text.replace(DENIAL, " ");
  if (ADDRESS.test(text) || ADDRESSED.test(text) || VICTIM.test(undenied) || ABOUT_ADS.test(text) || /😂|🤣|😹/u.test(raw)
    || lang !== "en" && (VICTIM_FR_DE.test(undenied) || warnedLead(undenied) || ABOUT_ADS_FR_DE.test(text))) return false;
  const told = (lang === "en" ? claimSentences : claimSentencesFrDe)(text).filter((part) => !isQuestion(part));
  // A call in a sentence about help, questions or support points at a service.
  // A support desk never funnels through a private invite, a hidden link or a button.
  const funnel = PRIVATE_INVITE.test(destinations) || message.embeddedLinks.length > 0 || (message.inlineButtons?.length ?? 0) > 0;
  const asked = funnel ? told : told.filter((part) => !SERVICE_CALL.test(part));
  const thirdCalls = asked.flatMap((part) => [...part.matchAll(THIRD_CALL_ALL)].filter((match) =>
    !CALL_NEGATED.test(part.slice(Math.max(0, match.index! - 30), match.index) + match[0])).map((match) => match[0]));
  const calls = thirdCalls.length > 0 || POINTER_CALL.test(asked.join("")) || LINK_HANDOVER.test(asked.join("")) || ARROW.test(raw);
  if (!calls) return false;
  const herCall = thirdCalls.some((call) => HER_HIM.test(call));
  const payoutLang = (part: string): keyof typeof PAYOUT_NOUN => CYRILLIC.test(part) ? "ru" : language(part, lang);
  // One pass from the end: whether a frozen account, or a payout that failed, waits or is held for a fee, is told in this sentence or
  // any later one.
  const frozenFrom: boolean[] = [];
  for (let i = told.length - 1; i >= 0; i--) frozenFrom[i] = (frozenFrom[i + 1] ?? false) || tellsFrozen(told[i]!) || tellsPayoutFailed(told[i]!);
  if (!told.some((part, i) => claimsPayout(part, told[i + 1] ?? "", frozenFrom[i]!, payoutLang(part), words, herCall))) return false;
  // A call toward the author, with no call toward or credit to a third person ("thanks to Mrs Emma… follow me"), points at their
  // own handle. "uns" is a team's, not the author's.
  const own = OWN_LINK.test(text) || OWN_LABELLED.test(text) || lang !== "en" && OWN_LINK_FR_DE.test(text)
    || thirdCalls.length === 0 && SELF_CALL.test(text) && !thirdParty(words, raw, lang);
  if (!PRIVATE_INVITE.test(destinations) && (own || !investingNamed(destinations) && !thirdParty(words, raw, lang))) return false;
  return !answersRequest(message, (source) => TRADING.test(source) || GAIN.test(source) || PLATFORM.test(source)
    || language(source, "en") !== "en" && (TRADING_FR_DE.test(source) || GAIN_FR_DE.test(source)));
}

// What the message tells, without its questions. A funnel inside a question asks about it: "My friend wants to join
// OnlyFans, is it worth it?". Punctuation inside a link or domain ("t.me/x_bot?start=1", "onlyfans.com?") ends no sentence.
function toldPart(text: string): string {
  const parts = text.split(/(?<=[.!?])(?![.!?\n\p{L}\p{N}_/])|(?<=\n)(?![.!?\n])/u);
  // An unpunctuated line running into a question is part of it ("My gf wants to join OnlyFans\nis it worth it?"), unless it
  // carries the link or bot itself.
  const asked = (part: string, i: number) => isQuestion(part)
    || /[^.!?]\n$/u.test(part) && !LINKED.test(part) && isQuestion(parts[i + 1] ?? "");
  return parts.filter((part, i) => !asked(part, i)).join("").replace(MODERATION_BOT, " ");
}

// #611: the funnel-less warm-up post of the #153/#430 self-development campaign ("Недавно пересмотрел интересный фильм и вновь
// убедился, что уровень твоих достижений прежде всего зависит от масштаба твоего мышления… А если именно твой образ мышления
// определяет границы того, чего ты можешь достичь?"). It has no link, handle or DM call: a reply or a profile click is the funnel.
// Three parts, all needed: the opening sentence has the author watching, reading or listening to a film, book, talk or podcast;
// a told sentence claims, in the generic second person, that "your" mindset, ambition or goals decide "your" results; and the
// message ends on a question to "you" about that mindset. Russian only, and short, like the campaign's posts.
const HOOK_CONSUMED = any("‹(?:пере|по|про|до)?смотрел[аи]?›", "‹(?:пере|про|до)?чита(?:л|ла|ли)›", "‹(?:прочл[аи]?|проч[её]л)›",
  "‹(?:пере|по|про|до)?слуша(?:л|ла|ли)›", "‹открыл[аи]? для себя›", "‹наткнул(?:ся|ась|ись) на›");
const HOOK_TITLED = new RegExp(`(?:${HOOK_CONSUMED.source})\\s?[«"“„]`, "iu");
const HOOK_MEDIA = any("‹(?:фильм|кинофильм|кино›|сериал|документалк|мультфильм|мультик|книг|книжк|аудиокниг|подкаст|интервью|лекци|выступлени|видео|ролик|биографи|байопик)");
// Somebody else watched it ("Сын недавно посмотрел фильм…"): a story, not the author's hook.
const HOOK_OTHER_VIEWER = any("‹(?:он|она|они|сын|дочь|дочка|муж|жена|друг|подруга|брат|сестра|коллега|ребенок|мама|папа|знаком\\p{L}*)›");
const HOOK_YOU = re("‹(?:ты|тебя|тебе|тобой|тво(?:й|я|е|ё|и|его|ей|их|им|ему|ю|ими))›");
const HOOK_MINDSET_WORD = "(?:(?:мышлен|амбици|решительн|достиж|достич|добить|успех|успеш|потенциал|масштаб|предел|мечт|убеждени|установк|саморазвит|дисциплин|уверенност|мотиваци)"
  + "|цел(?:ь|и|ей|ям|ями|ях)›|зон\\p{L}* комфорт)";
const HOOK_MINDSET = re("‹" + HOOK_MINDSET_WORD);
const HOOK_CLAIM = any("‹(?:завис|определя|определ[её]н|решает|влия|ограничива|формиру|зада[её]т)");
// A member arguing against the thesis negates the mindset that the claim names as the cause: "…зависит от удачи, а не от
// (масштаба твоего / позитивного) мышления (и амбиций)", "…определяет не мышление, а удача". With the negated words removed,
// a cause must remain: after the deciding verb ("не от мотивации, а от дисциплины", "от твоих привычек, а не от мотивации")
// or after a contrastive "а/но" ("Не мотивация, а твоё мышление определяет…"). An outcome word ("успех", "достижения") is no cause.
// Free modifiers ("а не от масштаба твоего мышления") count only after a preposition, where no verb can stand; without one only
// an adjective ("не позитивное", "позитивным", "высокой", "какое-то там"; not -ая/-яя, the ending of gerunds such as "меняя",
// and -ой/-ей only after a four-letter stem or before "-то", not imperatives such as "строй", "жалей"), a possessive
// and "масштаб/уровень/образ/сила" do, so a negated verb or gerund before the mindset stays a claim ("ничто не ограничивает
// твой потенциал…", "не меняя своё мышление, ты…"). Modifiers are never "а/но/и/или/не", so a negation never runs into the
// affirmed half.
const HOOK_MODIFIER = "(?:(?!(?:а|но|и|или|не)›)\\p{L}+(?:-\\p{L}+)* ){0,2}";
const HOOK_NEGATED_PREP = "(?:от|в|на|из-за|благодаря|за сч[её]т) ";
// The order is Russian's: a possessive and a level word first, then adjectives right before the mindset ("не твоё позитивное
// мышление"), so an imperative before a possessive ("не строй свою мечту", "не жалей своей мотивации") is no adjective.
const HOOK_OWNED = "(?:(?:тво|сво)\\p{L}* )?(?:(?:масштаб|уровн|образ|сил)\\p{L}* )?(?:(?:тво|сво)\\p{L}* )?"
  + "(?:(?:(?!(?:тво|сво)\\p{L}* )(?:\\p{L}+(?:ого|его|ый|ий|ое|ее|ые|ие|ых|их|ым|им|ыми|ими|ую|юю)|\\p{L}{4,}(?:ой|ей)|\\p{L}+(?:ой|ей)(?=-))(?:-(?:то|нибудь|либо))?(?![\\p{L}-])|там) ){0,2}";
const HOOK_NEGATED = "(?:" + HOOK_NEGATED_PREP + HOOK_MODIFIER + "|" + HOOK_OWNED + ")" + HOOK_MINDSET_WORD + "\\p{L}*";
const HOOK_DENIED = re("‹не " + HOOK_NEGATED + "(?:(?:,| и| или) " + HOOK_NEGATED + ")*", "giu");
const HOOK_CAUSE_WORD = "(?:(?:мышлен|амбици|решительн|потенциал|масштаб|предел|мечт|убеждени|установк|саморазвит|дисциплин|уверенност|мотиваци|привыч)"
  + "|цел(?:ь|и|ей|ям|ями|ях)›|зон\\p{L}* комфорт)";
const HOOK_CAUSE = re("‹" + HOOK_CAUSE_WORD);
// A wrong affirmation only keeps a post matching, so its modifiers are free ("а железная дисциплина", "а именно мышление").
const HOOK_AFFIRMED = re("‹(?:а|но) (?:" + HOOK_NEGATED_PREP + ")?" + HOOK_MODIFIER + HOOK_CAUSE_WORD);
function denied(part: string): boolean {
  const kept = part.replace(HOOK_DENIED, " ");
  if (kept === part || HOOK_AFFIRMED.test(kept)) return false;
  const claim = HOOK_CLAIM.exec(kept);
  return !claim || !HOOK_CAUSE.test(kept.slice(claim.index + claim[0].length));
}
const HOOK_LENGTH = 700;
// The "you" is somebody's: a named member ("Саша, …", "…, Дима?"), what "you" advised, or words told to someone else.
// A capitalised word before a comma is a name unless it addresses everyone or opens the post ("Друг, …", "Знаешь, …").
// The `i` flag makes \p{Lu} match lowercase too, on purpose: a lowercase name ("саша, …") is still a name. It can only keep
// more posts, never delete one.
const HOOK_VOCATIVE = /^(?!(?:Друзья|Друг|Дружище|Подруга|Ребята|Ребят|Народ|Люди|Коллеги|Девочки|Девушки|Девчонки|Мужики|Парни|Пацаны|Бро|Всем|Привет|Кстати|Короче|Честно|Признаюсь|Знаешь|Знаете|Слушай|Слушайте|Представь|Представьте|Смотри|Смотрите|Итак|Ну|Так|Вот|Да|Нет|Вообще|Блин|Хм|Ладно|Странно|Интересно|Удивительно|Кажется|Недавно|Вчера|Сегодня|Однажды|Помню)(?!\p{L}))\p{Lu}\p{Ll}+,\s/iu;
// An emoji before the name ("🙂 Саша, …") still opens with the name.
const HOOK_LEAD_EMOJI = /^[\p{Extended_Pictographic}\uFE0F\u200D\s]+/u;
// A name at the end may be followed by punctuation, an emoji or an emoticon: "…, Дима? 😉", "…, Дима?)", "…, Дима :)", "…, Дима? =)".
const HOOK_VOCATIVE_END = /,\s\p{Lu}\p{Ll}+[\s?!.,:;=()\-\p{Extended_Pictographic}\p{Emoji_Modifier}\uFE0F\u200D]*$/u;
// An @mention anywhere names the member the "you" is ("…, @dima_k?", "@dima_k, а ты…").
const HOOK_MENTION = /(?<![\p{L}\p{N}_@.])@[a-z][a-z0-9_]{3,}/iu;
const HOOK_REFERS = any("‹(?:ты|вы) (?:\\p{L}+ ){0,2}(?:по)?(?:совет|рекоменд|скид|скинул|кида|говорил|писал|упомина)", "‹(?:по )?(?:твоему|вашему|твой|ваш) совет");
// Words anywhere before the claim's "ты" that hand it to a film, a hero or a person: "Там показано, что твой…",
// "Мой тренер всегда повторял, что твой…", "Героиня твердит: твой…", "Как сказано в фильме, твой…", "Согласно книге, твой…"
// ("убедился в сказанном:" stays the author's).
// Somebody's opinion or reported words need a subject of their own: not the author's pro-drop "Уверен, что…", "и уверен", "я
// думал", "Я твёрдо уверен", "Я всегда считал", "Раньше считал…", "Многие думают…", "и тоже уверен" or "не верил"
// ("Он тоже считал", "Отец сам верил" are somebody's; "Сам уверен" is not). Only an adverb between "я" and the verb counts, not a
// verb ("Как я понял Джобс считал…").
const HOOK_THIRD = "(?<=[\\p{L}-] )(?<!^(?:тоже|также|сам|сама) )(?<!‹(?:я|мы)(?: (?![\\p{L}-]*(?:л|ла|ли|ю|у|им|ем)›)[\\p{L}-]+){1,2} )(?<!‹(?:я|мы|и|а|но|не|теперь|снова|вновь|раньше|когда-то|стал|стала|многие|все|люди|большинство|некоторые|окончательно|точно|полностью|абсолютно|еще|опять|лишь|только)(?: (?:тоже|также|сам|сама))? )";
const HOOK_SAID = any("‹(?:там|говор\\p{L}*|сказал\\p{L}*|сказано|объясн\\p{L}*|показан\\p{L}*|показыва\\p{L}*|пишет|учит|утвержда\\p{L}*|(?<!‹(?:про|о|об)(?: [\\p{L}-]+)? )геро(?:й|я|ю|ем|е|и|ев|ям|ями|ях|иня|ини|иню|иней)|автор(?:а|у|ом|ы|ов)?|согласно)›",
  "‹(?:повторя(?:л|ла|ли|ет|ют)|тверд(?:ил|ила|или|ит|ят)|по (?:его |её |ее |их )?словам)›",
  // "Он считает, что твой…", "Джобс считал…", "Мияги учил…", "Кийосаки доказывает…", "Тренер рассказывал…".
  HOOK_THIRD + "‹(?:счита(?:ет|ют|л|ла|ли)|дума(?:ет|ют|л|ла|ли)|вер(?:ит|ят|ил|ила|или)|учил[аи]?|уверен[аы]?|убежд[её]н[аы]?|доказыва\\p{L}*|доказал\\p{L}*"
    + "|рассказ(?:ыва|а)л\\p{L}*|рассказыва(?:ет|ют)|уверя\\p{L}*|убежда(?:ет|ют|л|ла|ли)|призыва\\p{L}*|заяв(?:ля|и)\\p{L}*|настаива\\p{L}*|внуша\\p{L}*)›",
  // "По мнению гостя, твой…" (not "по моему мнению"), "С точки зрения психолога", "Как выразился Джобс", "Мол, твой…",
  // a leading "Типа, твой…" or "он/коуч типа твой…" (not a filler "типа" after a noun), "У главного героя…" (not "про
  // главного героя"), "Режиссёр хотел сказать, что твой…".
  "‹по (?!(?:моему|нашему)›)(?:[\\p{L}-]+ ){0,2}мнению›", "‹с точки зрения (?!(?:моей|нашей)›)", "‹как выразил\\p{L}*", "‹(?:мол|дескать)›", "^типа›", "‹(?:он|она|они|такой|такая|такие|коуч\\p{L}*|тренер\\p{L}*|гуру|спикер\\p{L}*|психолог\\p{L}*|блогер\\p{L}*) типа›",
  "‹хотел[аи]? (?:этим |нам )?сказать›");
// Direct speech: a colon and a dash ("Отец сыну: — Твой успех…", also with the dash on the next line) or a colon right after
// whom it is told to ("Отец сыну: твой успех…", "А он такой (типа): твой…"), unless the lead-in is the author's own takeaway ("понял одну вещь: — твой…").
const HOOK_SPEECH = any(":\\s?[—–-]\\s*$", "‹(?:такой|такая|такие)(?: типа)?\\s?:\\s*$", "‹(?:сыну|дочери|дочке|ему|ей|им|ученику|ученикам|ученице|герою|героине|жене|мужу|другу|подруге)\\s?:\\s*$");
const HOOK_OWN = any("‹(?:понял[аи]?|убедил\\p{L}*|осознал\\p{L}*|усвоил\\p{L}*|вынес\\p{L}*|запомнил[аи]?(?: [\\p{L}-]+){0,2}\\s?:|сделал\\p{L}*|вещь|вывод\\p{L}*|мысль)›");
// A heading right before the claim (up to two words after it) names its source: "Мысль книги: твой…", "Любимая цитата: твоя…",
// "Главный урок — твой…", "Его слова: …", "Суть в том, что твой…", "Посыл фильма в том, что…". The author's own takeaway is no
// source ("Мой вывод:", "сделал для себя вывод —", "вынес урок:", "понял, в чём смысл:", "убедился, что вся суть в том, что…",
// "вспомнил свой принцип:"), and a bare "вывод" is the author's
// ("Вывод простой: …") unless it names a work or a person ("Вывод фильма: …"). Only right before the claim, so the opener's own
// "посмотрел в кино фильм", "пришёл к мысли, что…", "по сути" or "понял одну фразу:" stay the author's.
const HOOK_HEADED = re("(‹(?:мо[йяеёи]|св[оа][йяеёи]|для себя|сделал\\p{L}*|вынес\\p{L}*|усвоил\\p{L}*|понял\\p{L}*|осознал\\p{L}*|убедил\\p{L}*|приш(?:[её]л|ла|ли)|в ч[её]м)›(?:[,:]? [\\p{L}-]+){0,3}[,:]? )?"
  + "‹(мысль|идея|цитат[аук]|фраза|посыл|суть|мораль|урок|вывод|слова|смысл|девиз|принцип)((?: (?:\\p{L}+(?:-\\p{L}+)*(?!\\p{L})|[—–-]+(?![—–-]))){0,3}) ?(?:[:—–-]|,? в том,? что)(?: ?(?:\\p{L}+(?:-\\p{L}+)*(?!\\p{L})|[—–-]+(?![—–-]))){0,2}\\s*$");
const HOOK_CONCLUSION = re("^вывод$");
// Quote headings are always somebody's words, also after "мой" or "свой": "Моя любимая цитата: …", "Моя любимая фраза оттуда: …",
// "вспомнил свою любимую цитату: …".
const HOOK_QUOTE_HEADING = re("^(?:цитат[аук]|фраза|слова|девиз)$");
const HOOK_SOURCE = re("‹(?:книги|фильма|сериала|ролика|видео|подкаста|интервью|лекции|автора|героя|героини|тренера|его|её|ее|их)›");
const HOOK_IN_WORK = re("(?:^|[,:;—–]\\s?)(?:(?:в|во) (?:[\\p{L}-]+ )?(?:фильме|кино|сериале|книге|книжке|видео|ролике|подкасте|интервью|лекции|мультфильме|мультике|документалке|биографии)"
  + "|из (?:[\\p{L}-]+ )?(?:фильма|кино|сериала|книги|книжки|видео|ролика|подкаста|интервью|лекции|мультфильма|мультика|документалки|биографии))(?:, [\\p{L}-]+,)? ?[,:—–-]?\\s*$");
const HOOK_SKEPTIC = any("‹инфоцыган", "‹успешн\\p{L}* успех", "‹(?:ага|ну-ну|бред|чушь|ерунд\\p{L}*)›");
// The campaign closes on a yes/no rhetorical claim ("А если / А что если / А может … твой образ мышления определяет…?",
// "А ты готов…?"). A member's close asks for something the chat answers: a recommendation ("А ты какие книги посоветуешь?"),
// a fact ("А ты сколько спишь…?", "А ты какой системой пользуешься?"), a shared taste ("Тебе тоже заходит этот фильм?") or
// whether "you" read, watched or saw it ("А ты читал?", "Ты видел этот фильм?"), or what "you" do ("Что ты делаешь…?").
// A question word counts only where it opens the close, after an optional "а/и/ну", "ты/вы/тебе/у тебя", "сам" and a
// parenthetical ("А ты, кстати, какие цели…?"): "какой", "сколько", "кто", "где", "куда", "откуда" and "как" there, and
// "что", "чем", "чего", "когда", "почему", "зачем" and "отчего" only after "ты/вы", since a bare one opens the campaign's own
// rhetorical question ("Что мешает тебе…?", "Когда ты наконец поймёшь…?", "Почему ты до сих пор…?"). An indefinite
// ("когда-нибудь", "кто-то", "как-то"), "как часто/долго/сильно…", "как раз" and "сколько ещё" are rhetorical too, and so is
// any question word after "А если / А что если / А может / А вдруг", where it opens a subordinate clause.
const HOOK_RHETORICAL = re("^(?:а )?(?:что,? )?(?:если|может|вдруг|разве|неужели)›");
// The lead also takes a "word," lead-in before a particle or the pronoun ("Кстати, а ты…", "Интересно, а ты…"; not the
// campaign's "Задумайся, сколько…?" or "Представь, как…?") and two particles ("Ну а ты…"); the pronoun takes "-то", "бы"
// and "же" ("Ты-то сам какие…?", "А ты бы какие книги посоветовал?").
const HOOK_ASK_LEAD = "^(?:[\\p{L}-]+, (?=(?:а|и|ну|ты|вы|тебе|вам|тебя|вас|у тебя|у вас)›))?(?:(?:а|и|ну) ){0,2}";
const HOOK_ASK_YOU = "(?:ты|вы|тебе|вам|тебя|вас|у тебя|у вас)(?:-то)?(?: (?:бы|же))?(?: сам[аи]?)?(?:,? (?:кстати|например|вот|лично|сам[аи]?),?)? ";
const HOOK_ASK_OPEN = re(HOOK_ASK_LEAD + "(?:" + HOOK_ASK_YOU + ")?"
  + "(?:как(?:ой|ая|ое|ие|ого|ую|им|их|ими|ом)|сколько(?! ещ[её]›)|кто|где|куда|откуда|как(?! (?:часто|долго|сильно|много|далеко|давно|скоро|раз)›))›(?!-)");
// "А ты что, до сих пор думаешь…?" is rhetorical, and "что ты делаешь" asks only where it opens the close, not in
// "А ты понимаешь, что ты делаешь со своей мечтой…?". An opinion asked that way opens it too: "Что ты думаешь про своё
// мышление?", "Что ты вынес для своих целей?" ("Что мешает тебе…?" and "Что, если твой…?" stay rhetorical).
const HOOK_ASK_AFTER_YOU = re(HOOK_ASK_LEAD + "(?:" + HOOK_ASK_YOU + "(?:что›(?![-,])|(?:чем|чего|когда|почему|зачем|отчего)›(?!-))"
  + "|что (?:ты|вы) (?:сам[аи]? |об этом |про это |по этому поводу |насчет этого )?(?:делае|думае|счита|скаже|вынес|понял|почувствовал))");
const HOOK_ASKS = any("‹(?:по)?советуе(?:шь|те)›", "‹посовету(?:й|йте)›", "‹порекоменду(?:ешь|ете|й|йте)›", "‹подскаж(?:ешь|ете|и|ите)›",
  "‹подели(?:сь|тесь|шься)›", "‹(?:тебе|вам) тоже›", "‹видел[аи]?›",
  "‹(?:пере|про|по|до)?(?:читал|смотрел|слушал)[аи]?›(?! на›)", "‹(?:пере|про|по|до)?(?:читывал|сматривал|слушивал)[аи]?›");
// A question to the whole chat anywhere ("Кто ещё пересматривал?", "Кто-нибудь читал?", "Кому ещё зашёл?", "Есть у кого…?",
// "Может, кто-то посоветует…?") makes it a conversation.
const HOOK_CHAT_ASK = any("^(?:(?:а|и|ну) )?кто›(?!-)", "‹кто(?:-нибудь|-либо)›", "‹кто ещ[её]›", "‹кто из (?:вас|чата|участников)›",
  "‹кому ещ[её]›", "^(?:(?:а|и|ну) )?(?:есть )?у кого›(?!-)", "‹есть у кого›", "‹у кого-(?:нибудь|то)›","‹кто-то (?:[\\p{L}-]+ )?(?:посовету|подскаж|порекоменд|знает|смотрел|читал)");
// "you" asked for an opinion, like the chat's "Согласны?" or "А вы как думаете?": "Ты согласен, что…?", "Ты тоже считаешь,
// что…?", "Ты правда веришь в…?", "Тебе не кажется, что…?" ("А ты готов…?" stays rhetorical).
const HOOK_ASK_OPINION = re(HOOK_ASK_LEAD + "(?:(?:ты|вы)(?:-то)?(?: (?:тоже|также|так|правда|и правда|действительно|реально|серьезно|всерьез|сам[аи]?|же)){0,2},? "
  + "(?:(?:не )?(?:согласен|согласн(?:а|ы))|счита(?:ешь|ете)|дума(?:ешь|ете)|вери(?:шь|те))›|(?:тебе|вам)(?: тоже| правда)? не кажется›)");
const asksChat = (close: string) => HOOK_ASKS.test(close)
  || !HOOK_RHETORICAL.test(close) && (HOOK_ASK_OPEN.test(close) || HOOK_ASK_AFTER_YOU.test(close) || HOOK_ASK_OPINION.test(close));

function headed(head: string): boolean {
  const heading = HOOK_HEADED.exec(head);
  if (!heading) return false;
  if (HOOK_QUOTE_HEADING.test(heading[2]!)) return true;
  if (heading[1]) return false;
  return !HOOK_CONCLUSION.test(heading[2]!) || HOOK_SOURCE.test(heading[3]!) || HOOK_SOURCE.test(head.slice(Math.max(0, heading.index - 8), heading.index));
}
const attributed = (head: string) => HOOK_SAID.test(head) || headed(head) || HOOK_IN_WORK.test(head)
  || HOOK_SPEECH.test(head) && !HOOK_OWN.test(head);

function mindsetHook(message: ModerationMessage, raw: string, text: string): boolean {
  if (raw.length > HOOK_LENGTH || ADDRESS.test(text) || ADDRESSED.test(text)) return false;
  if (HOOK_VOCATIVE.test(raw.replace(HOOK_LEAD_EMOJI, "")) || HOOK_VOCATIVE_END.test(raw) || HOOK_MENTION.test(raw)
    || HOOK_REFERS.test(text) || HOOK_SKEPTIC.test(text)) return false;
  const parts = sentences(text).map((part) => part.trim()).filter(Boolean);
  if (parts.length < 2) return false;
  const opener = parts[0]!;
  const seen = HOOK_CONSUMED.exec(opener);
  // Quoted spans are removed from `text`, so a title right after the verb ("Недавно пересмотрел «Стив Джобс»…") is read raw.
  // A lead-in before a colon pastes someone's post ("Кто-то опять пишет в чат: Недавно пересмотрел…").
  if (!seen || !HOOK_MEDIA.test(opener) && !HOOK_TITLED.test(sentences(promoText(raw))[0]!)
    || HOOK_OTHER_VIEWER.test(opener.slice(0, seen.index)) || /[:«"“„—–]|\s-\s/u.test(opener.slice(0, seen.index))) return false;
  const close = parts.at(-1)!;
  if (!isQuestion(close) || !HOOK_YOU.test(close) || !HOOK_MINDSET.test(close) || asksChat(close)
    || parts.some((part) => isQuestion(part) && HOOK_CHAT_ASK.test(part))) return false;
  // The claim is the author's own ("убедился, что твой…"), not a film's, a hero's or a parent's words to someone.
  // A line that opens with a dash continues the line before it ("Отец сыну:\n— Твой успех…", "Отец говорит сыну\n— …"), but the
  // opener only before a colon, so "…фильм, о котором все говорят.\n— Твой…" stays the author's.
  if (!parts.slice(0, -1).some((part, i) => !isQuestion(part) && HOOK_YOU.test(part) && HOOK_MINDSET.test(part) && HOOK_CLAIM.test(part) && !denied(part)
    && !attributed((/^[—–-]/u.test(part) && i > 0 && (i > 1 || /:\s*$/u.test(parts[i - 1]!)) ? parts[i - 1] + " " : "") + part.slice(0, HOOK_YOU.exec(part)!.index)))) return false;
  // In a reply to another member's message, "you" is that member: it joins the conversation, also when that message is a
  // voice note, photo or sticker with no text. An external reply carries no text of its own, so it counts only with text
  // (never, today). Forum-topic roots never reach the preview (src/message.ts).
  return !(message.preview ?? []).some((item) => item.sourceKind !== "channel" && item.sourceAuthor !== "same_author"
    && (item.kind !== "external_reply" || Boolean(item.text?.trim())));
}

// #624: the short Russian money bait of one actor (Nov 11): a quick-money offer with a call ("Привет, есть предложение поднять
// пару хрустящих за пару часов. Кидай «Я» в ЛС", 0.6073) and an unsolicited offer to help with debts ("Помогу разобраться с
// долгами улучшу твое финансовое состояние", 0.4946). The same actor's vague odd-job opener ("Привет, кто выручит отвезти лопаты
// на дачу за город", 0.4729) is a member's ordinary request on its own, so it goes only with that actor's confirmed bait in the
// same chat (`oddJobOpener`, linked in src/bot.ts).
// Earnings in a short window: "поднять пару хрустящих за пару часов", "заработать за вечер", "сделать 20.000 руб за пару часов",
// "по деньгам за пару часов 5000-7000". A plain price for a job ("Заплатил 5000 за пару часов работы") has no earning verb.
const FAST = "‹за (?:(?:пару|полтора|один|одн\\p{L}*|несколько|два|две|три|\\d{1,2}(?:[.,]\\d)?)(?:\\s?-\\s?(?:тройку|три|\\d{1,2}))?\\s)?(?:пол\\s?-?\\s?)?(?:час(?:а|ов|ик|ика|иков|ок)?|вечер|день|дня|ночь|сутки|минут\\p{L}*|выходные)›(?!\\s(?:до|перед|после)›)";
const FAST_RE = re(FAST);
const COUNTED = "(?!\\s(?:шаг|подписчик|просмотр|лайк|слов|знак|человек|километр|км›|калори|строк|страниц)\\p{L}*)";
const SLANG_MONEY = "хрустящ\\p{L}*|хрусты|хрустик\\p{L}*|деньжат\\p{L}*|копейк\\p{L}*|бабл\\p{L}*|бабк\\p{L}*|бабос\\p{L}*|кэш(?!б)\\p{L}*|кеш›|лаве›|лавэ›|капуст\\p{L}*|косар\\p{L}*|касар\\p{L}*|косых›|тыщ\\p{L}*|тысяч\\p{L}*|рубл\\p{L}*|бакс\\p{L}*|долл\\p{L}*";
// "Получить деньги за пару минут в банкомате" or "вычет деньгами за день" is no earning: plain деньги count only after поднять/срубить/сделать.
const BAIT_MONEY = `(?:\\d{1,6}\\s?[-–—]\\s?${AMOUNT}|${AMOUNT}|‹(?:${SLANG_MONEY}|налич\\p{L}*|деньг\\p{L}*|денег|денежк\\p{L}*))›${COUNTED}`;
const BAIT_AMOUNT = `(?:\\d{1,6}\\s?[-–—]\\s?${AMOUNT}|${AMOUNT}|‹(?:${SLANG_MONEY}))›${COUNTED}`;
const BAIT_EARNS = any(
  "(?<!‹(?:не|ни|нельзя)\\s)‹(?:заработать|подзаработать|заработаешь|заработаете|заработаем|заработок|заработка|заработку|зарабатывать|зарабатывай|зарабатывайте)›",
  `(?<!‹(?:не|ни|нельзя)\\s)‹(?:поднять|поднимешь|поднимете|поднимем|срубить|срубишь|наварить|сделать|сделаешь)\\s(?:[\\p{L}-]+\\s){0,2}?(?<!‹за\\s)${BAIT_MONEY}`,
  `(?<!‹(?:не|ни|нельзя)\\s)‹(?:получить|получишь|получите|получай|получайте|иметь|забрать)\\s(?:[\\p{L}-]+\\s){0,2}?${BAIT_AMOUNT}`,
);
const GETS_MONEY = re(`(?<!‹(?:не|ни|нельзя)\\s)‹(?:получить|получишь|получите|получай|получайте)\\s(?:[\\p{L}-]+\\s){0,2}?${BAIT_MONEY}`);
// "По деньгам за пару часов 5000-7000" is an offer only with an offer cue ("новая тема", "есть предложение") or a token call; a
// member's price report ("сделали за выходные, по деньгам вышло 50 тысяч") is not.
const PO_DENGAM = re("‹по деньгам›");
const OFFER_CUE = any("‹нов(?:ая|ое) (?:тема|движени\\p{L}*)", "‹есть (?:\\p{L}+ )?(?:предложени\\p{L}*|тема›|движ›|движени\\p{L}*)");
const COST_REPORT = any("‹(?:вышло|выходит|выйдет|вышла|обошлось|обошелся|обошёлся|обойдется|обойдётся|получилось|стоило|стоит)›");
// A member offering a relative's or their own labour ("Мой муж может заработать за день 10 тысяч, пишите кому нужен работник").
// A payout from the state, a bank or a carrier ("вычет 13 тысяч через Госуслуги", "компенсации за час задержки рейса").
const PAYOUT = any("‹(?:вычет\\p{L}*|компенсаци\\p{L}*|кешб[эе]к\\p{L}*|кэшб[эе]к\\p{L}*|пособи\\p{L}*|субсиди\\p{L}*|госуслуг\\p{L}*)");
// A claim or a story ("Нереально зарабатывать за день больше 2000", "Дочка начала зарабатывать за вечер"), unless a token call
// turns it into a hook ("Думаешь, нереально заработать за пару часов? Кидай «Я» в ЛС").
const CLAIMS_EARNING = re("‹(?:нереально|невозможно|начал|начала|начали|стал|стала|стали)\\s(?:под)?зараб");
const OFFERS_WORKER = any("‹кому (?:нужен|нужна|нужны) (?:\\p{L}+ )?(?:работни\\p{L}*|помощни\\p{L}*|сотрудни\\p{L}*|грузчик\\p{L}*|мастер|сиделк\\p{L}*|няня|водитель|курьер)",
  "‹(?:мой|моя|мои|наш|наша|наши) (?:\\p{L}+ )?(?:может|могут|готов\\p{L}*|хочет|хотят|ищет|ищут)\\s(?:[\\p{L}-]+\\s){0,2}?(?:под)?заработ");
// The call that answers the bait: a token to drop in DMs or the comments ("Кидай «Я» в ЛС", "ставь +", "пиши плюс"), a move to DMs,
// a bare "пиши(те)", "есть предложение/тема", or teaching how ("Научу, расскажу и покажу как поднять…").
const TOKEN_CALL = re("‹(?:кида[йи](?:те)?|кинь(?:те)?|пиши(?:те)?|напиши(?:те)?|став(?:ь|ьте)|постав(?:ь|ьте)|отправ(?:ь|ьте|ляй|ляйте)|скинь(?:те)?|скидывай(?:те)?|присылай(?:те)?|пришли(?:те)?|жми(?:те)?)\\s?"
  + "(?:[«\"“„'’]\\s?(?:я|\\+{1,3}|плюс)\\s?[»\"”“'’]|\\+{1,3}|плюс›|я(?=\\s?(?:[.!,)]|$|в (?:лс|личк|личн|директ|коммент)|сюда)))");
const BAIT_CALL = any("‹(?:пиши(?:те)?|напиши(?:те)?|отпиши(?:сь|тесь)?|стучи(?:те)?|маякни(?:те)?|обращайтесь)›",
  "‹есть (?:\\p{L}+ )?(?:предложени\\p{L}*|тема›|вариант\\p{L}*|движени\\p{L}*)|‹нов(?:ая|ое) (?:тема|движени\\p{L}*)›",
  "‹(?:научу|расскажу|покажу|объясню|подскажу|поделюсь)›");
// The author wants the money or asks how ("Хочу подзаработать за пару часов, есть варианты? Пишите в лс", "Кто знает, как
// заработать за вечер?"): a seeker, not an offer.
// Asking others to offer it is seeking too ("Подкиньте вариант заработать за выходные", "Может кто предложит заработать за день,
// очень надо", "Хоть бы кто-то предложил…"), and so is "Мне срочно заработать за выходные надо".
const WANTS_MONEY = any("‹(?:хочу|хотим|хотела?|хотелось бы|хочется|нужно|надо|мне бы|ищу (?:способ|как|где))\\s(?:[\\p{L}-]+\\s){0,2}?(?:под)?заработ",
  "‹подкин(?:ь|ьте)\\s(?:[\\p{L}-]+\\s){0,2}?(?:под)?заработ",
  "‹кто(?:-(?:то|нибудь|либо))?\\s(?:[\\p{L}-]+\\s)?(?:предложит|предложил|предложила|предложат|подкинет|подкинул|подкинула)\\s(?:(?!(?:тебе|вам)›)[\\p{L}-]+\\s){0,2}?(?:под)?заработ",
  "‹мне\\s(?:(?!(?:удалось|получилось|помогли|помог|помогла)›)[\\p{L}-]+\\s){0,2}?(?:под)?заработ\\p{L}*\\s(?:(?!(?:тебе|тебя|вам|вас)›)[\\p{L}-]+\\s){0,4}?(?:надо|нужно)›");
const ASKS_HOW = any("‹(?:кто (?:знает|подскажет)|подскажите|посоветуйте|где|как|есть ли|реально ли|сколько|можно|есть (?:ли )?возможност\\p{L}*|какие|вариант\\p{L}*|реально)›");
// A member asking about others' experience ("Кто пробовал заработать за день на Авито? Пишите", "Кто подрабатывал, получилось
// заработать за день хотя бы 2000?") asks too when it asks the chat ("кто", "у кого", "вам", "Девочки", a plural "Пробовали…?"), unless a
// token call, an offer cue or a teaching offer makes it the hook ("Мне удалось заработать за день 10000, тебе тоже надо? Пиши «Я»
// в лс", "Пробовали заработать за пару часов? Есть предложение, пишите") or it dares one reader ("А ты пробовал…? Пиши в лс").
const ASKS_EXPERIENCE = re("(?<!‹не\\s)‹(?:(?:по)?пробовал\\p{L}*|пыталс\\p{L}*|пыталась|пытались|получилось|удалось)›");
const EXPERIENCE_ASKER = any("‹(?:кто|у кого|кому)(?:-(?:то|нибудь|либо))?›",
  "‹(?:вы|вам|у вас|девочки|девчонки|девчата|ребят|ребята|народ|друзья|люди|мамочки|коллеги)›", "(?<!‹не\\s)‹(?:(?:по)?пробовали|пытались)›");
const TEACHES = re("‹(?:научу|покажу|объясню)›");
// An employer who names the task, the place or that they pay ("Кто хочет заработать за пару часов? Помочь перенести мебель, плачу
// 1500, пишите", "Можно подзаработать за выходные у нас на ферме, пишите"): the bait never says what the work is. A vague "плачу
// сразу" names no payer, and a courier run ("отвезти документы") or "убрать долги" is the bait's own.
const PAID_TASK = any("‹(?:плачу|заплачу|оплачу|оплачиваю)›(?!\\s(?:сразу|моментально|мгновенно|быстро|ежедневно|каждый|на карту)›)",
  "‹(?:перевезти|перенести|донести|разгрузить|загрузить|погрузить|выгрузить|раздать)›",
  "‹(?:переезд\\p{L}*|на (?:сбор|уборк|ферм|участк|дач)\\p{L}*)");
// A request to the chat with no "?" ("Подскажите где можно подзаработать за выходные пишите в лс"), or a seeker ("Девушка 20 лет,
// готова подзаработать за выходные", "Ищу возможность подзаработать"), not one who addresses readers ("Кто готов заработать…").
const ASKS_CHAT = any("‹(?:подскажите|посоветуйте|кто (?:знает|подскажет)|подскажет кто)›", "^\\s?где›");
const READY_TO_EARN = any("(?<!‹(?:кто|если|тот|те|все)\\s)‹(?:готова?|готовы|ищу (?:\\p{L}+ )?(?:возможност\\p{L}*|вариант\\p{L}*|способ\\p{L}*))\\s(?:[\\p{L}-]+\\s){0,2}?(?:под)?заработ");
// …unless the question hooks the reader ("Хочешь узнать, как поднять 17к за пару часов?", "Кому нужны деньги сегодня?").
const HOOKS_READER = any("‹(?:хочешь|хотите|желаешь|желаете|интересно|интересует|кому (?:нужн|надо|интересн))");

function quickMoney(text: string, linked: string): boolean {
  const parts = sentences(text);
  const earns = (part: string) => BAIT_EARNS.test(part) || GETS_MONEY.test(part) && TOKEN_CALL.test(text)
    || PO_DENGAM.test(part) && !COST_REPORT.test(part) && (OFFER_CUE.test(text) || TOKEN_CALL.test(text));
  if (!parts.some((part) => earns(part) && FAST_RE.test(part))) return false;
  if (WANTS_MONEY.test(text) || OFFERS_WORKER.test(text) || !TOKEN_CALL.test(text) && (PAYOUT.test(text) || CLAIMS_EARNING.test(text)) || parts.some((part) => earns(part) && (ASKS_CHAT.test(part) || !isQuestion(part) && READY_TO_EARN.test(part)
    || isQuestion(part) && (ASKS_HOW.test(part) || !TOKEN_CALL.test(text) && !OFFER_CUE.test(text) && !TEACHES.test(text)
      && ASKS_EXPERIENCE.test(part) && EXPERIENCE_ASKER.test(part)) && !HOOKS_READER.test(part)))
    || !TOKEN_CALL.test(text) && PAID_TASK.test(text)
    || seeksWork(text) || ownJob(text) || doubtsTheOffer(text)) return false;
  return TOKEN_CALL.test(text) || callsToDm(linked) || BAIT_CALL.test(text);
}

// Help with debts or loans, offered unprompted: "Помогу разобраться с долгами", "Помогу закрыть долги 💰", "могу помочь
// списать кредиты", "улучшу твоё финансовое состояние". Closing a loan is the author's own unless it is offered to others: to
// "you" or everyone, for reviews, or with a call ("Закрою вашу кредитку, пишите", "Закрою все кредиты всем, кто уделит мне 15
// минут", "Закрою кредит за отзывы"); "Закрою кредит в следующем месяце" is the author's.
// #1404: "financial problems" are debts too, but vaguer, so they go only as one debt does (with a call or offered to all), and
// only after the help: "Решу свои финансовые проблемы и всем, кто помогал, верну" is the author's own.
const MONEY_TROUBLE = "(?:финансов|денежн)\\p{L}* (?:проблем|трудност|затруднени)\\p{L}*";
const HARD_DEBT = "(?:долг(?:и|ов|ам|ами|ах|а|у|ом|е)?›|долгов(?:ая|ой|ую|ые|ых|ым|ыми|ое|ого)›|задолженност\\p{L}*|займ\\p{L}*|за[её]м\\p{L}*|микрозайм\\p{L}*|мфо›|просрочк\\p{L}*|коллектор\\p{L}*|банкротств\\p{L}*|(?:долгов|кредитн|финансов)\\p{L}* ям(?:а|у|ы|е|ой)›)";
const SOFT_DEBT = "(?:кредит\\p{L}*|ипотек\\p{L}*)";
const DEBT = `(?:${HARD_DEBT}|${SOFT_DEBT})`;
const DEBT_ACT = "(?:разобраться|справиться|закрыть|списать|погасить|избавиться|выбраться|выйти|вылезти|решить(?: вопрос| проблем\\p{L}*)?|уменьшить|снизить|реструктуризировать|убрать|освободиться)";
const DEBT_HELPER = "(?<!‹(?:не|ни)\\s)‹(?:помогу|поможем|помогаю|помогаем|могу помочь|можем помочь|готова? помочь|готовы помочь)(?:\\s(?:вам|тебе|всем|людям|каждому))?(?:\\s(?:быстро|легально|законно|официально))?";
const HELPS_DEBT = re(`${DEBT_HELPER}(?:\\s${DEBT_ACT})?\\s(?:(?:с|со|от|из|по)\\s)?(?:[\\p{L}-]+\\s)?(?:${HARD_DEBT}|${MONEY_TROUBLE})|${DEBT_HELPER}\\s${DEBT_ACT}\\s(?:(?:с|со|от|из|по)\\s)?(?:[\\p{L}-]+\\s)?${SOFT_DEBT}`);
// Help for family, a loan to payday, school debts or "по долгу службы" is no debt-relief offer ("Помогаем с долгами сыну",
// "помогу с долгом до зарплаты").
const HELPS_KIN = re("^[\\s,]*(?:[\\p{L}-]+\\s)?(?:сыну|дочк\\p{L}*|дочер\\p{L}*|детям|ребенку|ребёнку|маме|папе|родителям|мужу|жене|брату|сестре|внук\\p{L}*|бабушке|дедушке|другу|подруге|соседу|соседке|служб\\p{L}*|до (?:зарплат|получк|аванс|пенси)\\p{L}*|по (?:учеб|учёб|предмет|английск|математик|русск\\p{L}* язык|физик|хими|истори|литератур|сесси|зач[её]т|экзамен)\\p{L}*)›");
// "Помогу (тебе) с долгом, не переживай" is a friend's, and Russian usually drops the "тебе": help with one debt is an offer only
// with a token or DM call, while "Помогу тебе разобраться с кредитами" still reads as the ad.
// One bill of the author's or a friend's ("Помогу снизить долг за свет") without a token or DM call; "Помогу списать долги за ЖКХ, пишите в лс" is the ad.
const ONE_BILL = re("^[\\s,]*(?:[\\p{L}-]+\\s)?за (?:свет|газ|воду|квартир\\p{L}*|коммунал\\p{L}*|жкх|жку|электричеств\\p{L}*|отоплени\\p{L}*|интернет|телефон|садик|аренд\\p{L}*|капремонт|кварплат\\p{L}*)›");
// …or with an ad's own words in the help's sentence: a plural call, an offer cue or a legal promise ("Готова помочь тебе с долгом,
// пишите", "Помогу тебе списать долг легально", "…есть тема"). A friend says "быстро" too ("Помогу тебе быстро разобраться с долгом").
const SELLS_WORDS = ["‹(?:пишите|напишите|обращайтесь|отпишитесь|легально|законно|официально)›", "‹есть (?:\\p{L}+ )?(?:предложени\\p{L}*|тема›|движ›|движени\\p{L}*)"];
const SELLS_HELP = any(...SELLS_WORDS);
// …or a sentence of its own that opens with them ("Помогу тебе с долгом. Обращайтесь"), not "Остальные пишите в общий чат".
const SELLS_LEAD = re(`^\\s*(?:${SELLS_WORDS.join("|")})`);
const ONE_DEBT = re(`‹(?:долг|долга|долгу|долгом|долге|кредит|кредита|кредиту|кредитом|кредите|кредитк(?:а|у|ой|е|и))$|${MONEY_TROUBLE}$`);
// …but not to everyone ("Помогу людям с долгом", "Помогу каждому закрыть кредит") nor a list of debts ("Помогу списать кредит,
// ипотеку и микрозаймы", "…долг по микрозаймам", "…долг перед МФО"); the singular "долг"/"займ" is left out, so "…, долг отдашь потом" stays.
const HELPS_MANY = re("\\s(?:всем|людям|каждому)›");
const OTHER_DEBT = "‹(?:долг(?:и|ов|ам|ами|ах)|кредит(?:ы|ов|ам|ами|ах)|ипотек\\p{L}*|задолженност\\p{L}*|займ(?:ы|ов|ам|ами|ах)|микроза(?:йм|[её]м)\\p{L}*|мфо|просрочк\\p{L}*|коллектор\\p{L}*|банкротств\\p{L}*)›";
// Only right after the help's debt ("…долг по микрозаймам", "…перед банком и коллекторами", "…кредит, ипотеку и…"), not a friend's
// later advice ("Помогу с долгом, кредиты больше не бери", "…, просрочки не будет").
const MORE_DEBT = re(`^\\s*(?:(?:по|перед|и|или)\\s(?:[\\p{L}-]+\\s)?(?:(?:и|или)\\s)?${OTHER_DEBT}|,\\s${OTHER_DEBT}(?:,|\\s(?:и|или)›))`);
const helpsDebt = (part: string, text: string) => {
  const help = HELPS_DEBT.exec(part);
  const rest = help === null ? "" : part.slice(help.index + help[0].length);
  return help !== null && !HELPS_KIN.test(rest)
    && (!ONE_BILL.test(rest) || !ONE_DEBT.test(help[0]) || TOKEN_CALL.test(text) || callsToDm(text))
    && (!ONE_DEBT.test(help[0]) || HELPS_MANY.test(help[0]) || MORE_DEBT.test(rest) || TOKEN_CALL.test(text) || callsToDm(text) || SELLS_HELP.test(part) || sentences(text).some((p) => SELLS_LEAD.test(p)));
};
const CLOSES_DEBT = re(`(?<!‹(?:не|ни)\\s)‹(?:закрою|закроем|спишу|спишем|погашу|погасим|решу|решим|уберу|уберем|уберём)\\s(?:[\\p{L}-]+\\s){0,2}?${DEBT}`);
// "Закрою вашу кредитку": the "your" describes the debt itself, not "ваши советы" or "в вашем банке" elsewhere in the line.
const CLOSES_YOURS_RE = re(`(?<!‹(?:не|ни)\\s)‹(?:закрою|закроем|спишу|спишем|погашу|погасим|решу|решим|уберу|уберем|уберём)\\s(?:[\\p{L}-]+\\s)?(ваш\\p{L}*|тво\\p{L}+)\\s(?:[\\p{L}-]+\\s)?${DEBT}`);
// "Закрою твой долг в пятницу" is a friend's; the singular "your" is an offer only with a token or DM call ("Закрою твою кредитку, пиши в лс").
const YOURS_SINGULAR = re("^тво");
const closesYours = (part: string, text: string) => { const close = CLOSES_YOURS_RE.exec(part); return close !== null && (!YOURS_SINGULAR.test(close[1]!) || TOKEN_CALL.test(text) || callsToDm(text)); };
const DEBT_FOR_OTHERS = any("‹(?:всем,?\\s(?:кто|желающ\\p{L}*)|каждому|кому нужно|кому надо|кто уделит)›",
  "‹за (?:отзыв\\p{L}*|комментари\\p{L}*|подписк\\p{L}*|репост\\p{L}*|лайк\\p{L}*)", "‹за \\d{1,3} минут\\p{L}* (?:времени|вашего|твоего)›");
const FINANCES = "(?:\\p{L}+\\s)?финансов\\p{L}*\\s(?:состояни|положени|ситуаци)";
// "Улучшу твоё финансовое состояние"; with "помогу" the "your" may be implied ("Помогу улучшить финансовое положение, пиши"),
// while a bare "улучшу финансовое положение" is the author's own plan.
const BETTER_FINANCES = any(`‹(?:улучшу|улучшим|поправлю|поправим|исправлю|исправим)\\s(?:тво\\p{L}+|ваш\\p{L}*)\\s${FINANCES}`,
  `‹(?:помогу|поможем|могу помочь|можем помочь) (?:улучшить|поправить|исправить)\\s(?:(?:тво\\p{L}+|ваш\\p{L}*)\\s)?${FINANCES}`);

// The others come with or after the closing: "Закрою вашу кредитку", "…все кредиты всем, кто…", "…за отзывы".
const closesOthersDebt = (part: string, text: string) => {
  if (closesYours(part, text)) return true;
  const close = CLOSES_DEBT.exec(part);
  return close !== null && DEBT_FOR_OTHERS.test(part.slice(close.index));
};
function debtHelp(message: ModerationMessage, text: string): boolean {
  // A reply to another member's message helps that member.
  if (repliesToMember(message)) return false;
  return sentences(text).some((part) => !isQuestion(part) && (helpsDebt(part, text) || BETTER_FINANCES.test(part)
    || closesOthersDebt(part, text)));
}

// Another member's message the current one replies to or quotes, with text or not (a voice note, photo or sticker); a channel post
// or the author's own message is no such reply.
const repliesToMember = (message: ModerationMessage) => (message.preview ?? []).some((item) => item.sourceKind !== "channel"
  && item.sourceAuthor !== "same_author" && (item.kind !== "external_reply" || Boolean(item.text?.trim())));

function moneyBaitIn(message: ModerationMessage, raw: string, text: string): boolean {
  const linked = linkedText(message, raw, text);
  return quickMoney(text, linked) && !answersRequest(message, (source) => GIG.test(source) || SEEKER.test(source) || WORK_TOPIC.test(source))
    || debtHelp(message, text);
}

// #624: the text alone is the actor's money bait, whatever else decided the message. src/bot.ts links the same actor's odd-job
// openers to a deleted one.
export function moneyBait(message: ModerationMessage): boolean {
  if (message.mediaOnly) return false;
  const raw = message.text.trim();
  if (!raw || isAttributed(raw)) return false;
  const text = promoText(raw.replace(QUOTED, " "));
  const undenied = text.replace(DENIAL, " ");
  if (REPORT.test(undenied) || SEEN_AD.test(undenied) && !RECRUIT_CALL.test(undenied) || callsItACon(undenied)) return false;
  return moneyBaitIn(message, raw, text);
}

// A vague odd-job opener: "кто выручит отвезти лопаты на дачу", "Кто сможет помочь перевезти вещи?", "Помогите донести коробки".
// A genuine member asks exactly this, so it never matches on its own: it only joins a confirmed money bait of the same actor.
const ODD_JOB_VERB = "(?:отвезти|перевезти|довезти|подвезти|завезти|увезти|привезти|забрать|донести|отнести|перенести|занести|поднять|спустить|разгрузить|загрузить|погрузить|выгрузить|собрать|разобрать|покрасить|убрать|прибрать|съездить|сгонять|смотаться|передать|встретить|прокатиться|проехаться|проехать|посидеть|погулять|выгулять|помочь|подменить|поработать|подработать)›";
const ODD_JOB = any(
  `‹кто(?:-(?:нибудь|то|либо))?(?:\\s(?:из вас|тут|здесь|сегодня|завтра))?\\s(?:выручит|поможет|сможет|может|готов|хочет|согласится|возьм[её]тся|свободен|подсобит)›[,?!.]?(?:\\s[\\p{L}-]+){0,3}?\\s${ODD_JOB_VERB}`,
  `‹(?:выручите|выручайте|помогите|подсобите|нужно|надо|нужна помощь|нужен человек|ищу человека|ищу кого-то)\\s(?:[\\p{L}-]+\\s){0,2}?${ODD_JOB_VERB}`,
  "‹кто (?:проедется|прокатится|съездит|сгоняет|скатается) со мной›",
);
export function oddJobOpener(message: ModerationMessage): boolean {
  if (message.mediaOnly) return false;
  const raw = message.text.trim();
  return Boolean(raw) && ODD_JOB.test(promoText(raw.replace(QUOTED, " ")));
}

// --- #725 courier recruitment: coded drug-courier recruitment written as road romance. ---
// "Нам нужен надежный водитель с тонким чувством прекрасного… в пути наслаждаться пейзажами, встречать рассветы и провожать
// закаты": an unsolicited need for a driver or courier, dressed in road romance or a dismissal of money, that names no task,
// date, place, trip, vehicle, licence or employer and asks the chat nothing. A member's real hire names what the driver is for
// ("на свадьбу 14 июня", "для поездки по Алтаю"), a job ad names the truck or the company, and a travel story needs no driver.
export const COURIER_LENGTH = 700;
const COURIER_ROLE = "(?:водител(?:ь|я|и|ей)|водил(?:а|у|ы)|курьер(?:а|ы|ов)?|перевозчик(?:а|и|ов)?|драйвер(?:а|ы|ов)?|экспедитор(?:а|ы|ов)?|человек(?:а)? (?:с (?:личным )?(?:авто|машиной|автомобилем)|за рул[её]м))›";
// Adjectives (and a few adverbs) may stand between the need and the role, never a noun: "ищу работу водителя" seeks work.
const COURIER_ADJ = "(?:[\\p{L}-]+(?:ый|ий|ой|ая|яя|ое|ее|ые|ие|ого|его|ую|юю|ых|их)|очень|срочно|сейчас|просто|тоже)";
const COURIER_ADVERB = "(?:очень|срочно|сейчас|снова|тоже|активно|давно|ещ[её]|постоянно|по-прежнему)";
const COURIER_TEAM = "(?:в (?:нашу |свою |дружную )?команду\\s)";
// The need opens its clause or follows the author ("нам", "мне", "мы") or the team: "Сыну нужен водитель" and "нам не нужен"
// are no need.
const COURIER_NEED = re(`(?:^\\s*|[,:;—–-]\\s?|‹(?:нам|мне|мы)\\s|‹${COURIER_TEAM})(?:${COURIER_ADVERB}\\s)?`
  + `(?:нужен|нужна|нужны|требуется|требуются|ищем|ищу|набираем|приглашаем|в поиске|в поисках)\\s${COURIER_TEAM}?`
  + `(?:${COURIER_ADJ},?\\s){0,3}${COURIER_ROLE}`);
// Road romance and a dismissal of money: the bait sells the trip, not the job. Two distinct kinds are needed. The last kind
// (money) carries its own negation; the others do not count when their clause negates them before the cue ("смотрит на дорогу,
// а не на закаты", "не будет любоваться рассветами"), except "не только".
const COURIER_ALLURE = [
  re("‹рассвет"),
  re("‹закат"),
  re("‹пейзаж|‹красот\\p{L}* (?:природы|дорог|мира)›|‹виды за окном›"),
  re("‹(?:чувств\\p{L}*|ценит\\p{L}*|ценящ\\p{L}*|видит|видеть) (?:\\p{L}+ )?прекрасн|‹прекрасное›"),
  re("‹романтик\\p{L}* (?:дорог|пут|трасс)|‹душ\\p{L}* путешественник|‹свобод\\p{L}*(?!\\p{L})(?!\\s(?:график|графика|графиком|режим|режимом)›)|‹приключени|‹дорог\\p{L}* (?:зов|манит)|‹(?:любит|любишь|любящ\\p{L}*) (?:дорогу|путешеств|трассу)|‹новые (?:города|места)›"),
];
const COURIER_MONEY = re("‹цифр\\p{L}* на сч[её]т|‹(?:деньги|доход|заработок) (?:это |[—–-] )?не главное›|‹не (?:только )?в деньгах›|‹какая (?:\\p{L}+ ){0,2}?крипт|‹(?:зачем|нафиг|нахрен) (?:\\p{L}+ ){0,2}?крипт|‹(?:забудь|забудьте|хватит|брось|бросай)\\p{L}* (?:\\p{L}+ )?(?:крипт|бирж|трейд|офис)|‹(?:сидеть|торчать) в офисе›|‹истинн\\p{L}* ценност");
// "не"/"ни" up to two words (and one list item) before the cue, or "а не" anywhere before it in the clause; "не … ни" is a
// double negation ("чтобы не пропускать ни одного рассвета") and "не только" negates nothing.
const COURIER_NEGATED = re("(?:‹(?:не(?! только›)|ни)\\s(?:[\\p{L}-]+\\s){0,2}(?:[\\p{L}-]+\\s(?:и|или)\\s)?$|‹а не›)");
const DOUBLE_NEGATION = re("‹не›(?:\\s[\\p{L}-]+){0,3}\\sни›");
const COURIER_CLAUSES = /[,;:—–.!?\n]|\s-\s/u;
function allureKinds(text: string): number {
  const clauses = text.split(COURIER_CLAUSES);
  return COURIER_ALLURE.filter((cue) => clauses.some((clause) => {
    const found = cue.exec(clause);
    if (found === null) return false;
    const before = clause.slice(0, found.index);
    return !COURIER_NEGATED.test(before) || DOUBLE_NEGATION.test(before);
  })).length + (COURIER_MONEY.test(text) ? 1 : 0);
}
// What the driver is for, where or for whom, and who employs them: a real hire, a member's trip or a job ad.
// A count or a range in digits or words ("на две недели", "на трое суток", "на 2-3 дня"); "полдня" is its own word.
const COUNT = "(?:пару|несколько|один|одн[уа]|два|две|три|четыре|пять|шесть|семь|восемь|девять|десять|полтора|полторы|двое|трое|четверо|пятеро)";
const MONTH = "(?:январ|феврал|март|апрел|ма[йея]›|июн|июл|август|сентябр|октябр|ноябр|декабр)";
const COURIER_CONCRETE = any(
  "‹категори\\p{L}*\\s[a-eавсде]{1,3}›|‹кат\\.?\\s?[a-eавсде]{1,2}›|‹права (?:кат|категор)",
  "‹(?:фур(?:а|у|ы|ой|е|ах)|грузовик|газел|тягач|автобус|микроавтобус|такси|таксо|эвакуатор|самосвал|манипулятор|спецтехник|погрузчик|камаз|минивэн|катафалк|дальнобой|кемпер|автодом|дом\\p{L}* на кол[её]сах)",
  // An employer by its legal form or name ("ООО", "компания «Вектор»"); "в дружную компанию" names nobody.
  "‹(?:ооо|ип|оао|зао|ао)›|‹компани\\p{L}*\\s?[«\"“]|‹(?:логистик|склад|магазин|ресторан|служб\\p{L}* доставки)",
  "\\+?\\d(?:[\\s()-]?\\d){9,13}",
  `‹\\d{1,2}\\s?${MONTH}|‹\\d{1,2}:\\d{2}›|‹в \\d{1,2} (?:утра|вечера|ночи|час)|‹на (?:(?:\\d+|${COUNT})(?:\\s?[-–—]\\s?(?:\\d+|${COUNT}))? )?(?:час|дн[яей]|день|ден[её]к|недел|месяц|сутки|суток)|‹на пол(?:часа|дня|суток|недели|месяца)›`,
  "‹(?:свадьб|переезд|похорон|юбиле|выпускн|экскурси|трансфер|корпоратив|мероприяти|праздник|рыбалк|аэропорт|вокзал|лагер|школ|садик|инструктор|фотосесси|фотосет|фототур|фотопрогулк|(?:фото|видео)?съ[её]м(?:к|ок)|фотограф|(?:по)?сним(?:ать|аю|аем|у|ем)›|палатк|бензин\\p{L}* пополам›|девичник|мальчишник|вечеринк|банкет|дач(?:а|у|е|и|ей)›)",
  "‹(?:отвезти|отвез[её]т|в[её]з|везл[аи]|возил\\p{L}*|свозить|свозит|довезти|довез[её]т|подвезти|подвез[её]т|встретить|забрать|заберёт|заберет|покатать|покатает|прокатить|прокатит|возить|возит|катать|катает)\\s(?:\\p{L}+\\s)?(?:нас|меня|е[её]|его|детей|ребенка|ребёнка|гостей|семью|родителей|маму|папу|бабушку|дедушку|жену|мужа|туристов|группу)›",
  // The author's own trip and a referral asked of the chat: the bait never asks for one.
  "‹(?:хотим|хочу|хотели|мечтаем|мечтаю|планируем|собираемся|поедем|едем|летим|путешествуем|путешествую)›",
  "‹(?:посоветуйте|посоветуете|подскажите|порекомендуйте|кто может посоветовать)›",
  // The author does not drive ("Сами не водим"), an overnight trip to the mountains, or a job ad's schedule and pay.
  "‹(?:сами|сам|сама) (?:\\p{L}+ )?не (?:водим|вожу|водит|ездим|умеем|умею)›", "‹с ноч[её]вкой›|‹в горы›",
  "‹график \\d\\s?/\\s?\\d|‹сдельн|‹(?:хорош|высок|стабильн|бел|достойн)\\p{L}* (?:зарплат|заработн)",
  // A member's own trip shared with a companion ("водитель-напарник для автопутешествия, расходы пополам", "на нашу экспедицию,
  // оплата бензина наша"), a sober driver home, or a volunteer for a charity.
  // Only with the member's own trip ("на нашу экспедицию"): the bait sells "путешествия" and "экспедицию за мечтой" too.
  "‹автопутешестви|‹(?:на|в) (?:нашу|свою|мою) экспедици|‹расходы (?:\\p{L}+ )?пополам›|‹оплат\\p{L}* бензин|‹бензин\\p{L}* (?:наш|за нами|оплачива)",
  "‹трезв|‹на обратн\\p{L}* (?:дорог|пут)|‹волонт[её]р|‹фонд(?:а|у|ом|е)?›|‹благотвор",
);
// In the need's own sentence only, since the bait's copy uses them too ("Сегодня ты встречаешь рассветы, а завтра…", "Каждая
// поездка — это рассветы", "Если хочется встречать рассветы — это к нам"): a day, a month, a trip, a guide or a wish.
const COURIER_NEED_CONCRETE = any("‹(?:завтра|сегодня|послезавтра|вчера|понедельник|вторник|сред[уы]›|четверг|пятниц|суббот|воскресень|выходн)",
  `‹(?:в|во|с|до) ${MONTH}`, "‹(?:(?:тур|авто)?поездк|турпох|маршрут|гид›|гида›|гидом›|тур›|тура›|туре›|туром›|хотелось|хочется)");
// A place by name after a preposition, in the raw text ("на Байкал", "по Алтаю", "в Карелию", "над Сулаком"): the bait names
// none. Messengers are no place ("пиши в Телеграм", "в ЛС").
const PLACE_NAMED = /(?<![\p{L}\p{N}])(?:на|в|во|по|до|через|из|под|над|у|к|за|около|возле|вокруг)\s+(?!(?:Вы|Вас|Вам|Ваш\p{L}*|Вами|Телег\p{L}*|Вотсап\p{L}*|Ватсап\p{L}*|Вайбер\p{L}*|Инст\p{L}*|Контакт\p{L}*|Директ\p{L}*|Личк\p{L}*|Личн\p{L}*|Команд\p{L}*)(?![\p{L}]))[А-ЯЁ][а-яё]+/u;
// A member asking about the paste: "Что это вообще значит?", "Кто знает, что за контора?", "Это реально работа?". The bait's own
// rhetorical questions ("Какая может быть крипта, дружище?", "Надоел офис?", "Ты с нами?") ask none of these.
// "что такое"/"что за" after "знает", "понимаешь", "узнать" or "неважно" is the bait's own copy ("Тот, кто знает, что такое
// настоящая свобода", "Хочешь узнать, что такое свобода?").
// …unless a "не" asks it ("Не знаешь, что за контора?").
const NOT_ASKED = "(?<!(?<!‹не\\s)‹(?:знает|знаешь|знают|понимает|понимаешь|понимают|узнать|узнаешь|узнаете|помнит|помнишь|неважно|важно|покажем|расскажем),?\\s)";
const MEMBER_ASKS = any(`${NOT_ASKED}‹что (?:это|за|значит|такое)›`, "‹что (?:думаете|скажете)›",
  "‹как вам (?:\\p{L}+ )?(?:такое|это|подобное)›",
  "‹кто(?:-(?:нибудь|то))? (?:знает|понял|сталкивал\\p{L}*|получал|пишет|это|такие|их)›", "‹кто (?:\\p{L}+ )?такое›",
  "‹кто-нибудь›(?! (?:из (?:вас|нас) )?(?:готов|хочет|желает|с нами)›)", "‹это (?:\\p{L}+ )?(?:реально|нормально|правда|развод|законно|легально|серь[её]зно)›", "‹(?:правда|серь[её]зно|реально)\\s?\\?",
  "‹(?:куда|кому) (?:жаловаться|писать|сообщить)›", "‹(?:зачем|почему|откуда) (?:им|они|это|такое|эти|этот)›", "‹(?:как|что) (?:думаете|считаете)›",
  "‹(?:стоит ли|реально ли|не знаете|подскаж|посовету)", // Only a pronoun that closes the question: "Вы видели такие закаты?" is the bait's own rhetoric.
  "‹(?:видели|встречали|сталкивались|получали) (?:\\p{L}+ )?(?:такое|это|подобное)(?=\\s*(?:[?!.,…]|$))",
  "‹(?:такое|подобное) (?:\\p{L}+ )?(?:видели|встречали|получали)›",
  // "Кому-то ещё приходило?", "У кого-то было такое?": a member asks the chat whether others got the paste.
  "‹кому-(?:то|нибудь) (?:ещ[её] |тоже )?(?:приходил|писал|присылал|пришл)", "‹у кого-(?:то|нибудь) (?:\\p{L}+ )?(?:было|такое)›");
// After the need, a question about the cargo, the pay or who falls for it reacts to the paste ("Что везти-то?", "Кто на такое
// ведётся?", "Сколько за это дают?", "Платят хоть?"), unless it asks the reader ("Сколько тебе платят в офисе?" opens the bait).
const ASKS_AFTER = any("‹(?:везти|везут|возить|везу|повезу)›", "‹(?:по)?вед(?:[её]тся|утся)›",
  "‹сколько (?:\\p{L}+ )?(?:плат|дают|получа)|‹сколько за это›|‹(?:платят|платит|заплатят)›|‹(?:зарплат|оплат)\\p{L}*|‹по деньгам›");
// The bait calls its reader "ты" ("дружище"); a member asking the chat says "вы" ("Вы знаете, сколько за это платят?").
const ASKS_READER = any("‹(?:ты|тебе|тебя|тобой|твой|твоей|твоя|твою|твоё|твое|твоём|твоем|твоего|твоих|твои)›", "‹сколько можно›");
// A lead that scorns the paste ("Опять этот бред: …", "Что за странные объявления: …"): a scorn word anywhere; "опять", "снова"
// or "очередной" with a demonstrative or a sender before a colon ("Снова в пути: …" is the bait's); a sentence that opens with
// "что за", "что это" or "это что", asked or not ("Что за фигня", "Это что вообще").
const COURIER_SCORN = any("‹(?:бред|дичь|хрень|херн|жесть|ерунд|чушь|треш|кринж|фигн|маразм|ерес|лохотрон|подозрительн|мутн(?:ая|ый|ое|ые|ой|ую)›|ловушк|скам›|скамер)",
  "(?:^|[.!?\\n])[^.!?\\n:]{0,40}‹(?:опять|снова|очередн\\p{L}*)›[^.!?\\n:]{0,40}‹(?:этот|эта|это|эти|такое|такие|они|он|кто-то|пишут|прислали|рассылают)›[^.!?\\n:]{0,40}:",
  `(?:^|[.!?\\n])[^.!?\\n:]{0,40}${NOT_ASKED}‹что (?:за|такое)›[^.!?\\n:]{0,40}:`,
  "(?:^|[.!?\\n])\\s*(?:(?:ну|а|и|блин|ох|так|ребят|ребята|народ|люди|слушайте|админ\\p{L}*),?\\s)?(?:что (?:за|это|такое)|это что)›(?!-)");
// Talk about the bait rather than the bait: who it recruits, that it is spam or a crime, a warning, a joke about it, or a paste
// someone received or copied.
const COURIER_TALK = any("‹(?:нарко|кладмен|криминал|полици|мвд|уголовк|стать(?:я|и|ю)›|сажают|посадят|колони|реклам|спам|бот(?:ы|ов)?›|лол›|ахах|хаха|ха-ха|ржу›|ору›)",
  "‹будь(?:те)? (?:внимательн|бдительн|аккуратн|осторожн|начеку›)", "‹(?:вот )?(?:такое|что|это) (?:\\p{L}+ )?(?:пишут|присылают|рассылают|кидают|постят|приход(?:ит|ят|ило)|пришл[оаи]|прислали)›",
  "‹(?:пишут|рассылают|присылают|шлют|кидают|спамят) (?:\\p{L}+ )?(?:в личк|в лс›|всем›)",
  "‹(?:такие|такого|таких|подобн\\p{L}*|этот|эти) (?:\\p{L}+ )?(?:пост|сообщени|объявлени|текст)",
  "‹(?:скинул\\p{L}*|переслал\\p{L}*|кинул\\p{L}*|прислал\\p{L}*|написал\\p{L}*|пишут|пришл[оаи]|пришел|получил\\p{L}*)\\s?:",
  // A relay verb before the colon that pastes it, up to two words after it ("в чатах рассылают: …", "Опять постят: …", "В группы кидают такое: …").
  "‹(?:рассыла(?:ют|ет|ется|ются|л\\p{L}*)|присыла(?:ют|ет|л\\p{L}*)|кида(?:ют|ет|л\\p{L}*)|скидыва(?:ют|ет|л\\p{L}*)|пост(?:ят|ит|ил\\p{L}*)|шлют|распространя(?:ют|ет|л\\p{L}*)|спам(?:ят|ит|ил\\p{L}*)|публику(?:ют|ет)|выкладыва(?:ют|ет|л\\p{L}*))›(?:\\s[\\p{L}-]+){0,2}\\s?:",
  "‹из (?:соседнего|другого|того|какого-то|одного) (?:чата|канала|паблика)›|‹скопировал\\p{L}*");
// A lead before the first need is talk about the paste when it alerts, relays or receives ("Внимание, родители!", "Пришло в личку
// —", "Получила такое сообщение —", "Скрин из лички:", "Смотрите что пришло"), and so is a line or sentence before it that opens on
// no greeting, header or dismissal and carries no allure of its own ("Я в шоке."): the bait opens on the need, a greeting
// ("Доброго времени суток!", "Всем привет!"), a header ("Срочно!", "Вакансия:"), a rhetorical question or its own allure and money
// dismissal ("Какая может быть крипта, дружище?", "Деньги — не главное, дружище.", "Крипта? Забудь, дружище.", "Сколько тебе платят
// в офисе? Копейки.").
// Receiving the paste counts in a question too, with a word that points at it ("Вам тоже пришло?", "Тебе тоже скинули?",
// "Получали такое сообщение?"); the bait asks "Устал от сообщений начальника?" or "Не пришло ли время сменить работу?".
const LEAD_RECEIPT = any("‹(?:приход|пришл|прислал|присылал|получил|получал|скинул|кинул|подкинул|отправил(?:а|и)?›|пишут›|прилетел|сообщени|в личк|в лс›)");
// Showing, finding or relaying it only outside a question: the bait asks "Ещё не нашёл работу мечты?".
// …or a "вы" or the chat ("Вам пришло?", "Кому пришло?", "Получали?"): the bait only ever speaks to "ты".
const LEAD_POINTS = re("‹(?:тоже|ещ[её]|такое|такие|такую|это|подобное|вам|вас|кому|кого|кто|получали|прислали|скинули|присылали)›");
const LEAD_ALERT = any("‹(?:предложил(?:и|а)?›|смотрите|гляньте|зацените|полюбуйтесь|цитат|в тг›|в телег|написал|показал|нашл|наш[её]л›|увидел|ход(?:ит|ят|ило)›|гуля(?:ет|ют|ло)›|вот (?:такое|это|что)›)",
  "‹(?:наткнул|попал(?:ось|ся|ась|ось)›|видел(?:а|и)?›|вижу›|встретил(?:а|и)? в›|распространя|крутит(?:ся|ь)›|по чатам›|из (?:чата|группы|канала)›)",
  "‹(?:держите|обсудим|обсуждаем)›|‹вот\\s?:");
// Anywhere, also after the paste ("Родители, проверьте телефоны детей!", "⚠️ Внимание ⚠️"); the bait addresses none of them.
// "Внимание, вакансия!" is the bait's own header.
const PASTE_ALERT = any("‹(?:внимани(?!\\p{L}*[,!:]*\\s*ваканс)|родител|подрост|дет(?:и|ей|ям|ьми)›|ребён|ребен|сын(?:у|а|ом)?›|доч(?:ь|ке|ка|ери|ерью)›|скрин|переписк|пересла|провер(?:яй|ьте|ить)|шок|ужас|кошмар|капец)");
const LEAD_ENDS = /(?<=[.!?\n:…])/u;
// A short line that opens on a greeting, an address, a header or the bait's dismissal; the first word is read, so nothing backtracks.
// A greeting may run on when it exclaims ("Добрый день, уважаемые участники чата!", but not "Всем привет, мне тут такое
// предложили:"); an address or header is a short line.
const LEAD_GREETS = re("^\\s*(?:всем|привет|приветству|здравств|добр|хорош(?:его|ей|их)›|хей›|хай›|салют|хелло|салам|ассалам|йоу›|hello|hi›|hey›)");
const LEAD_OPENS = re("^\\s*(?:нов(?:ая|ые)›|друзья›|друг›|ребят|народ›|бро›|дружище|дорог(?:ие|ой|ая)›|уважаем|коллеги|братья|братан|пацаны|господа|ваканс|работа›|подработк|срочн|отличн|новост|надоел|устал|рутин|забудь|хватит|брос|копейк|водител|курьер)");
// Up to four words, without sarcasm ("Работа курьером, ага."): a longer line is talk ("Народ, вот такое ходит по чатам.").
const LEAD_SARCASM = re("‹(?:ага|угу|ну-ну|конечно|щас|ну да|да-да|да уж|блин)›");
function leadOpens(segment: string): boolean {
  const short = segment.trim().split(/\s+/u).length <= 4;
  return !LEAD_SARCASM.test(segment) && (LEAD_GREETS.test(segment) && (short || /!\s*$/u.test(segment)) || short && LEAD_OPENS.test(segment));
}
// The bait's own statement voice, at any length: a dismissal of crypto, money or work ("Крипта — это прошлое.", "Крипта уже не
// то.", "Трейдинг — не твоё.", "Офис — это скучно.", "Это не жизнь.", "Деньги — это не всё.", "Крипта подождёт.", "Не про крипту."),
// an address ("дружище", "бро") or a job header ("Есть работа.", "Есть интересное предложение.", "Высокий доход.", "Свободный
// график.", "Внимание, вакансия!"). A receipt or a relay in the same line still makes it talk, and a vacancy counts only as a
// bare header line ("Подозрительная вакансия:" is a member's warning).
const LEAD_VOICE = any("‹(?:дружище|бро|братан|братишка)›",
  "‹не тво(?:[её]|и|я)›|‹это прошлое›|‹прошлый век›|‹уже не то›|‹подожд[её]т›|‹не жизнь›|‹не (?:вс[её]|главное)›|‹скучн|‹отстой›(?!,? а не›)|‹для лохов›",
  "‹не про (?:крипт|бирж|трейд|деньг|работ|офис)",
  "^\\s*есть (?:\\p{L}+ )?(?:работа|предложени|ваканси|тема)|^\\s*(?:высок|хорош|стабильн|достойн)\\p{L}* (?:доход|заработ)|^\\s*свободн\\p{L}* график",
  "^\\s*(?:(?:топ|нов(?:ая|ые)|срочн(?:ая|ые)|горяч(?:ая|ие)|внимание)[,!:]?\\s*)?ваканси[яи][!.:]?\\s*$");
function leadsAboutPaste(lead: string): boolean {
  return lead.split(LEAD_ENDS).some((segment) => /\?\s*$/u.test(segment) ? LEAD_RECEIPT.test(segment) && LEAD_POINTS.test(segment)
    : LEAD_RECEIPT.test(segment) || LEAD_ALERT.test(segment)
    || /[.!:…\n]\s*$/u.test(segment) && /\p{L}/u.test(segment) && !leadOpens(segment) && allureKinds(segment) === 0
      && (LEAD_SARCASM.test(segment) || !LEAD_VOICE.test(segment)));
}
// After the bait's last line, a member's receipt or reaction ("Мне пришло сегодня.", "Жене написали.", "Забанил отправителя.",
// "Офигеть.") is talk about the paste unless it is the bait's own call to write ("Пиши в личку", "Кому интересно — в лс"); a bare
// "в лс" is the bait's pointer, not a receipt. A question is a member asking only when it asks the chat about the paste ("Что
// делать?", "Кто рассылает?", "Знакомо?", "Откуда у них мой номер?", "Вам тоже?"): the bait closes on its own questions ("Есть
// желающие?", "Кто со мной?", "Ты с нами?", "Готов?").
const TRAIL_TALK = any("‹(?:приход(?:ит|ят|ило|или)|пришл(?:о|а|и)|пришел|пришёл|прислал\\p{L}*|присылал\\p{L}*|прилетел\\p{L}*|скинул\\p{L}*|кинул\\p{L}*|подкинул\\p{L}*|получил\\p{L}*|получал\\p{L}*|написал\\p{L}*|переслал\\p{L}*|отправил(?:а|и)?|пишут)›",
  "‹(?:за)?банил|‹забан|‹(?:за)?блокир|‹заблочи|‹отправител|‹(?:аккуратн|осторожн)ее›|‹удали(?:л|ла|ли|те)?›|‹офиге|‹обалде|‹жуть›|‹мда›|‹ну и ну›|‹мне тоже›");
const BAIT_CTA = any("‹(?:на)?пиш(?:и|ите)›|‹отпиш|‹стучи|‹обращай|‹подробн|‹детал|‹вопрос|‹жд(?:у|[её]м)›|‹отправ(?:ь|ьте)›|‹интерес|‹заинтересова|‹залета|‹скинь|‹отклик|‹связь›|‹услови");
const TRAIL_ASKS = any("‹что делать›|‹кто (?:\\p{L}+ )?(?:рассылает|пишет|присылает|шл[её]т|спамит)›|‹знакомо›|‹откуда (?:у них|они|это)|‹(?:вы|вам|вас|ваш\\p{L}*)›");
const BAIT_CLOSER = any("‹(?:готов\\p{L}*|хочешь|интересно|интересует|заинтересова\\p{L}*|согласен|в деле|с нами|поехали|вперед|вперёд)›",
  "\\p{L}{2,}(?:ешь|[её]шь|ишь)›");
function trailsAboutPaste(part: string): boolean {
  if (isQuestion(part)) return (MEMBER_ASKS.test(part) || TRAIL_ASKS.test(part)) && !ASKS_READER.test(part) && !BAIT_CLOSER.test(part);
  return TRAIL_TALK.test(part) && !BAIT_CTA.test(part);
}
function lastBaitLine(parts: string[]): number {
  for (let i = parts.length - 1; i >= 0; i--) {
    const part = parts[i]!;
    if (COURIER_NEED.test(part) || COURIER_MONEY.test(part) || COURIER_ALLURE.some((cue) => cue.test(part))) return i;
  }
  return -1;
}
// Laughter or an eye-roll at the paste (normalization drops emoji, so the raw text is read).
const LAUGHS = /[😂🤣🙄🤡😅]/u;
// A reply to another member asking about drivers or work is a requested answer.
const DRIVER_TOPIC = any("‹(?:водител|водил[аы]›|курьер|перевоз|драйвер|экспедитор|подраб|работ)");
function courierRecruitment(message: ModerationMessage, raw: string, text: string): boolean {
  if (raw.length > COURIER_LENGTH || /^\s*@/u.test(raw) || ADDRESSED.test(text)) return false;
  const parts = sentences(text);
  const needs = parts.filter((part) => !isQuestion(part) && COURIER_NEED.test(part));
  if (!needs.length || allureKinds(text) < 2) return false;
  const firstNeed = parts.indexOf(needs[0]!);
  const needAt = COURIER_NEED.exec(needs[0]!)!.index;
  const needLead = needs[0]!.slice(0, needAt) + /^\s*[:…]?/u.exec(needs[0]!.slice(needAt))![0];
  if (leadsAboutPaste(parts.slice(0, firstNeed).join("") + needLead)) return false;
  if (parts.slice(lastBaitLine(parts) + 1).some(trailsAboutPaste)) return false;
  if (parts.some((part, i) => isQuestion(part) && (MEMBER_ASKS.test(part)
    || i > firstNeed && ASKS_AFTER.test(part) && !ASKS_READER.test(part)))) return false;
  if (COURIER_CONCRETE.test(text) || needs.some((part) => COURIER_NEED_CONCRETE.test(part)) || PLACE_NAMED.test(raw)
    || COURIER_TALK.test(text) || PASTE_ALERT.test(text) || COURIER_SCORN.test(text) || LAUGHS.test(raw) || seeksWork(text) || ownJob(text)) return false;
  return !answersRequest(message, (source) => DRIVER_TOPIC.test(source));
}

// --- #777 crew recruitment: a greeting to the chat, a crew of two or more and a flat, inflated pay per head. ---
// "Привет всем,сегодня мне нужно помочь собрать вещи для переезда. нужно 3-4 человека,оплачу по 5200.есть кто свободен и
// поможет ?" (kept at 0.61–0.78): the courier-dropper bait dressed as an errand. A member's real request names where, when or
// what ("ул. Ленина, 5 этаж", "в субботу к 10:00", "диван и шкаф"), a phone or a handle, and pays what the task is worth.
export const CREW_LENGTH = 300;
// ponytail: a flat band; the bait pays 4600–5600 a head, a real helper for a few hours far less and a real job (a renovation,
// weeks of work) far more. Move it if the bait's amounts move.
export const CREW_MIN_PAY = 4000;
export const CREW_MAX_PAY = 10000;
const CREW_GREETING = re("^(?:[\\p{L}]+[\\s,!]+){0,2}?(?:привет\\p{L}*|здравств\\p{L}*|добр\\p{L}* (?:утр\\p{L}*|день|дня|вечер\\p{L}*)|доброго времени суток)›");
// "нужно 3-4 человека", "нужно три человека", "нужны двое", "ищу 2 парней"; not "нужно было", "не нужно", one person or room
// for a few ("машина для двух человек", "жильё на 2 человек"). "Троих" right after "ищу/ищем/нужны" or before people or help only:
// "отвезти троих детей" and "подвезти троих, оплачу" are no crew.
const CREW_NEED = re("(?<!‹не\\s)‹(?:ищу|ищем|нужны)\\s(?:двоих|троих|четверых)›(?!\\s\\p{L})|(?<!‹не\\s)‹(?:нужн[оаы]|нужен|надо|требу(?:ется|ются)|ищу|ищем)›(?!\\s(?:было|бы)›)\\s(?:[\\p{L}-]+\\s){0,3}?"
  + "(?<!‹(?:на|для)\\s)(?:(?:(?<!\\d)(?:[2-9]|1\\d)(?:\\s?[-–—]\\s?\\d{1,2})?|‹(?:двух|тр[её]х|четыр[её]х|два|две|три|четыре|пять)(?:\\s?[-–—]\\s?\\p{L}+)?)\\s(?:человек\\p{L}*|чел›|парн\\p{L}*|парен\\p{L}*|девуш\\p{L}*|помощник\\p{L}*|грузчик\\p{L}*)|(?:двое|трое|четверо|пятеро|пару человек|несколько человек)›"
  + "|(?:двоих|троих|четверых)\\s(?:человек|парн|парен|девуш|ребят|мужчин|мужик|помощник|грузчик|помо))");
// A flat amount per head the author pays: "оплачу по 5200", "плачу по 5 тысяч", "оплачу каждому по 5000", "заплачу 5000 на
// человека". A cost split ("аренда по 5000 с человека", "скидываемся по 5000", "билет по 4500 на человека") has no payer.
// "к" thousands only right after the number ("5к"), so "по 500 к концу дня" stays 500; "5,5 тыс" is 5,500; "5 т.р." and "5тр" are 5,000.
// Roubles only: the band means nothing in тенге, сум or dollars, so another currency after the amount ends the match (CREW_FOREIGN).
const CREW_AMOUNT = `(\\d{1,3}(?:[ .,]\\d{3})+|\\d{1,6}(?:[.,]\\d)?)(?!\\d)(\\s?тыс\\p{L}*|к›|k›|\\s?т\\.\\s?р›\\.?|\\s?тр›)?(?:\\s?(?:₽|руб\\p{L}*|р\\.|р›))?`;
const CREW_FOREIGN = re(`^\\.?\\s?${CUR}`);
// Singular only: "платим/оплатим по 5000 с человека" is a group splitting a cost. "Не оплачу по 5000" and "Оплачу не по 5000" offer nothing;
// "оплачу не обижу по 5000" and "оплачу не меньше 5000 каждому" do.
const CREW_PAYS = "(?<!‹не\\s)‹(?:плачу|заплачу|оплачу|оплачиваю|выплачу)\\s(?:(?!не\\s(?:по›|\\d))[\\p{L}-]+\\s){0,2}?";
const CREW_PAY = re(`${CREW_PAYS}по\\s${CREW_AMOUNT}|${CREW_PAYS}${CREW_AMOUNT}\\s(?:каждому|на (?:человека|каждого|брата))›`, "giu");
// The pay is offered, not asked about: its own clause ends in no "?" ("по 4000 на человека нормально будет?"), while the bait's
// "оплачу по 4800, есть кто?", "оплачу по 5200 кто свободен?" and "оплачу по 5200 есть желающие?" ask for people
// ("есть желающие на такую сумму?" and "вряд ли есть желающие?" weigh the pay).
// A "кто" after "тем/тому/всем" is a relative clause, not a new one ("плачу по 4000 тем кто придёт пораньше?").
const CREW_PAY_ASKED = re("^(?!\\s?(?:есть\\sжелающ\\p{L}*|(?:желающ|свободн)\\p{L}*\\sесть)\\s?\\?)(?:(?!(?<!‹(?:тем|тому|той|тех|всем|те|тот)\\s)‹кто›)[^,;.!?\\n])*\\?");
// Money collected from each person, or paid for something ("за билет", "за лодку", "за смену", "за 8 часов", "за выезд"), a fee,
// or an entry is a shared cost or a wage, not a flat payout a head. Pay for the help, the move, the head or a vague "пару часов"
// stays the bait's own ("за вашу помощь", "за труды", "за переезд", "за каждого", "за пару часов").
const CREW_SPLIT = re("‹с (?:человека|каждого|носа|рыла)›|‹(?:взнос|вход|проживан|аренд|участи[ея]›)|‹за\\s(?!(?:\\p{L}+\\s)?(?:помощ\\p{L}*|работу|труд\\p{L}*|переезд\\p{L}*"
  + "|уборк\\p{L}*|погрузк\\p{L}*|разгрузк\\p{L}*|человека|каждого|голову|(?:пару|несколько) час\\p{L}*)›)");
// A cost the payer covers, as the verb's own object before the amount ("оплачу билеты по 5000", "оплачу каждому билет по 5000",
// "оплачу такси каждому по 4000", "оплачу билеты 5000 каждому"), is no pay for the help. Travel on top of the pay is the bait's:
// after the amount ("оплачу по 5200 + проезд"), after a preposition ("оплачу с проездом по 5200") or joined ("оплачу дорогу и по 5200").
const CREW_COST = re("^\\p{L}+\\s(?:(?:каждому|всем|вам)\\s)?(?:авиа)?(?:билет|проезд|перел[её]т|такси|бензин|путёвк|путевк|дорог[уиа]›)\\p{L}*\\s"
  + "(?:(?:каждому|всем|вам)\\s)?(?:по\\s|\\d)");
// A rate per shift, day or hour is a job's wage ("по 5000 каждому в день", "в рабочий день", "каждый день", "по 5000/день",
// "ежедневно", "на 8 часов"), not "в конце дня" or "в течение часа".
const CREW_PERIOD = re("‹(?:(?:в|на)\\s(?:\\d{1,2}(?:\\s?[-–]\\s?\\d{1,2})?\\s|(?:рабоч|будн|кажд|целы|полн)\\p{L}*\\s)?|кажд\\p{L}*\\s)(?:смен\\p{L}*|вечер|день|дн[яеи]\\p{L}*|час\\p{L}*|сутки|суток|недел\\p{L}*|месяц\\p{L}*)›"
  + "|/\\s?(?:день|дн|час|смен|сут|нед|мес)|‹(?:ежедневн|еженедельн|ежемесячн|посуточн|почасов)");
const CREW_RUB = re("^(?:руб\\p{L}*|р›|₽)\\.?\\s?");
// A shift anywhere after the pay is a job's wage ("по 5000. Смена 12 часов", "Смена: 12 часов", "Смена двенадцать часов", "Смены по
// будням", "Рабочий день 12 часов", "Сменный график", "График 2/2", "по 5000, за смену", "Оплата каждый день", "по 5 т.р. Выплата
// ежедневно"). Six hours or more is a shift too ("Работа 12 часов", "12 часов смена", "Двенадцатичасовая смена"), while the bait's
// quick job is not ("Работы на 2 часа", "Справимся за час", "2 смены", "Оплата за день", "2 часа, сменная одежда", "каждому день в день").
// Six to twelve in words, "-и" also joining "-часовой" ("двенадцатичасовая"), so "семьи" or "шестерым" is no number.
const HOURS_WORD = "(?:‹(?:шест|сем|девят|десят|одиннадцат|двенадцат)[ьи]|‹вос(?:емь|ьми))";
const LONG_HOURS = `(?:(?<!\\d\\s?[-–—]\\s?)(?<!\\d)(?:[6-9]|1\\d|2[0-4])(?:\\s?[-–—]\\s?\\d{1,2})?|${HOURS_WORD})\\s?[-–]?\\s?(?:час\\p{L}*|ч›)`;
const WORK_HOURS = `(?:${LONG_HOURS.replace("|ч›", "")}|(?<!\\d)(?:(?:[6-9]|1\\d|2[0-4])\\s?[-–—]\\s?\\d{1,2}|24)\\s?ч›)`;
// Daily, weekly or monthly pay, said with a pay word ("Оплата каждый день", "Еженедельные выплаты", "ЗП каждую неделю"), not "Каждый день новые
// заказы", nor a pay line followed by one: the words between stay on one line and name no orders after it.
const CREW_PAID = "(?:оплат|оплач|выплат|выплач|выдач|заплачу›|расплач|получк|расч[её]т|деньг|зарплат|зп|з/п|плат(?:им|ит|ят)›|плачу›)";
// How or how reliably it is paid ("наличными", "на карту", "СБП", "сразу", "стабильно", "вовремя", "плюс премия").
const PAY_HOW = "(?:налич|нал(?:ом)?›|безнал|к[эе]ш(?:ем)?›|сразу›|чистыми›|деньгами›|перев|карт|сбп›|аванс|официальн|стабильн|вовремя›|гарантир|всегда›|строго›|плюс›|прем|после›)";
const CREW_EVERY = "(?:кажд(?:ый|ую|ой|ого|ом)\\s(?:(?:рабоч|отработ)\\p{L}*\\s)?(?:день|дн[яе]|недел|месяц)|еженедельн|ежемесячн)";
// Orders straight after the period or pay word ("Каждый день заказы", "Каждый день с заказами", "Каждый день оплачиваемые заказы"),
// not a cut of them ("Оплата каждую неделю с заказов").
const ORDERS_NEXT = "\\s(?:с\\sзаказами›|заказ(?!чи))";
// Orders are the bait's news, named by its shape: new orders, orders described in the nominative or counted as many, orders that are
// there or keep coming, or orders right after the period ("новые заказы", "срочные заказы", "новые заказчики", "куча заказов", "есть
// заказы", "Заказы каждый день", "заказов много", "Каждый день заказы", "новые объекты", "новые подработки"). Any other order, site,
// client or job is the work itself ("сбор заказов", "сборка заказов каждый день", "доставка срочных заказов", "работа с постоянными
// заказчиками", "работа на новом объекте", "Новая вакансия", "подработка на складе"), and so is a "не" after it ("новых клиентов не
// ищем").
// A described or recurring order is news only when it ends its clause or a predicate or another description follows ("срочные
// заказы", "Заказы каждый день, пишите", "заказы всегда есть", "свежие заказы ждут", "заказы каждый день новые", "хорошие заказы и
// адекватные люди"), not when the work on it follows ("срочные заказы доставляем", "заказы каждый день собираем на складе", "заказы
// всегда готовы к выдаче", "горячие заказы и напитки развозить", "крупные заказы постоянным клиентам").
const CLAUSE_END = "(?=\\p{L}*(?:\\s?[,;:.!?…—–(\\n-]|$|\\s(?:есть›|будут›|ид[уё]т›|поступа|ждут›|(?:и\\s\\p{L}+(?:ые|ие|ая)|\\p{L}+(?:ые|(?<![нт])ие))›)))";
const ORDERS = `[^\\n.!?]*(?:(?:‹нов\\p{L}*\\sзаказ|‹(?:свеж|горяч|срочн|крупн|массов|жирн|хорош|больш|оплачиваем|постоянн|регулярн|ежедневн)\\p{L}*(?:ые|ие)\\sзаказ(?!чи)${CLAUSE_END}|‹нов(?:ые|ых)\\s(?:объект|клиент|подработ|вакан))(?!\\p{L}*\\sне›)`
  + `|‹(?:много|полно|куч|пачк|сотн|сотк|десятк|поток|вагон|тонн|море)\\p{L}*\\sзаказ|‹(?:есть|будут)\\sзаказ(?!чи)|‹заказов\\s(?:много|полно|хватает|куча|вагон|валом|море)›`
  + `|‹заказы?\\s(?:есть|будут|поступа|ид[уё]т|на\\s(?:месяц|недел|год))|‹заказы\\s(?:кажд\\p{L}*\\s\\p{L}+|(?:ежедневн|еженед|постоянн|регулярн|стабильн)\\p{L}*|всегда)${CLAUSE_END}|‹${CREW_EVERY}\\p{L}*${ORDERS_NEXT})`;
const NO_ORDERS = `(?!\\p{L}* (?:нов|есть|работ)|\\p{L}*${ORDERS_NEXT}|${ORDERS})`;
// A start ("Начало работы 9 ч", "Старт работы 10 часов", "Сбор на работу 8 часов") or a time of day ("9 часов утра") is no shift.
const START_WORD = "(?:начал[оаи]?|начин\\p{L}*|начн\\p{L}*|старт\\p{L}*|выход\\p{L}*|приступ\\p{L}*)›";
const GATHER_WORD = "(?:выезд|приезд|приход|подход|сбор›|явк)";
const TIME_OF_DAY = "(?!\\p{L}*\\s(?:утра|вечера|дня|ночи)›)";
const SHIFT_HOURS = `(?:\\d|${HOURS_WORD}›|сут(?:ки|ок)›)`;
const CREW_SHIFT = re(`‹смен[аы]\\s?[:—–-]?\\s?(?:по\\s)?(?:${SHIFT_HOURS}|(?:будн|выходн)\\p{L}*)|‹рабоч\\p{L}*\\s(?:день|смен\\p{L}*)\\s?[:—–-]?\\s?(?:(?:по\\s)?(?:${LONG_HOURS}|сут(?:ки|ок)›)|с\\s\\d)`
  // After "работ…" a bare "ч" is a clock time ("Работаем 9 ч") unless a range, 24, "на" or "по" makes it a length ("Работа 10-12 ч",
  // "Работаем по 12 ч", "Выход на работу на 12 часов"). Neither a start ("Старт работы 10 часов", "Сбор на работу 8 часов", not
  // "Сборочные работы 12 часов") nor a time of day ("Работа 9 часов утра") is one. Hours before "рабоч…" count only with a working
  // day, shift or time ("12ч рабочий день", "8 часов рабочего времени"), not "Сбор 8 часов рабочая одежда".
  + `|‹работ\\p{L}*\\s(?:на|по)\\s${LONG_HOURS}${TIME_OF_DAY}|(?<!‹${START_WORD}\\s(?:на\\s|к\\s)?|‹${GATHER_WORD}\\p{L}*\\s(?:на|к)\\s|‹(?:приход|подход)ит?[еь]?\\s)‹работ\\p{L}*\\s${WORK_HOURS}${TIME_OF_DAY}|${LONG_HOURS}\\s(?:смен[аыу]›|рабоч\\p{L}*\\s(?:день|дн[яеи]|смен|времен))|‹сменн\\p{L}*\\s(?:график|режим|работ)`
  + "|‹график\\p{L}*\\s?[:—–-]?\\s?(?:работы\\s?[:—–-]?\\s?)?\\d\\s?/\\s?\\d|‹(?:ежедневн|посменн|посуточн)|‹кажд\\p{L}*\\sсмен|‹за\\sсмен"
  + `|‹${CREW_PAID}\\p{L}* ?[:—–-]? ?(?:(?:будет|производ\\p{L}*|осуществля\\p{L}*|дела\\p{L}*|ид[её]т|в|за|по|на|через|или|руки|месте|факту|без|задерж\\p{L}*|полност\\p{L}*|только|конце|итогам|окончании|тоже|также|у|нас|${PAY_HOW}\\p{L}*) ){0,4}${CREW_EVERY}${NO_ORDERS}|‹${CREW_EVERY}\\p{L}* ${CREW_PAID}\\p{L}*${NO_ORDERS}`);
// A sentence after the pay that names the shift or how it is paid carries the pay on ("по 5 т.р. Смена на 12 часов", "по 5 тыс.
// руб. Наличными в день"). "Каждый день" or "Еженедельно" followed by a word does so only when that word says how or when it is paid
// ("Каждый день наличными", "Каждую неделю оплата", "Каждый день без задержек"), and only when the sentence names no orders: not
// for the bait's own news ("по 5 тыс. Каждый день новые заказы", "Каждый день оплата новые заказы", "Каждый день, новые заказы").
const CREW_LEAD = re("^(?!(?:кажд\\p{L}*\\s(?:день|дн\\p{L}*|недел\\p{L}*|месяц\\p{L}*)|(?:еженед|ежемес)\\p{L}*)"
  + `(?:\\s(?:и\\s|(?!и\\s))(?!(?:за|в|на|с|по|до|без|кроме|через)›|${CREW_PAID}|${PAY_HOW})\\p{L}|[.!?…]*(?:${ORDERS_NEXT}|${ORDERS})))`
  + "(?:(?:за|в|на|с)›|кажд|ежедн|еженед|ежемес|посуточ|почасов|/|смен|наличн|нал(?:ом)?›|чистыми›|деньгами›|переводом›|официальн)");
// A wage worded another way in the sentence after the pay ("по 5 т.р. Рабочий день 12 часов", "Это в день", "Работа на неделю",
// "Смена двенадцать часов", "Выход на 12 часов", "Выезд на объект 12 часов"). A few hours, a range from under six, a start or a
// date stay the bait's ("по 5к. Работы на 2 часа", "Работы на 2-6 часов", "Начало работы 9 ч", "Старт завтра 10 часов",
// "Помогите в день переезда"), but only the nouns "Начало" and "Старт" make one ("Начинаем сразу 12 часов" is a shift). Hours
// right after "работ…" are left to CREW_SHIFT ("Работаем 9 часов", not "Работаем 9 ч" or "Работа 9 часов утра"), and daily pay
// to PAID_EVERY.
const CREW_WAGE = re(`‹смен(?:[аеуы]|ой|ам\\p{L}*)›|(?<!‹работ\\p{L}*\\s(?:на\\s|по\\s)?|‹(?:начал[оа]|старт)\\s(?:\\p{L}+\\s)?)${LONG_HOURS}${TIME_OF_DAY}`
  + "|‹(?:в|на)\\s(?:(?:рабоч|будн|кажд|целы|полн)\\p{L}*\\s)?(?:день|дн[яеи]\\p{L}*|сутки|суток|недел\\p{L}*|месяц\\p{L}*)›(?!\\s\\p{L})"
  + "|/\\s?(?:день|дн|час|смен|сут|нед|мес)|‹(?:ежедневн|посуточн|почасов)");
// The sentence after the pay says it is paid daily, weekly or monthly, worded any way, with a pay word anywhere in it ("по 5 тыс.
// Зарплата выдаётся каждый день", "Каждый день рассчитываемся", "Аванс переводим каждую неделю", "Заработная плата каждую неделю",
// "Жалование каждую неделю"), and names no orders.
const CREW_ZP = re("‹з\\.\\s?пл?›(\\.?)(?=\\s?(\\p{L}*))", "giu");
const PAID_EVERY = re(`^(?!${ORDERS})(?=.*‹${CREW_EVERY})(?=.*‹(?:${CREW_PAID}|${PAY_HOW}|оклад|заработ|плат(?:[аеуы]|ой)›|жалован|чаев|доход|рас{1,2}ч(?:ит|[её]т)|вознагр|выда|получ|(?:за)?плат(?:и|ят|[её]ж)|аванс|гонорар|ставк|бабк|денеж|налич|начисл|перев(?:од|ед|ож)|перечисл|карт(?:у|ой)›|руки›))`);
// Words after a dot, past a rouble sign, read from the raw text: a word written only capitalised there starts a new sentence ("по
// 5к. Справимся за день"); anything else carries the pay clause on ("по 5 тыс. руб. без задержек за смену", all caps, an emoji
// first), so a writer who never capitalises is missed rather than a wage offer deleted.
const WORD_AFTER_DOT = /\.[^\p{L}\p{N}]*(?:[рР](?:[уУ][бБ](?:[лЛ]\p{L}*)?)?(?!\p{L})\.?[^\p{L}\p{N}]*)?(\p{L}[\p{L}\p{M}\p{Cf}]*)/gu;
const startsSentence = (raw: string, word: string) => {
  const seen = [...raw.matchAll(WORD_AFTER_DOT)].map((found) => found[1]!).filter((found) => promoText(found) === word);
  return seen.some((found) => /^\p{Lu}\p{Ll}/u.test(found)) && !seen.some((found) => /^\p{Ll}/u.test(found));
};
const crewPay = (text: string, raw: string) => [...text.matchAll(CREW_PAY)].some((match) => {
  const [number, scale] = match[1] !== undefined ? [match[1], match[2]] : [match[3]!, match[4]];
  const value = /^\d+[.,]\d$/u.test(number) ? Number(number.replace(",", ".")) : Number(number.replace(/[ .,]/gu, ""));
  // "р." may end the sentence, so its dot is no part of the clause.
  const rest = text.slice(match.index + match[0].replace(/\.$/u, "").length);
  // The words between the verb and the amount count too ("плачу в день по 5000"). An abbreviation's dot ends no clause when a
  // period or a cost follows it ("по 5 тыс. за смену", "по 5000 р. в день"), but "по 5к. Работы на 2 часа" is a new sentence.
  // Roubles after that dot are the amount's own ("по 5 тыс. руб. Кто свободен?"), not a foreign currency. A question there weighs the
  // pay only when the sentence goes on ("по 5 тыс. руб. каждому пойдёт?"); "по 5 тыс. руб. Поможете?" asks for people.
  const abbr = /\p{L}\.?$/u.test(match[0]) && rest.startsWith(".");
  const after = abbr ? rest.slice(1).trimStart().replace(CREW_RUB, "") : rest;
  const next = abbr ? /^[^,;.!?\n]*/u.exec(after)![0] : "";
  const word = /^\p{L}+/u.exec(next)?.[0];
  const goesOn = abbr && (!word || CREW_LEAD.test(after) || !startsSentence(raw, word));
  const clause = `${match[0]} ${/^[^,;.!?\n]*/u.exec(rest)![0]} ${goesOn ? next : ""}`;
  // The whole next sentence is read for a wage unless it asks something ("по 5 тыс. руб. Кто свободен в день переезда?"). "з.п."
  // is "зп", and its last dot ends the sentence only before a capitalised word ("Каждую неделю з.п. и новые заказы", not "Каждую
  // неделю з.п. Новые заказы").
  const zp = (_: string, dot: string, word: string) => dot && word && startsSentence(raw, word) ? "зп." : "зп";
  const sentence = abbr ? /^[^.!?\n]*\??/u.exec(after.replace(CREW_ZP, zp))![0] : "";
  const wage = !sentence.endsWith("?") && (CREW_WAGE.test(sentence) || PAID_EVERY.test(sentence));
  const pay = value * (scale ? 1000 : 1);
  return pay >= CREW_MIN_PAY && pay <= CREW_MAX_PAY && !CREW_FOREIGN.test(after) && !CREW_PAY_ASKED.test(goesOn ? after : rest) && !CREW_PERIOD.test(clause) && !wage && !CREW_SHIFT.test(rest) && !CREW_SPLIT.test(clause) && !CREW_COST.test(match[0]);
});
// …nor weighed in a question ("По 5000 каждому, это нормально?", "Сколько дать?").
const CREW_RATE_ASK = any("‹(?:нормальн\\p{L}*|норм|адекватн\\p{L}*|много|мало|сколько|хватит|достаточно|справедлив\\p{L}*|жирно|дорого|дешево)›");
// Where, when and what: an address, a floor, a route, a weekday, a date, a clock time, a part of the day, a named item or vehicle,
// a meal, a phone, a handle or a link. An abbreviated place counts too ("в ТЦ", "в СНТ", "в МФЦ").
const CREW_CONCRETE = any(
  "‹(?:ул›\\.?|улиц\\p{L}*|проспект\\p{L}*|пр-т|переул\\p{L}*|шоссе|бульвар\\p{L}*|набережн\\p{L}*|метро|район\\p{L}*|адрес\\p{L}*|подъезд\\p{L}*|этаж\\p{L}*|лифт\\p{L}*|жк›|тц›|трц›|бц›|дк›|снт›|днт›|мфц›|дом\\s?№?\\s?\\d|д\\.\\s?\\d|кв\\.\\s?\\d)",
  "‹(?:понедельник|вторник|сред[уы]›|четверг|пятниц|суббот|воскресень|выходн)", "(?<!‹добр\\p{L}*\\s)‹(?:утром|днем|вечером|ночью|с утра|к вечеру|вечерк\\p{L}*|утречк\\p{L}*|после (?:работы|обеда|\\d{1,2})|половин\\p{L}* дня)›",
  "‹\\d{1,2}(?:-?го| числа)›",
  "(?<!‹кто(?:-\\p{L}+)?\\s)‹из (?!(?:вас|нас|них|ребят|чат\\p{L}*|групп\\p{L}*|участник\\p{L}*|присутствующ\\p{L}*)›)\\p{L}{3,} (?:в|во|на) \\p{L}{3,}", `‹\\d{1,2}\\s?${MONTH}|‹\\d{1,2}[:.]\\d{2}›|‹(?:в|к|с|до) \\d{1,2}(?:\\s?(?:утра|вечера|ночи|час\\p{L}*))?›`,
  "‹(?:диван|шкаф|холодильник|стиральн|пианино|кроват|комод|сейф|матрас|гардероб|газел|грузовик|фур[аыуе]›|камаз|накорм|покорм|обед)",
  "\\+?\\d(?:[\\s()-]?\\d){9,13}", "@[\\p{L}\\d_]{3}", "‹(?:https?|www|t\\.me)›",
);
// A street and house number with no "ул." ("Тверская 12", "Горького 5", "Садовая 5к2"), read from the raw text: only its capital
// tells it from "нужно 2", and a unit after the number ("Нужно 3 человека", "Простая, 2-3 часа", "Оплачу 5 000") is no house.
const CREW_STREET = /(?<![\p{L}\p{N}])\p{Lu}\p{Ll}+(?:,\s?|\s)(?:д\.?\s?)?\d{1,3}(?!\s?(?:[-–—]\s?\d{1,3}\s?)?(?i:час|ч(?!\p{L})|мин|дн|ден|недел|смен|сут|чел|раз|парн|парен|девуш|помощник|грузчик|тыс|т\.?\s?р(?:\.|(?!\p{L}))|к(?![\p{L}\p{N}])|k(?![\p{L}\p{N}])|₽|р(?:уб|\.|(?!\p{L}))|\d))(?:\s?(?:к|корп|стр)\.?\s?\d{1,2}|\p{Ll}|\/\d{1,3})?(?![\p{L}\p{N}])/u;
// Edits are rescored, so a request its author has closed ("UPD: всех нашли", "больше не нужно", "отбой", "вопрос закрыт",
// "неактуально") stays;
// "UPD: ещё ищу" and "если неактуально" do not. A partly filled "UPD: нашёл одного, нужен ещё один" is left to the model too:
// the bait is pasted, not updated, and a member's closing note must never be deleted.
const CREW_CLOSED = re("(?<!‹если\\s)‹не\\s?актуальн|‹(?:уже|больше) (?:никто |никого )?не (?:нуж|ищ)|‹(?:отбой|закрыт\\p{L}*|наш(?:ел|ла|ли|лись)|набрал\\p{L}*)›");
// #1410: the same bait with no greeting or headcount, forwarded by a relay account: "Кто может помочь в ближайшее время? Всё
// необходимое уже есть, осталось найти людей. По 4500 каждому." People are sought and the pay stands as its own sentence, "по"
// and an amount a head, with no verb ("Выдали по 4500 каждому" pays nothing) and no cost before it ("Билеты по 4500 каждому").
const CREW_PEOPLE = re("‹(?:найти людей|нужны люди|ищу людей|ищем людей|кто (?:может|сможет|готов) помочь|кто поможет)›");
const CREW_HEAD = re(`^\\s?по\\s${CREW_AMOUNT}\\s(?:каждому|на (?:человека|каждого|брата))›[\\s.!]*$`);
// A collection or a debt split among people is no payout: "Кто может помочь с подарком? По 4500 каждому".
const CREW_COLLECT = re("‹(?:скид\\p{L}*|сбрасыва\\p{L}*|сдаем|сда[её]м|подар\\p{L}*|взнос\\p{L}*|долг\\p{L}*|верн\\p{L}*)");
const crewSum = (match: RegExpExecArray | null, max = CREW_MAX_PAY) => {
  if (!match) return false;
  const value = /^\d+[.,]\d$/u.test(match[1]!) ? Number(match[1]!.replace(",", ".")) : Number(match[1]!.replace(/[ .,]/gu, ""));
  const pay = value * (match[2] ? 1000 : 1);
  return pay >= CREW_MIN_PAY && pay <= max;
};
const crewHead = (text: string) => !CREW_COLLECT.test(text) && sentences(text).some((part) => crewSum(CREW_HEAD.exec(part)));
// #1843: the same bait in one line, "кто хорошо знает город оплата 9000р": who knows the city, is free or can help, then a flat sum
// and nothing else. A named task ("кто может помочь с переездом, оплата 5000") or a question about the sum does not fit.
// #1944: "кто хорошо знает город плачу 13 000р" is the same bait, so the city wording has a higher cap. "Кто завтра свободен? Оплата
// 15000" may be a real day's fee and keeps the per-head one. In a CREW_LINE match only the city wording holds "город".
export const CREW_CITY_MAX_PAY = 20000;
const CREW_CITY = re("‹город");
const CREW_LINE = re("^[^\\p{L}\\p{N}]*(?:(?:привет\\p{L}*|здравствуйте|всем привет|(?:нужен|нужны|ищу|ищем)(?: (?:человек|люди|людей|тот|те))?)[\\s,!.]+)?"
  + "кто (?:(?:очень )?(?:хорошо|отлично) )?(?:знает (?:наш )?(?:город|район)|ориентируется (?:в|по) (?:городе|городу|районе|району)|(?:сейчас |сегодня |завтра )?(?:свобод(?:ен|на|ны)|(?:может|сможет|готов) помочь|поможет))›"
  + `(?: (?:сейчас|срочно|сегодня|завтра|вечером|днем|утром))*[\\s.,!?:—–-]*(?:оплата|оплачу|плачу|заплачу)[\\s:—–-]+(?:сразу )?${CREW_AMOUNT}[\\s.!]*$`);
function crewRecruitment(message: ModerationMessage, raw: string, text: string): boolean {
  if (raw.length > CREW_LENGTH || message.embeddedLinks.length) return false;
  const greeted = CREW_GREETING.test(text) && CREW_NEED.test(text) && crewPay(text, raw);
  if (!greeted && !(CREW_PEOPLE.test(text) && crewHead(text)) && !crewSum(CREW_LINE.exec(text), CREW_CITY.test(text) ? CREW_CITY_MAX_PAY : CREW_MAX_PAY)) return false;
  if (sentences(text).some((part) => isQuestion(part) && CREW_RATE_ASK.test(part))) return false;
  if (CREW_CONCRETE.test(text) || CREW_STREET.test(raw) || CREW_CLOSED.test(text) || PLACE_NAMED.test(raw) || seeksWork(text) || ownJob(text) || doubtsTheOffer(text)) return false;
  return !answersRequest(message, (source) => GIG.test(source) || SEEKER.test(source) || WORK_TOPIC.test(source));
}

// --- Search-code bait (#779): no link or handle, only a code to type into Telegram search, e.g. "🔮 ДẼЕТ S̃K0E БEС̇П̂ЛӒӒTH0 🍇
// 🍃 В п̃oо𝚞́𝚜̃𝚔𝚎 PLG135". ---
export const SEARCH_CODE_LENGTH = 600;
// Two to six Latin letters then two to six digits, standing alone: "PLG135", also in math letters and before a full stop. Raw
// text, so a Cyrillic word never counts.
const SEARCH_CODE = /(?<![\p{L}\p{N}@/._-])[A-Za-z]{2,6}\d{2,6}(?![\p{L}\p{N}/_-])(?!\.[\p{L}\p{N}])/u;
// A word is disguised when a Latin letter that looks Cyrillic (a, c, e, o, p, x, y, k, m, t, b; math letters count) sits
// between Cyrillic letters, or the reverse ("БEСП", "п̃oо𝚞́𝚜̃𝚔𝚎"); when it keeps an accent no precomposed letter absorbs
// (S̃, П̂); or when a zero stands between letters of a Cyrillic word ("ДЕТСК0Е"). Only lookalikes count: Tatar, Kazakh or Chuvash typed with Latin ə,
// ç or ă, Bashkir with a Latin h for һ, Ukrainian with a Latin i ("Привiт") and a brand glued to a preposition ("вTelegramе") are no disguise. Nor are a
// Latin word with a Russian ending ("iPhoneы"), a stress mark ("звони́т"), names and hex such as "P0", "Layer0" or "0xC0DE",
// styled text in one script ("𝐇𝐞𝐥𝐥𝐨"), or Greek (µF, kΩ, Δx). Three such words, distinct, are the obfuscation.
const DISGUISE_WORDS = 3;
const LATIN_LOOKALIKE = /^[acekmopxytbACEKMOPXYTB]$/u;
function disguised(word: string): boolean {
  // Strike-through, (double) underline, (double) overline and crossed-out x marks (U+0305, U+0332–U+0338, U+033D, U+033F, U+0353)
  // style a crossed-out price, and the double-width marks (U+035C–U+0362) draw kaomoji such as ( ͡° ͜ʖ ͡°), not a disguise.
  // Only when at most half the letters carry one: the spam marks one or two letters a word, while fancy-text generators, Zalgo,
  // IPA ([ɑ̃]) and math hats (х̂) mark every letter. Only a plain Latin or a Cyrillic letter counts, and none in a word with an
  // IPA letter, so IPA ([bɔ̃], [nɐ̃w̃]) never does, and a mark on no letter (kaomoji, a lone combining mark) neither.
  const marked = /[\u0250-\u02af]/u.test(word) ? 0 : (word.match(/\p{L}\p{M}*[\u0302-\u0304\u0306-\u0331\u0339-\u033c\u033e\u0340-\u0352\u0354-\u035b\u0363-\u036f]/gu) ?? [])
    .filter((letter) => /^[A-Za-z\p{Script=Cyrillic}]/u.test(letter.normalize("NFKD"))).length;
  if (marked && marked * 2 <= (word.match(/\p{L}/gu)?.length ?? 0)) return true;
  // A zero between letters disguises a Cyrillic word ("SK0E" carries an accent too); "L0L" or "n0pe" alone is gamer slang.
  if (/\p{Script=Cyrillic}/u.test(word) && !/[1-9]/u.test(word) && !/^0/u.test(word) && /\p{L}0\p{L}/u.test(word)) return true;
  // An accented Latin letter (ă, ç) is a letter of its own language, never a lookalike; a math letter folds to its plain form.
  const scripts = [...word.normalize("NFC")].map((char) => /\p{Script=Cyrillic}/u.test(char) ? "C"
    : LATIN_LOOKALIKE.test(char.normalize("NFKD")) && char.normalize("NFKD").length === 1 ? "L"
    : /\p{Script=Latin}/u.test(char.normalize("NFKD")) ? "x" : "").join("");
  return /CL+C|LC+L/u.test(scripts);
}
// Plain wording: a search cue right before the code (a dash may sit between), free, and child or adult content
// ("Детское бесплатно. В поиске PLG135"), in transliteration too ("detsk0e besplatn0 v poiske PLG135").
const SEARCH_CUE = re("‹(?:в поиске|в поиск|поиск|v poiske|poisk|ищи|ищите|вбей|вбейте|введи|введите|search|find|type)›\\s?[:–—-]?\\s?[a-z]{2,6}\\d{2,6}›");
const SEARCH_FREE = re("‹(?:бесплатн|besplatn|халяв|free›)");
// "Детское бесплатно" names the content only when it opens a line or sentence; anywhere else it is a thing given away or
// asked for ("Отдам почти новое детское бесплатно", "Кресло детское, доставка бесплатно", "Есть бесплатно детское?"), and
// so are "детское питание/фото". No giveaway verb excuses "детское видео/контент". "18+" alone is an age limit (driving
// courses); only "18+ видео/контент/фото" is content. "Школьниц", "малолет" and "несовершеннолет" fill camp and ticket
// notices, so they count only beside "видео", "фото" or "контент"; "ЦП" is also a CPU, so it counts only right before
// "видео" or "бесплатно", or after them at a phrase end ("бесплатно ЦП видеокарту" is hardware; only a Cyrillic "цп": a
// Latin "cp" is what "ср", Wednesday, folds to). A content word ends at a letter, digit or hyphen ("видеокарта", "видео-уроки").
const MINORS = "(?:малолет|школьниц|несовершеннолет)\\p{L}*";
const SEARCH_CONTENT = "(?:виде[о0]|ф[о0]т[о0]|контент\\p{L}{0,2})(?![\\p{L}\\p{N}-])";
// "Интим не предлагать" is stock wording in rental and job ads, and a blocker or protection names porn it fights ("блокировщик
// порно", "защита от порно").
const NOT_AGAINST = "(?<!‹(?:блокиров\\p{L}*|защит\\p{L}*|против|от)\\s)";
const SEARCH_BAIT = re(`‹(?:(?:детск[о0]е|detsk[o0]e)\\s?(?:виде[о0]|контент\\p{L}{0,2})(?![\\p{L}\\p{N}-])|${MINORS}\\s${SEARCH_CONTENT}|(?:виде[о0]|ф[о0]т[о0]|контент\\p{L}{0,2})\\s(?:со?\\s)?${MINORS}|loli›|${NOT_AGAINST}(?:п[o0]рн|p[o0]rn)|nudes|нюдс|интим›(?!\\s?не\\s(?:предлага|интересу|нуж[её]?н))|интимн\\p{L}{0,3}\\s${SEARCH_CONTENT}(?:\\sи\\s${SEARCH_CONTENT})?(?:[\\s!.,]{0,3}бесплатн|[\\s!.,:–—-]{0,4}бесплатн[о0]›(?![^\\S\\n]?(?!ищи|в поиск|поиск|вбей|введи|search|find)\\p{L}))|бесплатн\\p{L}*[\\s!.,:–—-]{1,4}интимн\\p{L}{0,3}\\s${SEARCH_CONTENT}|18 ?\\+\\s?(?:${SEARCH_CONTENT}|video›|content›))`);
// Weaker wording that a giveaway or a marketplace excuses ("Детское бесплатно отдаю, на Юле в поиске LOT123", "Отдам ЦП
// бесплатно, на Авито ищи FX8350"). "Детское бесплатно" opens a line or sentence and may be split by a full stop or an
// exclamation ("Детское. Бесплатно."), but not by a dash or comma, the shape of a price list ("Детское — бесплатно,
// взрослое — 300 ₽"); "бесплатное питание" is a thing. Reversed, "Бесплатно детское" must end its sentence.
const SEARCH_KIDS = re(`(?:^|[.!?\\n]\\s?)(?:(?:детск[о0]е|detsk[o0]e)[\\s.!]{0,5}(?:бесплатн|besplatn)[о0]›|(?:бесплатн|besplatn)[о0]\\s(?:детск[о0]е|detsk[o0]e)(?=\\s?(?:[.!\\n]|$)))`);
// A price list excuses it ("Детское бесплатно, взрослое 500 ₽"): a price, or "взрослое" right before a number that is no age ("18+", "18 лет"). "р" needs a
// space before it, so "1080p" is no price. Hardware words, or "(никто) не отдаст/дадут" right after the free word, excuse
// "ЦП бесплатно" ("Видюху не бери, ЦП бесплатно никто не отдаст"); any other "не" is ad copy ("ЦП бесплатно не пропусти!").
const PRICE_LIST = re("‹взросл\\p{L}*\\s?[:–—-]?\\s?(?:по\\s|от\\s)?\\d(?!\\d*\\s?(?:\\+|лет›))|\\d\\s?(?:₽|руб)|\\d\\sр(?:›|\\.)");
const SEARCH_CPU = re(`‹цп›(?=\\s?(?:видео(?![\\p{L}\\p{N}-])|бесплатн))|‹(?:видео|бесплатн\\p{L}*)\\s?цп›(?!\\s?\\p{L})`);
const CPU_TALK = re("‹бесплатн\\p{L}*\\s(?:никто\\s|ничего\\s)?не\\s(?:отда|дад|дае|да[её]т|даст)|‹(?:видюх|видеокарт|проц›|процессор|материнк|бп›|б/у›|rtx|gtx|ryzen|intel|amd›|cpu›|gpu›|fx\\d{4}›|xeon|pentium|athlon|celeron|сокет|socket)");
const GIVEAWAY = re("‹(?:отдам|отдаю|отда[её]м|раздаю|раздам|дарю|дарим|продаю|продам|куплю|размер|забирайте|самовывоз|авито|avito|юл[аеу]|озон|ozon|olx|kufar|wb|wildberries)›");
// An admission age excuses it in a ticket notice only ("Детское бесплатно до 7 лет. Введите NY2025 при покупке"); the bait
// names an age too ("ДЕТСКОЕ БЕСПЛАТНО до 14 лет"), and "Входи", "вход свободный" or "без покупки" sell no ticket.
const ADMISSION = re("‹до\\s\\d{1,2}\\s?(?:лет›|год)|‹(?:детям|детей)\\sдо\\s\\d");
const TICKET = re("‹(?:билет\\p{L}{0,2}|при покупке|при входе|на входе)›");
const CODE_WORD = /^[A-Za-z]{2,6}\d{2,6}$/u;
const ZERO_LOOKALIKES = /^[acekmopxytbshiACEKMOPXYTBSHI]+(?:0[acekmopxytbshiACEKMOPXYTBSHI]+)+$/u;

// Three disguised words; or two and the free word or search cue (the sample half disguised); or the plain wording with the
// cue itself disguised ("ДЕТСКОЕ БЕСПЛАТНО\nВ п̃oо𝚞́𝚜̃𝚔𝚎 PLG135").
function searchCodeBait(raw: string, text: string): boolean {
  // NFKC reads "№45" as the code "No45"; an invisible character splits no code or word ("PLG\u200b135").
  const cleaned = raw.replaceAll("№", " ").replace(/[\p{Cf}\u034f\u115f\u1160\u180b-\u180f\u3164\ufe00-\ufe0f\uffa0]/gu, "");
  if (cleaned !== raw) text = promoText(raw = cleaned);
  if (raw.length > SEARCH_CODE_LENGTH || !SEARCH_CODE.test(raw.normalize("NFKC"))) return false;
  const words = raw.normalize("NFC").split(/[^\p{L}\p{M}\p{N}]+/u);
  const masked = new Set(words.filter(disguised));
  // A zero between letters of a word typed in Latin lookalikes only ("SK0E", "TH0E"; also S, H and I, as in Ѕ, Н and І) is part
  // of the disguise once two Cyrillic words are disguised by mixed scripts or an accent, not by a zero alone: gamer slang such as
  // "Л0Л t0p" or "L0L" stays slang, and one typo ("Пpивет! Продаю XB0X") makes no product name a disguise.
  if ([...masked].filter((word) => /\p{Script=Cyrillic}/u.test(word) && disguised(word.replaceAll("0", ""))).length >= 2) {
    for (const word of words) if (ZERO_LOOKALIKES.test(word.normalize("NFKC"))) masked.add(word);
  }
  const disguise = masked.size;
  const cue = SEARCH_CUE.test(text);
  const disguisedCue = words.some((word, index) => CODE_WORD.test(words[index + 1]?.normalize("NFKC") ?? "") && disguised(word));
  const free = SEARCH_FREE.test(text);
  // A sale typed with Latin lookalikes ("Пpoдaм iPhone13, дocтaвкa бесплатно") is no bait; one with accents or a zero in a
  // word is ("ДẼЕТ S̃K0E БEС̇П̂ЛӒӒTH0 дарю").
  // A disguised "Детское бесплатно" with the cue is bait whatever word joins it ("ДEТCKOE БECПЛATHO дарю\nВ пoиcкe PLG135").
  const sale = GIVEAWAY.test(text) && !SEARCH_BAIT.test(text) && !(cue && SEARCH_KIDS.test(text)) && !/[\u0300-\u036f]|\p{L}0\p{L}/u.test(raw.normalize("NFC"));
  if (!sale && (disguise >= DISGUISE_WORDS || disguise >= 2 && (cue || free))) return true;
  const kids = SEARCH_KIDS.test(text) && !PRICE_LIST.test(text) && !(ADMISSION.test(text) && TICKET.test(text)) || SEARCH_CPU.test(text) && !CPU_TALK.test(text);
  return (cue || disguisedCue) && free && (SEARCH_BAIT.test(text) || kids && !GIVEAWAY.test(text));
}

// --- VPN search shill (#1028): a first-person VPN endorsement that names the product only as a word to type into Telegram
// search, e.g. "мне шифра подошла, когда интернет ограничивают, у меня работает. Найти можно через поиск в телеге, набери
// shifrapro". No link, handle or button. ---
export const VPN_SHILL_LENGTH = 600;
// The author's own use or liking: "мне X подошла/помог/нравится", "у меня работает", "я на X полгода", "пользуюсь", "сижу на".
// A negation, a wish or a complaint is no endorsement: "мне ничего не подошло", "мне бы подошёл", "подошла бы", "у меня еле
// работает", "не пользуюсь", "больше не юзаю", "не советую", "советую никому не ставить", "рекомендую ни в коем случае не…".
const NEGATION = "(?:не|ни|ничего|нет|бы|б|еле|плохо|меньше|раньше|вроде|наверное|кажется)›";
const NOT_NEGATED = `(?:(?!${NEGATION})[\\p{L}-]+\\s){0,3}?`;
const NOT_AFTER_NE = "(?<!(?<![\\p{L}\\p{N}])(?:не|ни)\\s(?:\\p{L}+\\s)?)";
const VPN_ENDORSEMENT = re(`‹(?:(?<!(?:бы|б)\\s)мне\\s${NOT_NEGATED}(?:подош(?:ла|[её]л|ло)|помог(?:ла|ло)?|заш(?:ла|[её]л|ло)|(?:прям\\s|очень\\s)?нравится|понравил\\p{L}*)›(?!\\s(?:бы|б|не)›)`
  + `|у\\sменя\\s${NOT_NEGATED}(?:работа(?:ет|ют)|летает|вс[её]\\sработает)›|я\\sна\\s(?:(?!(?:сидел|был)\\p{L}*›)\\p{L}+\\s){1,2}?(?:уже\\s|примерно\\s|около\\s|почти\\s)?(?:(?!(?:сидел|был)\\p{L}*›)\\p{L}+\\s|\\d+\\s)?`
  + `(?:полгода|год|года|месяц\\p{L}*|недел\\p{L}*)›(?!\\s(?:сидел|просидел|был)\\p{L}*)|${NOT_AFTER_NE}(?:пользуюсь|сижу\\sна|юзаю)›`
  + `|${NOT_AFTER_NE}(?:советую|рекомендую)›(?!(?:\\s[\\p{L}-]+){0,3}?\\s(?:не|ни|никому|никогда)›))`);
// Typed into Telegram search: "через поиск в телеге", "в поисковике тг", "в телеге в поиске", "ищи в тг", "найдёшь в телеге",
// "вбей в поиск телеграма", or a bare search right before a typing verb or a colon ("через поиск, набери", "через поиск: X").
const TG = "(?:телег\\p{L}*|тг|tg|телеграм\\p{L}*|telegram\\p{L}*|тележк\\p{L}*)›";
const TYPE_VERB = "(?:набери|наберите|набирай|набираешь|введи|введите|вводи|вводишь|вбей|вбейте|вбивай|вбиваешь|забей|напиши|напишите|пиши|пишите|пишешь)›";
const TG_SEARCH = re(`‹(?:поиск\\p{L}{0,5}\\s(?:в\\s|по\\s)?${TG}|${TG}\\s(?:в\\s|через\\s)?поиск\\p{L}{0,5}`
  + `|(?:(?:по)?ищи(?:те)?|ищется|найд\\p{L}*|найти(?:\\sможно)?|находится)\\s(?:в|по)\\s${TG}|(?:через|в)\\sпоиск\\p{L}{0,5}(?:[,:]?\\s(?=${TYPE_VERB})|\\s?[:–—-])`
  + `|в\\s${TG}\\s(?=(?:набери|наберите|вбей|вбейте|введи|введите|найди|найдите|(?:по)?ищи|(?:по)?ищите)›))`, "giu");
const TG_WORD = re(`‹${TG}`);
// A bare "через поиск" with no Telegram word is Telegram search only in a sentence that tells the reader to find it ("Найти
// можно через поиск, набери X"), and never in a web search engine ("в поисковике") or with another place in its sentence ("В App
// Store в поиске набери Outline", "найди через поиск: Outline, на ютубе есть гайд").
const FIND_WORD = re("‹(?:найти|найд[её]шь|найд[её]те|ищется|находится|(?:по)?ищи(?:те)?|найди(?:те)?)›");
const SEARCH_ENGINE = re("поисков");
const OTHER_PLACE = re("‹(?:(?:app|[эа]пп?)\\s?(?:store|стор)|google|гугл|play\\s?(?:market|маркет|store)|пле[йя]\\s?(?:маркет|стор)|маркет[еау]?›"
  + "|rustore|рустор|стор[еау]?›|магазин|app\\s?gallery|аппгалер|huawei|youtube|ютуб|яндекс|yandex|сайт|браузер|github|гитхаб)");
// A name past a comma stands right after a command of its own: "…в телеге, набери X", "найдёшь в тг, бот называется X".
const CLAUSE_COMMAND = re(`^\\s?(?:(?:просто|там|сразу|бот|он)\\s)?(?:${TYPE_VERB.slice(0, -1)}|найди(?:те)?|(?:по)?ищи(?:те)?|называ(?:ется|ют)`
  + `|по\\sназванию|название)›(?:\\s(?:в|через)\\sпоиск\\p{L}{0,5})?\\s?[:–—-]?\\s?[«"“„]?$`);
// A line break right after a colon, a dash or a typing verb puts the name on its own line ("набери:\nshifrapro").
const NAME_LINE = re(`(?:[:–—-]|${TYPE_VERB})\\n`, "giu");
// The reader is told to type or find it, in the search's sentence before the name: "набери", "найти можно", "ищи"; "В поиске
// тг видела бот X" or "Жена в поиске тг нашла X" tells nobody anything.
const SEARCH_COMMAND = re(`‹(?:${TYPE_VERB.slice(0, -1)}|найди(?:те)?|(?:по)?ищи(?:те)?|найти\\sможно|найд[её]шь|найд[её]те|ищется|находится)›`);
// "Набери shifrapro в поиске телеги": the verb and the name right before the search.
const NAME_BEFORE_SEARCH = (name: string) => re(`‹${TYPE_VERB}\\s?[:–—-]?\\s?[«"“„]?${name}[»"”“]?\\s(?:в\\s|через\\s)?$`);
// A search the author tried, gave up on, warns against or supposes ("Пробовал в поиске тг набирать…", "Только не ищи в тг…",
// "Если найдёшь в тг что-то лучше…").
const SEARCH_DOUBTED = re("‹(?:не|ни|если|перестать|перестал\\p{L}*|пробовал\\p{L}*|пыталс\\p{L}*|искал\\p{L}*|набирал\\p{L}*|находил\\p{L}*)›");
// The VPN itself: "випи эн", "вэпээн", "прокси", "fastvpn24".
const VPN_WORDS = "(?:‹(?:впн|в[иіэе]\\s?-?\\s?п[иіэе]\\s?-?\\s?э?эн|випиэн|прокси|proxy)|vpn)";
const VPN_WORD = re(VPN_WORDS);
// A product that works without a VPN is no VPN: "Пользуюсь Gemini без впн.", "работает без впн никаких проблем", "без впн всё
// работает.", "впн мне вообще не нужен", "не нужен никакой впн", each in a clause with no negation before it. A clause that goes on
// or is negated still sells one ("без впн сейчас тяжело", "ничего не работает без впн", "без впн работает только телега", "впн не
// требует регистрации"), and so does another, an old, a paid or no other VPN ("другой впн не нужен", "больше никакой впн не нужен",
// "больше не нужен никакой впн", "не нужен другой впн").
const VPN_CLAUSE_END = "(?=\\p{L}{0,2}\\s?(?:[,.!?;:)\\n]|$))";
// "Раньше всё работало без впн, а теперь режут" is the ad's own story.
const THEN = "(?<!‹(?:раньше|прежде|когда-то)›[^,.!?;:\\n]*)";
const UNNEGATED_CLAUSE = `(?<!‹(?:не|ни\\p{L}*|нельзя|то)›[^,.!?;:\\n]*)${THEN}`;
const WORKS = "‹(?:работа|открыва|грузит|загружа|пашет|летает|заходит)\\p{L}*(?<!(?:л|ла|ло|ли)(?:сь)?)›";
const WITHOUT_VPN = `‹без\\s(?:(?:всяк|никак|любо|как|включ)\\p{L}*(?:-либо|-нибудь)?\\s(?:там\\s)?)?${VPN_WORDS}`;
const VPN_ABSENT = re(`${UNNEGATED_CLAUSE}${WITHOUT_VPN}(?:\\s(?:вс[её]\\s|нормально\\s|отлично\\s|спокойно\\s|тоже\\s)?${WORKS})?${VPN_CLAUSE_END}`
  + `|${UNNEGATED_CLAUSE}${WORKS}\\s(?:и\\s|даже\\s)?${WITHOUT_VPN}(?!\\s(?:тормоз|лаг|глюк|сбо|обрыв|отвал)\\p{L}*)`
  + `|${THEN}(?<!‹(?:друг|ин|никак|остальн|платн|стар|больше)\\p{L}*\\s)${VPN_WORDS}\\p{L}{0,2}\\s(?:(?:мне|ему|ей|им|вообще|тут|там|даже|уже|тоже|для\\s\\p{L}+)\\s){0,2}`
  + `не\\s(?:нуж\\p{L}*|надо|требует?ся|понадоб\\p{L}*|включа\\p{L}*|обязател\\p{L}*)(?:\\s(?:был\\p{L}*|вообще|совсем|никогда))?(?:${VPN_CLAUSE_END}|\\sи›)`
  + `|${THEN}(?<!‹больше\\s)‹не\\s(?:нуж\\p{L}*|надо|требует?ся)\\s(?:(?:мне|вообще|тут|даже|никак\\p{L}*)\\s){0,2}${VPN_WORDS}${VPN_CLAUSE_END}`);
// What it is for, unless negated ("инет не режут", "не режут интернет"): "когда интернет ограничивают", "интернет отключили",
// "рекламу блокирует".
const CUT = "(?:ограничи|режут|резал|порезал|отключ|глуш|замедл|блокир|заблокир)";
const UNNEGATED = "(?<!(?<![\\p{L}\\p{N}])не\\s)";
const VPN_USE = re(`‹(?:интернет|инет)\\p{L}*\\s(?:(?!не›)\\p{L}+\\s)?${CUT}|${UNNEGATED}‹${CUT}\\p{L}*\\s(?:\\p{L}+\\s)?(?:интернет|инет)`
  + `|${UNNEGATED}‹блокир\\p{L}*\\s(?:\\p{L}+\\s)?реклам|‹реклам\\p{L}*\\s(?:режет|блокир)|${UNNEGATED}‹обход\\p{L}*\\sблокир`);
const VPN_TOPIC = new RegExp(`${VPN_WORD.source}|${VPN_USE.source}`, "iu");
// Something other than a VPN, endorsed or searched for: "Советую канал, там пишут когда отключают интернет", "Мне помог бот для
// скачивания", "Пользуюсь Tele2 полгода", "Мне помогла поддержка озона", "набери Wildberries, там их бот поддержки".
const OTHER_TARGET = re("‹(?:канал|чат›|чатик|групп|паблик|новост|фильм|сериал|кино|погод|поддержк|support|скачива|скачать|загрузчик|музык|переводчик|навигатор|мессенджер|браузер|browser|chat›|оф?флайн|банк|bank|maps›|е?сим›|е?симк|esim"
  + "|карт(?:ы|ами|ах|ой|у|е|ам)?›|теле2|tele2|билайн|beeline|мтс›|mts›|мегафон|megafon|yota|йот[аеуы]›|ростелеком|rostelecom)");
// The search's clause up to the name holds only search, command and naming words ("Найти можно через поиск в телеге, набери X",
// "ищи в тг по названию X"), never what is looked for ("а новости ищи в тг: X", "Фильмы ищи в телеге", "найди в тг канал X").
const SEARCH_CLAUSE_WORD = re(`‹(?:${TYPE_VERB.slice(0, -1)}|набира\\p{L}*|вбива\\p{L}*|ввод\\p{L}*|${TG.slice(0, -1)}|поиск\\p{L}*|через|в|во|по`
  + `|можно|найти|найд\\p{L}*|(?:по)?ищи(?:те)?|ищется|находится|названи\\p{L}*|называ\\p{L}*|запрос\\p{L}*|ник\\p{L}*|юзернейм\\p{L}*|username|просто|сразу|там|тут|легко`
  + `|его|е[её]|их|сам[аи]?|ты|вы|бот|бота|и|короче|кстати|вот|тоже|также|впн|vpn|прокси|proxy)›`, "giu");
const searchOnly = (clause: string) => !/\p{L}/u.test(clause.replace(SEARCH_CLAUSE_WORD, " "));
// The name to type: a Latin word on the raw text (the folded text turns Cyrillic lookalike words into Latin ones), of four to
// 32 characters, hyphens inside allowed ("shifra-pro"), within 50 characters after the search. A Cyrillic lookalike may stand
// in for a Latin letter ("shifrаpro") as long as Latin letters are at least two in three.
const NAME_LETTER = "A-Za-zаеокмнорстухвіјѕԁӏАЕОКМНОРСТУХВІЈЅ";
const TYPED_NAME = new RegExp(`(?<![\\p{L}\\p{N}_@./-])[${NAME_LETTER}][${NAME_LETTER}0-9_]*(?:-[${NAME_LETTER}0-9_]+)*(?![\\p{L}\\p{N}_@/-])(?!\\.[\\p{L}\\p{N}])`, "gu");
const LATIN_NAME = (name: string) => (name.match(/[A-Za-z]/gu)?.length ?? 0) >= 2 * (name.match(/\p{Script=Cyrillic}/gu)?.length ?? 0);
// Search words and protocols are what to look for, not a product: "набери в поиске тг mtproto proxy", "найди по слову vless".
// Glued ones too ("freevpn", "mtproxy", "vpngate"): a name with nothing left once they are taken out is a search word.
const GENERIC_NAME = /^(?:telegram|telega|youtube|search|poisk|free|vpns?|proxy|proxies|mtproto|vless|vmess|socks5?|wireguard|shadowsocks|openvpn|v2ray|xray|trojan|keys?|config|botfather)$/iu;
const GENERIC_PART = /vpns?|prox(?:y|ies)|mtproto|mt|free|bots?|list|keys?|gate|russia|config|[_\d-]/giu;
const genericName = (name: string) => GENERIC_NAME.test(name) || name.replace(GENERIC_PART, "") === "";
const NAME_WINDOW = 50;

// The name to type is the endorsed product, not something else found in search ("Мне впн помог. Найди в тг Gosuslugi"): it
// starts with the product the endorsement names in its object slot, Cyrillic transliterated ("мне шифра подошла",
// "Я на шифре полгода", "Мне подошла shifra", "пользуюсь X"). "у меня … работает" names what works, not a product ("У меня с впн
// Озон работает"), and a word after a preposition is a place or a purpose ("Мне в Москве впн помог", "впн для ChatGPT").
const WORD = "[\\p{L}\\p{N}_-]+";
// A slot never reads past a line break, which ends the sentence ("Мне впн помог\nRozetked, найди в тг rozetked").
const SLOT = (source: string) => new RegExp(source.replaceAll("‹", "(?<![\\p{L}\\p{N}])").replaceAll("›", "(?![\\p{L}\\p{N}])")
  .replaceAll("\\s", "[^\\S\\n]"), "uy");
const PRODUCT_SLOTS = [
  SLOT(`‹мне\\s((?:(?!${NEGATION})${WORD}\\s){0,3}?)(?:подош\\p{L}*|помог\\p{L}*|заш(?:ла|[её]л|ло)|(?:прям\\s|очень\\s)?нравится|понравил\\p{L}*)›`
    + `(?!\\sбы›)(?:\\s(${WORD}))?`),
  SLOT(`‹я\\sна\\s((?:${WORD}\\s){1,2}?)(?:уже\\s|примерно\\s|около\\s|почти\\s)?(?:${WORD}\\s)?(?:полгода|год|года|месяц\\p{L}*|недел\\p{L}*)›`),
  SLOT(`‹(?:пользуюсь|сижу\\sна|юзаю|советую|рекомендую)\\s(${WORD}(?:\\s${WORD})?)`),
];
const PREPOSITION = re("^(?:в|во|на|с|со|от|для|у|по|из|за|из-за|к|о|об|про|без|через|при|до|вместо|после|кроме|ради|против|около)$");
const ENDORSE_FILLER = re("^(?:мне|меня|я|бы|прям|очень|уже|примерно|около|почти|давно|норм\\p{L}*|тоже|реально|один|одн\\p{L}*|этот|эта|эту|этим|этом"
  + "|такой|такая|такую|н[её]м|него|н[её]е|ней|он|она|оно|интернет\\p{L}*|инет\\p{L}*|мобильн\\p{L}*)$");
const TRANSLIT: Record<string, string> = { а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "e", ж: "zh", з: "z", и: "i", й: "y", к: "k",
  л: "l", м: "m", н: "n", о: "o", п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f", х: "h", ц: "c", ч: "ch", ш: "sh", щ: "sch", ъ: "",
  ы: "y", ь: "", э: "e", ю: "yu", я: "ya", і: "i", ї: "i", є: "e" };
// One spelling for both sides: "kh"/"h", "ts"/"c", "j"/"y", "w"/"v", "x"/"ks".
const skeleton = (latin: string) => latin.replace(/[^a-z]/gu, "").replace(/kh/gu, "h").replace(/ts/gu, "c").replace(/j/gu, "y")
  .replace(/w/gu, "v").replace(/x/gu, "ks");
// A Cyrillic word loses up to two letters of its ending ("шифре" → shifr), never below four; the stem then starts the name and
// has five letters or more, so "статья" (stat) or "Иван" (ivan) never stand for "status_rkn_bot" or "ivanovo_news".
const productStem = (word: string) => skeleton([.../\p{Script=Cyrillic}/u.test(word) ? word.slice(0, Math.max(4, word.length - 2)) : word]
  .map((char) => TRANSLIT[char] ?? char).join(""));
// The product at each endorsement the rule accepts (so its negation, wish and past guards hold), in a sentence that names no other
// kind of thing, read on the unfolded text at the same index, and whether that sentence carries the VPN topic.
const ENDORSEMENTS = new RegExp(VPN_ENDORSEMENT.source, "giu");
const SENTENCE_MARKS = [".", "!", "?", "\n"];
function endorsedProducts(raw: string): { stem: string; topic: boolean }[] {
  const text = promoText(raw);
  const plain = promoLayout(raw, false);
  return [...text.matchAll(ENDORSEMENTS)].flatMap((match) => {
    const start = Math.max(...SENTENCE_MARKS.map((mark) => text.lastIndexOf(mark, match.index))) + 1;
    const ends = SENTENCE_MARKS.map((mark) => text.indexOf(mark, match.index)).filter((at) => at >= 0);
    const sentence = text.slice(start, Math.min(text.length, ...ends));
    if (OTHER_TARGET.test(sentence)) return [];
    const found = PRODUCT_SLOTS.map((slot) => { slot.lastIndex = match.index; return slot.exec(plain); }).find(Boolean);
    const topic = VPN_TOPIC.test(sentence);
    return (found?.slice(1).join(" ").split(/\s+/u) ?? []).filter((word, index, words) => word && !PREPOSITION.test(glyphs(word))
      && !PREPOSITION.test(glyphs(words[index - 1] ?? "")) && !ENDORSE_FILLER.test(promoText(word)) && !genericName(glyphs(word))
      && !searchOnly(promoText(word))).map((word) => ({ stem: productStem(word), topic })).filter(({ stem }) => stem.length >= 5);
  });
}

// `raw` is the trimmed text; quotes are someone else's words, unless one holds only the name ("набери «shifrapro»", «ShifraPro VPN»).
const QUOTED_NAME = new RegExp(`^.\\s?[${NAME_LETTER}][${NAME_LETTER}0-9_ -]{0,30}\\s?.$`, "u");
// A member pasting the shill to report it: "Вот так и пишут боты: …", "Опять боты пишут …. Админ удали".
const BOTS_WRITE = re("‹(?:боты\\s(?:\\p{L}+\\s)?пишут|пишут\\sботы|админ\\p{L}*\\s(?:\\p{L}+\\s)?удали(?:те)?)›");
function vpnSearchShill(message: ModerationMessage, raw: string): boolean {
  if (raw.length > VPN_SHILL_LENGTH) return false;
  raw = raw.replace(QUOTED, (span) => QUOTED_NAME.test(span) ? span : " ");
  const text = promoText(raw);
  // The name is a product endorsed in a sentence that names no other kind of thing, and the VPN topic sits in that same sentence,
  // in the search's sentence (a VPN word) or in the message it answers, never in another endorsement's: "У меня впн работает. Мне
  // Rozetked помог настроить. Найди в тг rozetked" and "Я пользуюсь картами. Когда инет режут, найди в тг бота X" endorse no VPN.
  const products = VPN_ABSENT.test(text) || BOTS_WRITE.test(text) ? [] : endorsedProducts(raw);
  if (!products.length) return false;
  const repliedTopic = (message.preview ?? []).some((item) => VPN_TOPIC.test(promoText(item.text ?? "")));
  const names = [...new Set([...raw.matchAll(TYPED_NAME)].filter(([name]) => LATIN_NAME(name)).map(([name]) => glyphs(name.toLowerCase())))]
    .filter((name) => name.length >= 4 && name.length <= 32 && !genericName(name));
  if (!names.length) return false;
  const nameFirst = new Map(names.map((name) => [name, NAME_BEFORE_SEARCH(name)]));
  // The same text with a name's own line joined to its sentence (same length, so indices hold).
  const joined = text.replace(NAME_LINE, (line) => line.slice(0, -1) + " ");
  // The search's whole sentence, the name in it, is about that product and nothing else.
  const tied = (name: string, whole: string) => !OTHER_TARGET.test(whole) && products.some(({ stem, topic }) =>
    skeleton(name).startsWith(stem) && (topic || repliedTopic || VPN_WORD.test(whole)));
  return [...text.matchAll(TG_SEARCH)].some((search) => {
    const before = text.slice(0, search.index);
    const sentence = before.slice(Math.max(...[".", "!", "?", "\n"].map((mark) => before.lastIndexOf(mark))) + 1);
    const end = search.index + search[0].length;
    const after = text.slice(end, end + NAME_WINDOW);
    const rest = joined.slice(end).split(/[.!?\n]/u)[0];
    if (!TG_WORD.test(search[0])) {
      const whole = sentence + search[0] + rest;
      if (SEARCH_ENGINE.test(search[0]) || OTHER_PLACE.test(whole) || !FIND_WORD.test(whole)) return false;
    }
    const clause = sentence.split(/[,;:]/u).at(-1)!;
    return !SEARCH_DOUBTED.test(clause) && names.some((name) => {
      if (nameFirst.get(name)!.test(sentence)) return !asked(text.slice(end)) && tied(name, sentence + search[0] + rest);
      const at = after.search(new RegExp(`(?<![\\p{L}\\p{N}_-])${name}(?![\\p{L}\\p{N}_-])`, "u"));
      // The name sits in the search's own sentence: right after it or a colon, or past a comma right after a command of its own
      // ("…в телеге, набери X"), never past a full stop ("ищи в тг. Premium не нужен") or a comma ("ищи в тг, инста и WhatsApp").
      const gap = joined.slice(end, end + at);
      const clauses = gap.split(/[,;]/u);
      if (at < 0 || /[.!?\n]/u.test(gap) || clauses.length > 1 && !CLAUSE_COMMAND.test(clauses.at(-1)!)) return false;
      if (SEARCH_DOUBTED.test(gap.split(/[.,!?;:\n]/u).at(-1)!) || !searchOnly(clause + " " + clauses[0])) return false;
      return SEARCH_COMMAND.test(sentence + search[0] + after.slice(0, at)) && !asked(text.slice(end + at))
        && tied(name, sentence + search[0] + rest);
    });
  });
}
// A question about the name ("…бот OutlineFree, кто пробовал?", "набери X, это он или нет?") is no instruction; a question
// to the reader after it ("…набери X, а ты каким пользуешься?", "попробуй?") is the pitch going on.
const ASKS_BACK = re("^\\s?(?:а\\s(?:ты|вы|у\\sтебя|у\\sвас)|попробуй\\p{L}*|как\\sтебе)›");
function asked(rest: string): boolean {
  const sentence = rest.split(/(?<=[.!?\n])/u)[0]!;
  return sentence.includes("?") && !sentence.split(/[,;]/u).slice(1).some((clause) => ASKS_BACK.test(clause));
}
// promoPattern's test, for a message another rule or the model deleted first: a report or a moderator's repost flags no one.
export function vpnShill(message: ModerationMessage): boolean {
  const raw = message.text.trim();
  const undenied = promoText(raw.replace(QUOTED, " ")).replace(DENIAL, " ");
  return !message.mediaOnly && !isAttributed(raw) && !REPORT.test(undenied) && !(SEEN_AD.test(undenied) && !RECRUIT_CALL.test(undenied))
    && vpnSearchShill(message, raw);
}
// The same actor's endorsement after a confirmed shill ("я на шифре примерно полгода… Мне прям нравится)"): see bot.ts.
export const vpnEndorsement = (message: ModerationMessage): boolean => !message.mediaOnly
  && message.text.trim().length <= VPN_SHILL_LENGTH && VPN_ENDORSEMENT.test(promoText(message.text));

function isAttributed(raw: string): boolean {
  const name = ATTRIBUTED.exec(raw)?.[0];
  if (!name) return false;
  const words = promoText(name);
  return !HEADER.test(words) && !GIG.test(words) && !RECRUITS.test(words) && !JOB_WORD.test(words);
}

// A link Telegram shows without its scheme ("x.sbs", "jobs.example.com/apply"), found in the raw text so Cyrillic words
// that fold to Latin lookalikes ("тут.сом") never count. Only known endings count, so file names ("README.md", "spec.pdf"),
// frameworks ("Node.js") and missing spaces ("here.Thanks") are no link. An ending is lowercase or all caps, so a capitalised
// word after a missing space ("here.Today", "HR.Pro") is none either. Labels are bounded, so long runs stay linear (#561).
const TLDS = "com|net|org|info|biz|io|co|me|app|dev|site|online|website|store|shop|xyz|top|sbs|cyou|bond|lol|cc|in|su|click|live|life|link|pro|vip|club|fun|space|icu|cfd|buzz|today|world|work|jobs|tech|digital|best|win|one|monster|rest|homes|quest|beauty|hair|skin|makeup|autos|boats|yachts|mom|pw|ru|ua|kz|by|uz|eu|pl|de|uk|us";
const BARE_LINK = new RegExp(`(?<![\\p{L}\\p{N}@._/\\-])(?:[a-zA-Z0-9][a-zA-Z0-9-]{0,40}\\.){1,3}(?:${TLDS}|${TLDS.toUpperCase()})(?![\\p{L}\\p{N}_\\-]|\\.[\\p{L}\\p{N}])`, "gu");
// A missing space before an everyday word that is also an ending ("details here.one more thing", "in bio.me and my team")
// is prose: a single label with such an ending, followed by a space and a lowercase Latin word, is no domain. A domain at
// the end, before an emoji or before Cyrillic text ("x.online и зарабатывай") still counts, and so does "info.sbs". The
// cost: such a real domain right before English words ("earn.me and apply") reads as prose.
const PROSE_ENDING = /^[a-zA-Z0-9-]+\.(?:one|me|in|us|co|by|today|work|life|live|best|win|fun|rest|world|mom)$/u;
const gluedProse = (domain: string, offset: number, raw: string) => PROSE_ENDING.test(domain) && /^ [a-z]/u.test(raw.slice(offset + domain.length, offset + domain.length + 2));
// A post ends on its hidden link's words ("Описание здесь👉", "Подробнее."), so only such an ending gets the placeholder:
// a question ("…кто тут так зарабатывает?") or a plea ("…напишите") under a shared article stays unlinked. Emoji and
// arrows are already spaces in promo text; the tail is one class run anchored at the end, so it stays linear.
const LINK_END = re("‹(?:здесь|тут|сюда|ниже|подробн\\p{L}*|детал\\p{L}*|описани\\p{L}*|ссылк\\p{L}*|перейт\\p{L}*|переход\\p{L}*|жми|нажми|here|details?|below|link|apply)[\\s.!:\\-–—]*$");
const LINK_TAIL = /(?<![\s.!:\-–—])[\s.!:\-–—]+$/u;
// A member passing on what an article or others say ("Читал статью…", "пишут, курьеры получают…", "according to this
// article") points at a source, not a contact. Only relaying wording counts, so an ad's "пишешь статьи", "source of
// income", "article reviews" or "отзывы говорят сами за себя" still gets its link.
const RELAYED = any(
  "‹(?:читал|прочитал|прочла|нашёл|нашел|нашла|увидел|наткнул)\\p{L}*\\s(?:\\p{L}+\\s){0,2}?стать",
  "‹в стать(?:е|ях)›|‹(?:пишут|говорят)(?:,|\\sчто›)",
  "‹(?:read|found|saw) (?:an|this|that|the) article›|‹(?:this|that) article›|‹in (?:an|the|this) article›|‹according to›|‹they say›",
);
// A member who tells how they found their own job and links their own write-up ("Нашла удалённую работу, … рассказала
// подробнее здесь"). Only one person's write-up counts, so a recruiter's "описали здесь" keeps its link, and the post must
// tell the author's own job without an offer or a hire (#561).
const OWN_WRITE_UP = any("‹(?:рассказал|написал|описал)а?\\s(?:\\p{L}+\\s){0,2}?(?:здесь|тут)›", "‹i (?:wrote|posted|blogged)(?: about it| more)? (?:here|below)›");
const FOUND_JOB = any("‹(?:нашл[аи]|нашёл|нашел|устроил(?:ся|ась)) (?:\\p{L}+ ){0,2}?работ", "‹(?:i )?(?:found|got|landed) (?:a|an|my) (?:[\\p{L}-]+ ){0,2}?job›");
const OFFERS_WORK = any("‹предлага\\p{L}*", "‹(?:offer|offering|we offer|hiring)›");
const ownWriteUp = (text: string) => OWN_WRITE_UP.test(text) && (FOUND_JOB.test(text) || OWN_JOB.test(text))
  && !RECRUITS.test(text) && !OFFERS_WORK.test(text) && !hires(text);
// The side-gig contact check reads a bare domain as a link, and a hidden text link (Telegram keeps its URL out of the
// text) as one placed where an original post's words end: "Описание здесь👉" with "здесь" linked. A forward ending that
// way is a shared article ("…Подробнее"), so it stays unlinked, and so does a member's own relayed article. The link is a
// placeholder: its own path is no contact.
function linkedText(message: ModerationMessage, raw: string, text: string): string {
  const bare = raw.replace(QUOTED, " ").replace(BARE_LINK, (domain, offset: number, source: string) => gluedProse(domain, offset, source) ? domain : `https://${domain}`);
  const linked = bare === raw.replace(QUOTED, " ") ? text : promoText(bare);
  return message.embeddedLinks.length && !message.isForwarded && LINK_END.test(linked) && !RELAYED.test(text) && !ownWriteUp(text)
    ? `${linked.replace(LINK_TAIL, "")} https://link` : linked;
}

// #634: a hijacked account summons bots first ("@meaitbi12bot @meaitbi13bot"), then posts its ad or a "the chat moved, go
// here" link. The opener is nothing but mentions of two or more distinct bot usernames; one bot in a sentence ("спроси
// @somebot", "/start@somebot") stays conversation. The known campaign bots also count alone. A reply to another member's
// message is a member summoning bots to it, so it stays with the model.
const BOT_MENTION = /@[a-z][a-z0-9_]{0,29}bot(?![a-z0-9_])/giu;
const SEED_BOT = /^@meaitbi\d{1,4}bot$/iu;
export function botSummon(message: ModerationMessage): boolean {
  if (message.mediaOnly || repliesToMember(message)) return false;
  const raw = message.text.trim();
  if (raw.length > 400) return false;
  const bots = new Set((raw.match(BOT_MENTION) ?? []).map((bot) => bot.toLowerCase()));
  return (bots.size >= 2 || [...bots].some((bot) => SEED_BOT.test(bot))) && !/[\p{L}\p{N}_@/]/u.test(raw.replace(BOT_MENTION, " "));
}

// #634: after a summon opener the same actor's next message that carries a link, a handle or URL buttons goes as the ad it
// announced (`bot_summon_linked`, decided in src/bot.ts): the "chat moved, everyone go here" post has no promo words of its own.
const LINKISH = /@[a-z][a-z0-9_]{3,}|https?:\/\/|(?:t|telegram)\.(?:me|dog)\/|tg:\/\//iu;
const BARE_LINK_ONE = new RegExp(BARE_LINK.source, "u");
export function carriesLink(message: ModerationMessage): boolean {
  if (message.inlineButtons?.length) return true;
  if (message.mediaOnly) return false;
  return message.embeddedLinks.length > 0 || LINKISH.test(message.text) || BARE_LINK_ONE.test(message.text);
}

// #634: Chinese part-time-job and group-join recruitment ("飞机加群小兼职壹个二十 @Mizetz" ten times, then "联络 @Mizetz", scored
// 0.68–0.88 by sender and context). An offer word (兼职, 日结, 招聘, 佣金…, or a looser 赚钱/拉群/接单 next to a pay amount) and a
// contact handle or link: after a contact word ("联系：@…", "联/系 @…", "飞机 @…"), closing the offer's line, or alone on a line.
// Members talk about such jobs constantly, so an @-addressed remark ("@x 兼职粉可以讲讲吗"), a question, a seeker ("求兼职",
// "有没有兼职"), a warning ("小心骗子") and an answer to a member's job question stay with the model. Only an unmistakable contact
// (联系/私聊… or 飞机：right before the handle, or a bot handle) is `cjk_job_spam`; a bare mention, a link alone, or an ad with
// unrelated lines around it is `cjk_job_mention`, deleted only at CJK_MENTION_MIN_SCORE.
const HAN = /\p{Script=Han}/gu;
const CJK_OFFER = /兼[职職]|日[结結入赚賺薪]|[诚誠急]招|招(?:聘|募|人|工|收|代理)|高薪|[佣傭]金|副[业業]|刷[单單]|返(?:利|[佣傭])|躺[赚賺]|[秒现現][结結]|[稳穩包][赚賺]|[无無免]押|小白可[做带帶]|手机[挂掛]机|带[单單]|搬砖|搬磚/u;
const CJK_LOOSE = /[赚賺挣掙](?:钱|錢)|拉(?:人|群)|[加进進]群|[做接][单單]|工[资資]|薪[资資]|收[入益]|[结結]算/u;
// A number starts only where a run of numerals starts: 万/千/百 are both numerals and units, so a match tried inside a long run
// would backtrack over the rest of it at every position (quadratic on "二" × 4096).
const CJK_NUMERAL = "一二两兩三四五六七八九十百千万萬壹贰貳叁參肆伍陆陸柒捌玖拾佰仟";
const CJK_NUM = `(?:(?<!\\d)\\d+(?:[.,]\\d+)?|(?<![${CJK_NUMERAL}])[${CJK_NUMERAL}]+)`;
const CJK_PAY = new RegExp(`${CJK_NUM}\\s?(?:元|块|塊|米|u|usdt|rmb|k|w|万|萬|千|百|[个個]|[单單]|起)|[一每壹单單](?:[个個单單]|人)\\s?${CJK_NUM}`, "iu");
// A contact word, with the separators these ads put inside it ("联/系", "联-系"), then a handle or link within a few characters.
const sep = (word: string) => [...word].join("[\\s/|\\\\.·*\\-_]{0,2}");
// Words that only ever ask to be contacted, and words that also have an everyday sense (坐飞机, 做客服, 报名参加).
const CJK_CONTACT_SURE = ["联系", "聯繫", "联络", "聯絡", "私聊", "私信", "私我", "加我", "咨询", "諮詢", "详询", "詳詢", "滴滴", "找我", "戳我"].map(sep).join("|");
const CJK_CONTACT_EVERYDAY = ["飞机", "飛機", "电报", "電報", "客服", "对接", "對接", "报名", "報名", "商务", "商務", "机器人", "機器人", "双向", "雙向"].map(sep).join("|");
const CJK_CONTACT_WORD = `${CJK_CONTACT_SURE}|${CJK_CONTACT_EVERYDAY}`;
const CJK_HANDLE = "(?:@[a-z][a-z0-9_]{3,}|(?:https?://)?(?:t|telegram)\\.me/\\S+|https?://\\S+)";
const CJK_CONTACT = new RegExp(`((?:${CJK_CONTACT_WORD}|tg|telegram)[^\\n@]{0,6}?)${CJK_HANDLE}`, "giu");
const CJK_CONTACT_ALL = new RegExp(CJK_CONTACT_WORD, "gu");
const CJK_CONTACT_SURE_START = new RegExp(`^(?:${CJK_CONTACT_SURE}|tg|telegram)`, "iu");
// An everyday word counts only right before the handle ("飞机：@x", "双/向/联/系：@x_bot"), and not as a verb's object.
const CJK_CONTACT_DIRECT = new RegExp(`^(?:${CJK_CONTACT_EVERYDAY})[\\s:：/|\\\\.·*\\-_]*$`, "u");
const CJK_CONTACT_AS_OBJECT = /[做当當坐下上乘搭是去在]$/u;
const HAN_ONE = /\p{Script=Han}/u;
const CJK_CONTACT_CASUAL = /有事|急事|有空|有疑问|有疑問|有问题|有問題|的话|的話|有需要/u;
// A job everyone already knows about ("那个日结兼职", "上次说的", "刷单返佣那事"): pointed back at, not offered.
const CJK_KNOWN_JOB = /那[个個件]|那[事种種]|[这這][件事]|上次|之前[说說提]|刚[才说說]|剛[才說]/u;
// The member's own doubt or inexperience ("我不懂", "这个我不熟", "这些我没做") in any clause before the handle, on the contact's line
// or the one above it: a remark about the job, so a hand-off at most. Ads speak for the firm ("我们/我司/我这里不收押金") and deny
// fees ("找我不收费", "我从不收押金").
const CJK_FIRM = "[们們司方]|[这這](?:边|邊|里|裡)?|公司|[团團][队隊]";
const CJK_OWN_DOUBT = new RegExp(`我(?!${CJK_FIRM})[^我，,、。！？!?；;:：\\n]{0,3}?(?:[没沒未]|不(?!收|要[钱錢]))`, "u");
// A spoken closing particle on an offer clause ("日结兼职这个我不懂啊"); an ad's call to join ("一起赚钱吧", "快来吧") is no remark.
// Clauses are cut at punctuation, line breaks and spaces here ("日结兼职一天100块啊 联系 @x").
const CJK_OFFER_PARTICLE = /[啊吧哦呢][~～!！.。]*$/u;
const CJK_PARTICLE_CLAUSE = /[，,、。！？!?；;:：\s]+/u;
const CJK_CALL_TO_JOIN = /[来來]|一起|快|赶紧|趕緊/u;
// A clause after the handle in the member's own voice ("联系 @x，我试过还行"): talk about the contact, not an ad's call to action
// ("我带你", "我等你", "我手把手教", "我24小时在线").
const CJK_OWN_AFTER = new RegExp(`^\\s*我(?!${CJK_FIRM}|[带帶]你|等你|手把手|\\d|全天|[随隨]时|[随隨]時|在[线線])`, "u");
// A question without its mark: how, where, how much, when, "A不A" ("靠不靠谱"), or 吗/呢 inside the line.
const CJK_ASKS_HOW = /怎[么麼样樣]|在哪|哪[里裡儿兒个個家]|[吗嗎呢]|多少|[几幾]|什[么麼]时候|什[么麼]時候|(\p{Script=Han})[不没沒]\1/u;
// The offer itself reads as an ad: pay, an offer word only ads use ("日赚", "诚招", "躺赚"), a selling idiom, or two offer words
// ("日结兼职"). A bare 兼职 or 副业 next to a contact is a member's hand-off ("兼职上班中，紧急联系 @x").
const CJK_OFFER_ALL = new RegExp(CJK_OFFER.source, "gu");
const CJK_OFFER_PITCH = /日[入赚賺薪]|[诚誠急]招|招(?:聘|募|工|收|代理)|躺[赚賺]|[秒现現][结結]|[稳穩包][赚賺]|[无無免]押|小白可[做带帶]|手机[挂掛]机|带[单單]/u;
const CJK_AD_IDIOM = /手机就能|手機就能|在家就能|轻松|輕鬆|小白|宝妈|寶媽|[无無零]门槛|[无無零]門檻|月入|日入|名[额額]有限|不封顶|不封頂|多劳多得|多勞多得/u;
const CJK_BOT_HANDLE = /@[a-z][a-z0-9_]{1,}bot\b/u;
// Without a contact word only a Telegram handle or t.me link advertises; a trailing article URL or an @-address on a remark does not.
const CJK_TG_HANDLE = "(?:@[a-z][a-z0-9_]{3,}|(?:https?://)?(?:t|telegram)\\.me/\\S+)";
// What may trail a handle at the end of a line: punctuation, and emoji, symbols, variation selectors and joiners ("@x 🔥").
const CJK_TAIL = "[\\s.!。！~～)）\\p{S}\\p{Extended_Pictographic}\\p{M}\\p{Cf}]*";
const CJK_LINE_END = new RegExp(`${CJK_TG_HANDLE}${CJK_TAIL}$`, "iu");
const CJK_LINE_ALONE = new RegExp(`^[\\s:：>»→-]*${CJK_TG_HANDLE}${CJK_TAIL}$`, "iu");
// Question, past/aspect particles, negation, first person, thanks: a remark addressed to someone, not an ad line.
const CJK_REMARK = /[吗嗎呢吧了啊呀么麼的不没沒我谢謝感怎咋?？]/u;
const CJK_LINE_START = /^\s*@[a-z][a-z0-9_]{3,}/iu;
// A contact word in conversation: about a topic ("返佣的问题请联系客服", "副业的事"), third person ("他知道"), own experience or not
// knowing ("我做过", "不清楚"), putting it off ("回头再说"), done or thanked ("问了客服 @x", "我联系过 @x", "谢谢客服 @x",
// "收到了"). Ads speak in their own idioms ("加我", "你直接私聊", "不是骗子", "不封顶", "有意的话", "欢迎您咨询", "了解详情",
// "月入过万", "看过来", "有什么不懂的问题", "我们的事业"), so a bare 我/你/不/的 is no remark here. It is read only in the clauses
// that carry the offer word and in the contact clause up to the handle: ads put "名额满了", "感谢信任", "做过的都说好" elsewhere.
const CJK_CONTACT_REMARK = /的事(?![业業务務])|(?<!不懂|任何|什么|什麼)的(?:问题|問題)|(?<!其)[他她]|我(?:做过|做過|干过|幹過|觉得|覺得|知道|听说|聽說|朋友|同事)|不(?:清楚|知道|太|了解|确定|確定)|回[头頭]|再[说說]|(?<![来來])了(?![解結结])|(?<![错錯超])[过過](?![万萬千百亿億\d来來])|[谢謝]|回[复覆]|[坏壞]|收到/u;
const CJK_CLAUSE = /[，,、。！？!?；;:：]/u;
// An advertised contact closes its clause: only punctuation, emoji, a sign-off ("谢谢") or an ad's call to action ("了解详情",
// "领取任务", "即可", "速来", "(24小时在线)", "名额有限") follows the handle, or an offer or pay clause ("联系 @x 日结200").
// Conversation goes on after the person it names ("你联系 @x 就行", "客服 @x 说的", "@x 回复了").
// Each call to action is listed with its own endings: a free window would let "了解一下就行", "咨询就好", "在线的那个" through.
const CJK_AD_TAIL = "谢谢|謝謝|感谢|感謝|了解(?:详情|詳情|更多)?|(?:免费|免費)?(?:咨询|諮詢)(?:详情|詳情)?|详询|詳詢|领取(?:任务|福利)?|領取(?:任務|福利)?|即可|速来|速來|备注(?:兼职|来意|[a-z0-9]{1,8})?|備註(?:兼職|來意|[a-z0-9]{1,8})?|报名|報名|(?:24\\s?(?:小时|小時|h)|随时|隨時)?在[线線]|名[额額](?:有限)?|欢迎(?:咨询|私聊|加入)?|歡迎(?:諮詢|私聊|加入)?|带你[赚賺](?:钱|錢)|帶你[赚賺](?:钱|錢)|马上开始|馬上開始|[(（][^)）\\n]{0,16}[)）]";
const CJK_HANDLE_CLOSES = new RegExp(`^${CJK_TAIL}(?:(?:${CJK_AD_TAIL})${CJK_TAIL})?(?:$|[，,、；;。！!])`, "u");
// A line an ad carries around its offer: job and pay words, a contact, a call to action, its selling points, or only emoji.
const CJK_AD_CONTENT = new RegExp(`${CJK_OFFER.source}|${CJK_LOOSE.source}|${CJK_PAY.source}|${CJK_CONTACT_WORD}|${CJK_HANDLE}|${CJK_AD_TAIL}`
  + "|项目|項目|风险|風險|稳定|穩定|长期|長期|多劳多得|多勞多得|轻松|輕鬆|手机|手機|在家|无门槛|無門檻|零门槛|零門檻|^[^\\p{L}]*$", "iu");
// The clause after a closed contact may still be talk about it: "联系 @x，他们说一周", "客服 @x，谁试过", "…，我也不清楚". Ads close on
// a rhetorical question ("还在等什么？", "谁来谁赚", "手把手教你怎么做"), which cjkJobSpam drops before reading the lines.
const CJK_TALK_AFTER = /[?？吗嗎呢谁誰怎咋]|(?<!其)[他她]|不(?:清楚|知道|太|了解|确定|確定)|我(?:也|做过|做過|觉得|覺得|知道|听说|聽說)/u;
const CJK_RHETORIC = /(?:[还還](?:在)?(?:等|犹豫|猶豫)(?:什[么麼])?|谁来谁[赚賺]|誰來誰賺|教你怎[么麼])[?？呢吗嗎]*/gu;
// "兼职的话可以问问 @friend", "兼职这块找 @bob": a member pointing at someone to ask, not a contact the line advertises.
const CJK_POINTS_AT = /[问問]|请教|請教|认识|認識|朋友|同事|老师|老師|找(?!我)/u;
// Seeking work, asking or warning, not offering; "找兼职的朋友看过来" and "想做兼职的朋友联系 @x" call seekers to an ad.
// Ads deny being a scam ("不是骗子", "非诈骗"), so a denial is no warning.
const CJK_SEEK = /(?:找(?!我)|(?<![要需追请請])求|想[找做要]|在找|有没有|有沒有|谁有|誰有|哪里有|哪裡有|哪有|求介[绍紹]|求推荐|求推薦)[^\n。！？!?]{0,4}?(?:兼[职職]|副[业業]|工作|活|事做|[赚賺挣掙](?:钱|錢))(?!的(?:朋友|人|看|来|來|宝|寶|姐妹|兄弟|伙伴|夥伴|小伙伴|进|進|加|私|联|聯|速|赶|趕))/u;
// An ad's hook asks the reader whether they want work ("想做兼职吗", "有想做兼职的吗？"): no seeker, so it is dropped before CJK_SEEK.
const CJK_SEEK_HOOK = /有?想[找做要][^\n。！？!?]{0,4}?(?:兼[职職]|副[业業]|工作|活|事做|[赚賺挣掙](?:钱|錢))的?[吗嗎]/gu;
// Around a quoted ad: an introduction before it ("这人天天发：", "又来了", "你们看这个") or talk after it ("烦不烦", "谁能处理一下",
// "是真的假的？"). An ad's own hook before the offer may ask ("缺钱吗？"), so only an introduction counts there.
const CJK_QUOTE_INTRO = /天天|大家看|群里|群裡|又有|又[来來发發是]|[这這]人|[这這]个人|[这這]家伙|看[这這]个|看[这這]個|你[们們]看|[这這]种|[这這]種/u;
const CJK_TALK_LINE = /[?？吗嗎呢谁誰怎咋烦煩]|处理|處理|真的假的|有人|管管|[这這][种種]|明显|明顯|笑死|哈哈|无语|無語|离谱|離譜/u;
// An admin is addressed, not hired: "管理员，…", "请管理…"; "诚招群管理" is the ad.
const CJK_REPORT = /骗|騙|诈|詐|假的|是假|小心|当心|當心|警惕|举报|舉報|别信|別信|不要信|曝光|拉黑|广告|廣告|垃圾|踢了|封了|删了|刪了|(?:^|[\s,，。！!?？@])管理(?:[员員]|$|[\s,，。！!?？呢在快来來看踢删刪封处處])|[请請]管理/u;
// A rule reminder bans the job posts before it names any: "禁止发兼职日结，违者踢", "本群严禁招聘兼职", "不准在本群发兼职". The ban
// sits right before the first job word, with at most "在本群", "一律" and a posting verb between, it states no pay, and every clause,
// whole, is one a reminder is made of: a ban on the job posts ("日结类一律不准发"), a heading ("群规第三条"), the penalty ("违者踢出",
// "再发就踢"), or where to ask ("有事私聊 @admin", "要发联系群主"). An ad bans things after its offer ("兼职日结，禁止中介") or before
// it ("禁止学生兼职", "【严禁未成年】兼职"), and around a disclaimer it pitches, in words no list can hold ("禁止刷单，正规兼职日结",
// "禁止兼职！想赚米的私我", "严禁兼职中介直招日结", "兼职日结群主担保", "诚招兼职群管理"), so any other clause makes it no reminder.
const CJK_JOB_WORD = /兼[职職]|日[结結]|招聘|招人|刷[单單]|副[业業]/u;
const CJK_BAN = "禁止|严禁|嚴禁|不准(?![时時确確])|不许|不許|不允许|不允許|请勿|請勿";
const CJK_RULE_PLACE = "(?:[在于於]?(?:本|此|该|該|[这這][个個])?群[里裡内內中]?)?";
const CJK_RULE_VERB = "(?:[发發](?:布|佈|帖|送)?|张贴|張貼|转发|轉發|招)?";
const CJK_BAN_BEFORE = new RegExp(`(?:${CJK_BAN})${CJK_RULE_PLACE}(?:一律)?${CJK_RULE_VERB}$`, "u");
const CJK_RULE_OBJECT = "(?:兼[职職]|日[结結]|招聘|招人|刷[单單]|副[业業]|、|和|及|[类類]|的|信息|[资資][讯訊]|广告|廣告|[东東]西|消息|[项項]目)+";
const CJK_RULE_BAN = new RegExp(`^${CJK_RULE_PLACE}(?:(?:${CJK_BAN})${CJK_RULE_PLACE}(?:一律)?${CJK_RULE_VERB}${CJK_RULE_OBJECT}`
  + `|${CJK_RULE_OBJECT}(?:一律)?(?:${CJK_BAN})${CJK_RULE_VERB})$`, "u");
const CJK_RULE_HEADING = /^(?:本?群[规規]|群公告|公告|温馨提示|溫馨提示|提醒|注意|再[说說]一遍)?(?:第?[一二三四五六七八九十\d]+[条條])?(?:[谢謝][谢謝](?:配合|合作)?)?$/u;
const CJK_RULE_PENALTY = /^(?:[违違](?:者|[规規]者?)(?:直接|一律)?|(?:再[发發]|[发發]了)(?:就|直接)?|直接|一律)?(?:踢|踢出|踢人|移出|封|封[号號]|禁言|拉黑)(?:群|[处處]理)?$|^[请請]?管(?:一下|管)$/u;
const CJK_RULE_ASK = /^(?:有事|有[问問]题|有[问問]題|要[发發]|[违違][规規]|[举舉][报報])?[请請]?(?:[联聯][系繫络絡]|找|私聊|私信|咨询|諮詢|[问問])(?:群主|管理[员員]?|admin)?$/u;
// Clauses split on punctuation, spaces and brackets, but not on "、", which lists the banned jobs; handles are dropped.
const CJK_RULE_CLAUSE = /[\s,，。.！!？?；;:：()（）【】\[\]『』「」《》]+/u;
const CJK_EARNING = /\d{2,}|日[赚賺入薪]|月[入薪]|[时時]薪|一[单單]一[结結]/u;
const cjkRuleClause = (clause: string) => !clause || CJK_RULE_BAN.test(clause) || CJK_RULE_HEADING.test(clause)
  || CJK_RULE_PENALTY.test(clause) || CJK_RULE_ASK.test(clause);
const cjkRuleReminder = (raw: string) => {
  // Handles go first: an admin's "@admin_88" states no pay.
  const text = raw.replace(/@[a-z0-9_]+/gu, " ");
  const job = CJK_JOB_WORD.exec(text);
  return Boolean(job) && CJK_BAN_BEFORE.test(text.slice(0, job!.index)) && !CJK_PAY.test(text) && !CJK_EARNING.test(text)
    && text.split(CJK_RULE_CLAUSE).every(cjkRuleClause);
};
const CJK_DENIAL = /(?:不是|绝不是|絕不是|并非|並非|非|绝非|絕非|绝不|絕不|不|没有|沒有|无|無|拒绝|拒絕)(?:骗子?|騙子?|诈骗|詐騙|骗局|騙局|广告|廣告|假的)/gu;
// A question may end on the person it asks: "日结的那种工作靠谱吗 @bob".
const CJK_QUESTION = new RegExp(`[?？吗嗎呢么麼]${CJK_TAIL}(?:@[a-z][a-z0-9_]{3,}${CJK_TAIL})*$`, "iu");
// Pay that has not arrived is a complaint, not an offer: "佣金还没到账", "工资一直不发".
const CJK_UNPAID = /(?:[佣傭]金|工[资資]|薪[资資]|收[入益]|返利|返[佣傭]|日[结結]|兼[职職])(?:[还還都也]|一直)?(?:没有?|沒有?|未|不)(?:[到发發给給结結付打]|到[账帳])/gu;
const CJK_ASKS = /[?？吗嗎呢]|[找求]|有没有|有沒有|谁|誰|哪/u;
const CJK_TOPIC = /兼[职職]|工作|副[业業]|[赚賺挣掙](?:钱|錢)|招|活/u;
// An answer to another member's question about work.
const answersCjkJob = (message: ModerationMessage) => (message.preview ?? []).some((item) => item.sourceKind !== "channel"
  && item.sourceAuthor !== "same_author" && Boolean(item.text?.trim()) && CJK_ASKS.test(item.text!) && CJK_TOPIC.test(item.text!));
function cjkJob(message: ModerationMessage): false | "ad" | "mention" {
  if (message.mediaOnly) return false;
  const raw = message.text.replace(QUOTED, " ").normalize("NFKC").toLowerCase();
  if ((raw.match(HAN) ?? []).length < 4) return false;
  if (CJK_REPORT.test(raw.replace(CJK_DENIAL, " ")) || cjkRuleReminder(raw) || CJK_SEEK.test(raw.replace(CJK_SEEK_HOOK, " "))) {
    return false;
  }
  // A rhetorical closing ("还在等什么？") asks nothing, so it neither makes the offer a question nor the contact talk.
  const lines = raw.replace(CJK_RHETORIC, " ").split("\n").map((line) => line.trim()).filter(Boolean);
  // An offer line: an offer word, or a looser earning word with an amount, in a clause that asks nothing.
  const offers = (line: string) => line.split(/(?<=[。！？!?；;])/u).map((clause) => clause.replace(CJK_UNPAID, " "))
    .some((clause) => !CJK_QUESTION.test(clause) && (CJK_OFFER.test(clause) || CJK_LOOSE.test(clause) && CJK_PAY.test(clause)));
  if (!lines.some(offers)) return false;
  const body = lines.join("\n");
  const pitched = CJK_PAY.test(body) || CJK_OFFER_PITCH.test(body) || CJK_AD_IDIOM.test(body)
    || new Set(body.match(CJK_OFFER_ALL)).size >= 2;
  // A remark about the job sits in its offer clauses, on the contact's line or the one before ("兼职的问题\n请联系客服 @x").
  const offerRemark = (line = "") => line.split(CJK_CLAUSE)
    .some((clause) => (CJK_OFFER.test(clause) || CJK_LOOSE.test(clause)) && CJK_CONTACT_REMARK.test(clause));
  // "ad" when the contact is unmistakable, "mention" when the words also have an everyday sense, false when it is no contact.
  const contactAt = (line: string, index: number): false | "ad" | "mention" => {
    if (CJK_LINE_START.test(line)) return false;
    let found: false | "ad" | "mention" = false;
    for (const match of line.matchAll(CJK_CONTACT)) {
      const after = line.slice(match.index + match[0].length), next = after.split(CJK_CLAUSE)[0]!;
      const closes = (CJK_HANDLE_CLOSES.test(after) || offers(next) || CJK_PAY.test(next))
        && !CJK_TALK_AFTER.test(after.split(CJK_CLAUSE)[1] ?? "");
      const before = line.slice(0, match.index + match[1]!.length).split(CJK_CLAUSE).at(-1)!;
      if (!closes || CJK_CONTACT_REMARK.test(before) || offerRemark(line) || offerRemark(lines[index - 1])) continue;
      // Unmistakable: 联系/私聊/咨询… (or tg) with nothing but other contact words between it and the handle ("联系客服 @x"), or
      // 飞机/客服/电报… right before the handle and not as an object ("飞机：@x", not "坐飞机回家 @x", "副业做客服 @x").
      const gap = match[1]!.replace(CJK_CONTACT_SURE_START, "").replace(CJK_CONTACT_ALL, "").replace(/[我方式即可]/gu, "");
      const sure = CJK_CONTACT_SURE_START.test(match[1]!) && !HAN_ONE.test(gap)
        || CJK_CONTACT_DIRECT.test(match[1]!) && !CJK_CONTACT_AS_OBJECT.test(line.slice(0, match.index));
      // A hand-off ("有事联系 @x", "副业的话联系 @x") or a question without its mark ("日结工资怎么算，联系 @x") reads like an ad too.
      const upToHandle = `${lines[index - 1] ?? ""}\n${line.slice(0, match.index + match[1]!.length)}`;
      const casual = CJK_CONTACT_CASUAL.test(before) || CJK_KNOWN_JOB.test(line) || CJK_OWN_DOUBT.test(upToHandle)
        || CJK_OWN_AFTER.test(after.split(CJK_CLAUSE)[1] ?? "")
        || line.split(CJK_CLAUSE).some((clause) => (CJK_OFFER.test(clause) || CJK_LOOSE.test(clause)) && CJK_ASKS_HOW.test(clause))
        || upToHandle.split(CJK_PARTICLE_CLAUSE).some((clause) => (CJK_OFFER.test(clause) || CJK_LOOSE.test(clause))
          && CJK_OFFER_PARTICLE.test(clause) && !CJK_CALL_TO_JOIN.test(clause));
      if (sure && !casual && pitched) return "ad";
      found = "mention";
    }
    return found;
  };
  // An offer line ending on a bare mention ("兼职日结 @x") reads the same as a remark to a friend ("兼职太累 @x", "刷单都是坑 @x",
  // "兼职送外卖一单5块 太累 @x"), so it is a "mention" match, which bot.ts deletes only at CJK_MENTION_MIN_SCORE. Only a bot handle
  // makes it an ad outright: members address people, not bots ("博彩副业 @x_bot").
  // A handle alone on its line belongs to the nearest offer line (above it, else below), which must not be a remark
  // ("我也在做兼职，挺累的\n@x").
  const offerAt = lines.map(offers);
  const nearestOffer = (index: number) => lines[offerAt.lastIndexOf(true, index)] ?? lines[offerAt.indexOf(true, index)] ?? "";
  const alone = (line: string, index: number) => CJK_LINE_ALONE.test(line)
    && !offerRemark(nearestOffer(index)) && !CJK_TALK_AFTER.test(nearestOffer(index));
  // Only the clause that ends on the handle is read for remark words: an ad may open on a hook ("缺钱吗？兼职日结 @x").
  const lineEnd = (line: string) => offers(line) && CJK_LINE_END.test(line) && !CJK_LINE_START.test(line) && !CJK_POINTS_AT.test(line)
    && !CJK_REMARK.test(line.split(CJK_CLAUSE).at(-1)!) && !CJK_TALK_AFTER.test(line.split(CJK_CLAUSE).at(-1)!) && !offerRemark(line);
  const contacts = lines.map(contactAt);
  let tier: false | "ad" | "mention" = lines.some((line, index) => contacts[index] === "ad"
    || (alone(line, index) || lineEnd(line)) && CJK_BOT_HANDLE.test(line))
    ? "ad" : lines.some((line, index) => contacts[index] || alone(line, index) || lineEnd(line)) ? "mention" : false;
  if (!tier || answersCjkJob(message)) return false;
  // A member quoting the ad to complain about it: an introduction before its first line, or talk after its last. Any other line
  // around it that is no ad content ("截图给你们", "服了") leaves the call to the model, as a mention.
  const adIndexes = lines.flatMap((line, index) => offers(line) || CJK_LINE_ALONE.test(line) || contacts[index] ? [index] : []);
  const first = adIndexes[0]!, last = adIndexes.at(-1)!;
  const around = [...lines.slice(0, first), ...lines.slice(last + 1)];
  if (lines.slice(0, first).some((line) => CJK_QUOTE_INTRO.test(line)) || lines.slice(last + 1).some((line) => CJK_TALK_LINE.test(line))) {
    return false;
  }
  if (tier === "ad" && around.some((line) => !CJK_AD_CONTENT.test(line))) tier = "mention";
  return tier;
}

/** #634: Chinese job recruitment with an advertised contact (`cjk_job_spam`). */
export const cjkJobSpam = (message: ModerationMessage): boolean => cjkJob(message) === "ad";

// #668: "‼️ Чат переносится в новую группу. Нажмите на этот текст, чтобы перейти в группу 💬 Затем нажмите кнопку «Начать»…",
// posted by a guest bot "for" a hijacked member (its hidden link opens the bot). The chat or group itself moves to a new (another,
// backup) chat or group, and the reader is told to tap this text or press Start; or the chat, group or channel itself (its noun)
// is said to move and a bot's ?start= link (visible, hidden or on a button) is the way there. A move of people ("Переезд в
// Сербию", "we're moving to Lisbon") next to a bot link is no chat moving. A member saying where the chat moved ("we moved to @newchat",
// "группа переехала, ссылка в описании"), a chat that moves to a server, Discord or Friday, "the chat is moving fast", a generic
// "click here", and a bot's own help ("нажмите Start, чтобы начать") stay with the model. So does anyone asking about the lure or
// passing it on ("Бот пишет что чат переносится…, это правда?", "Мне пришло что…", "Опять этот бот: …", "у Карины угнали аккаунт"):
// any question mark, a reporting verb, "again", a hijack word, or "this bot".
const CHAT_NOUN = "(?:чат|чатик|группа|группу|беседа|беседу|сообщество|канал|chat|group|community|channel)";
const NEW_CHAT = "(?:(?:нов|друг|резервн|запасн)\\p{L}* (?:чат|групп|бесед)\\p{L}*|(?:a |the |our )?(?:new|another|backup|reserve) (?:chat|group)›)";
const MOVE_VERB = "(?:переносится|переносим\\p{L}*|перенесен\\p{L}*|перенесл\\p{L}*|переезжает|переехал\\p{L}*|перемещ\\p{L}*|мигрир\\p{L}*"
  + "|moving›|moved›|migrat\\p{L}*|relocat\\p{L}*|transferr\\p{L}*|switching›|switched›)";
// The chat's own move, anywhere: "Группа переехала", "the group has moved", "Чат переехал:".
const CHAT_MOVES_AT_ALL = re(`‹${CHAT_NOUN}› (?:[\\p{L}'’-]+ ){0,2}?${MOVE_VERB}`);
// ...to a new chat or group: "Чат переносится в новую группу", "Мы переходим в новый чат", "we're moving to a new group".
const CHAT_MOVES_TO_NEW = any(
  `‹${CHAT_NOUN}› (?:[\\p{L}'’-]+ ){0,2}?${MOVE_VERB} (?:в|на|to|into) ${NEW_CHAT}`,
  `‹(?:мы )?(?:переезжаем|переехали|переносимся|перенеслись|переходим|переезд\\p{L}*) (?:\\p{L}+ ){0,2}?(?:в|на) ${NEW_CHAT}`,
  `‹(?:we|we're|we’re|we've|we’ve)› (?:[\\p{L}'’]+ ){0,2}?(?:moving|moved|migrating|switching|relocating) (?:to|into) ${NEW_CHAT}`,
);
const TAP_VERB = "(?:нажмите|нажимайте|нажми|жмите|жми|кликните|кликайте|тапните|тапни|коснитесь|press|tap|click|hit)";
const CHAT_MOVE_CALL = any(
  // "Нажмите на этот текст", "tap this text", "нажмите на это сообщение".
  `‹${TAP_VERB}› (?:на |on )?(?:этот|это|данный|this) (?:текст|сообщени\\p{L}*|надпись|text|message)›`,
  // "нажмите кнопку «Начать»", "нажмите Start", "press the Start button".
  `‹${TAP_VERB}› (?:на |on )?(?:кнопку |the |button )*[«"“']?\\s?(?:начать|старт|запустить|start)›`,
);
// Someone passing the lure on or asking about it: "Бот пишет что…", "Мне пришло что…", "he says…".
const LURE_REPORTED = any("‹(?:пишет|пишут|писал\\p{L}*|написал\\p{L}*|пришл[оаи]|пришел|прислал\\p{L}*|присылают|говорит|говорят|утвержда\\p{L}*"
  + "|says|said|wrote|writes|claims?|claimed|got (?:a|this|the) message)›",
  "‹(?:опять|снова|again|угнал\\p{L}*|угон\\p{L}*|взлом\\p{L}*|взломал\\p{L}*|hacked|hijack\\p{L}*)›",
  "‹(?:этот|тот|там|какой-то|this|that|some) (?:бот|bot)›");
const LINK_TOKEN = /https?:\/\/|(?:t|telegram)\.(?:me|dog)\/|tg:\/\//iu;
// A bot's start link, visible, hidden behind the text, or on a button.
const BOT_START_LINK = /(?:(?:t|telegram)\.(?:me|dog)\/[a-z][a-z0-9_]{1,30}bot\/?\?start(?:app|group)?(?![a-z])|tg:\/\/resolve\?domain=[a-z][a-z0-9_]{1,30}bot&start)/iu;
export function chatMovedLure(message: ModerationMessage): boolean {
  if (message.mediaOnly) return false;
  const raw = message.text.trim();
  // A link's own "?start=" is no question.
  if (raw.length > 1_000 || raw.split(/\s+/u).some((token) => /[?？]/u.test(token) && !LINK_TOKEN.test(token))) return false;
  const own = promoText(raw.replace(QUOTED, " "));
  const toNew = CHAT_MOVES_TO_NEW.test(own);
  if (LURE_REPORTED.test(own) || !toNew && !CHAT_MOVES_AT_ALL.test(own)) return false;
  const links = [...message.embeddedLinks, ...(message.inlineButtons ?? []).map((button) => button.url), raw];
  return links.some((link) => BOT_START_LINK.test(link)) || toNew && CHAT_MOVE_CALL.test(promoText(raw));
}

// #1201: the amount-free channel tip ("Ich kann es nur wärmstens empfehlen! Dieser Kanal war für mich unglaublich hilfreich. Schaut
// rein, solange der Link noch funktioniert: https://t.me/+… Ihr werdet mir später noch danken!"), kept at 0.73. It needs a private
// invite, a channel recommended or praised as helpful, and urgency about the link or a "thank me later" call. Members share their
// own groups the same way ("Liebe Eltern, … unsere Klassengruppe … tretet bei, bevor der Link abläuft"), so a group needs both the
// urgency and the call, and the member's own community ("unser", "our", "наш", "notre") is never a tip.
export const CHANNEL_TIP_LENGTH = 600;
const TIP_CHANNEL = any("‹(?:kanal|kanale|channel|канал\\p{L}*|chaine|canal)›");
const TIP_GROUP = any("‹(?:gruppe|group|групп\\p{L}*|groupe)›");
const TIP_OWN = any("‹(?:unser\\p{L}*|unsr\\p{L}*|our|ours|наш(?:[аеиу]|его|ему|ей|ем|ею|им|ими|их)?|notre|nos)›");
// The tip speaks for the author alone ("ich kann es nur empfehlen", "helped me", "мне помог", "советую", "m'a aidé"); a member
// passing on an institution's or a community's channel names it ("der Kanal der Fachschaft", "the school's channel", "канал УК",
// "la chaîne de la mairie", "Liebe Eltern, …").
const TIP_FIRST = any("‹(?:ich|mir|mich|mein\\p{L}*|i|me|my|i['’](?:m|ve|d|ll)|я|мне|меня|мой|мо[яеиюё]|моего|моей|рекомендую|советую|je|moi|ma|mon|mes|empfehle|highly recommend)›|‹[jm]['’](?=\\p{L})|‹kann (?:\\p{L}+ ){0,3}?nur empfehlen›");
const TIP_INSTITUTION = any("‹(?:eltern|nachbar\\p{L}*|klassen\\p{L}*|(?:der|die|unsere?r?) klasse|klasse \\d|schul(?!d)\\p{L}*|kita|kindergarten|feuerwehr|bibliothek|lehrer\\p{L}*|stadt\\p{L}*|gemeinde|verein\\p{L}*|fachschaft|uni|universitat|konferenz|verwaltung|hausgruppe|haus\\p{L}*gruppe)›",
  "‹(?:parents?|neighbou?r\\p{L}*|(?<!-)class(?:mates)?|school\\p{L}*|teacher\\p{L}*|kindergarten|daycare|city|council|conference|tenants?|association|university|library|campus|faculty|department)›",
  "‹(?:родител\\p{L}*|сосед\\p{L}*|класс(?:а|е|у|ом|ы|ов)?›|школ(?:а|ы|е|у|ой|ам|ах|ами)›|школьн\\p{L}*|жильц\\p{L}*|учител\\p{L}*|руководител\\p{L}*|садик\\p{L}*|детск\\p{L}* сад\\p{L}*|управляющ\\p{L}*|ук›|тсж|кафедр\\p{L}*|факультет\\p{L}*|университет\\p{L}*|администраци\\p{L}*|конференци\\p{L}*|библиотек\\p{L}*)",
  "‹(?:parents?|voisin\\p{L}*|classe|ecole|college|lycee|creche|mairie|ville|bde|association|asso|universite|fac|conference|bibliotheque)›");
// Someone else's channel, named as theirs: "My cousin runs a channel…", "den Kanal von Anna", "Мой муж ведёт канал…", "la chaîne de mon
// prof"; the tip praises the channel itself.
// A relative or friend, as a stem.
const KIN = "(?:муж\\p{L}*|жен[аыу]|сестр\\p{L}*|брат\\p{L}*|друг\\p{L}*|друзья|подруг\\p{L}*|мам\\p{L}*|пап\\p{L}*|сын\\p{L}*|доч\\p{L}*|кузен\\p{L}*|husband|wife|sister|brother|friends?|mom|mum|dad|son|daughter|cousin|uncle|aunt|mann|frau|schwester|bruder\\p{L}*|freund\\p{L}*|mutter|vater\\p{L}*|sohn\\p{L}*|tochter|cousin\\p{L}*|onkel\\p{L}*|tante|mari|femme|s(?:oe|œ)ur|frere|amie?s?|mere|pere|fils|fille|oncle)";
const MY = "(?:мой|моя|мои|моей|моего|моих|my|mein\\p{L}*|mon|ma|mes)";
const TIP_OWNER = any(
  // "runs a channel", "ведёт свой канал", "betreibt diesen Kanal", "tient cette chaîne".
  "‹(?:runs|ведет|ведёт|ведут|betreibt|tient) (?:a |the |this |that |his |her |their |my |этот |эту |свой |мой |einen |den |diesen |seinen |ihren |meinen |une |la |cette |ce |sa |son |ma |mon )?(?:kanal|channel|канал|chaine|canal)›",
  "‹(?:channel|kanal|chaine|canal) (?:is )?(?:run|ran) by (?:my|his|her|their|a friend)›",
  // A relative or friend running or having it, on either side of the verb: "Мой муж ведёт…", "Канал ведёт моя сестра", "My friend
  // runs…", "Meine Schwester hat einen Kanal", "Ma sœur a une chaîne"; or as its owner: "канал моей сестры", "my sister's channel".
  `‹${MY} (?:\\p{L}+ )?${KIN} (?:\\p{L}+ )?(?:ведет|ведёт|ведут|runs|betreibt|tient)›`,
  // Started or has one: the channel is the object ("Мой брат завёл канал", "Meine Schwester hat einen Kanal", "Ma sœur a une chaîne"),
  // not "My friend has made 10k with this channel" or "Ma femme a gagné…".
  `‹${MY} (?:\\p{L}+ )?${KIN} (?:\\p{L}+ )?(?:завел\\p{L}*|завёл|создал\\p{L}*|started|created|has|hat|a(?= (?:une?|sa|son) )) (?:a |an |his |her |their |own |einen |eigenen |seinen |ihren |une |un |sa |son |свой |собственный )*(?:\\p{L}+ )?(?:kanal|channel|канал|chaine|canal)›`,
  `‹(?:ведет|ведёт|ведут|runs|betreibt|tient) ${MY} (?:\\p{L}+ )?${KIN}›`,
  `‹(?:kanal|channel|канал\\p{L}*|chaine|canal) (?:von |of |de )?${MY} ${KIN}›|‹my ${KIN}['’]s (?:channel|group)›`,
  "‹(?:kanal|channel|chaine|canal) (?:von|vom|of|by|de|du|d['’]) ?(?:mon|ma|mes|ton|ta|son|sa|notre|votre|leur|my|his|her|their|mein\\p{L}*|sein\\p{L}*|ihr\\p{L}*)›");
// …or by a name: "the channel of Mark", "la chaîne de Marie" (read on the raw text, so the name keeps its capital). Not German,
// where every noun is capitalised ("den Kanal von Herzen empfehlen").
const TIP_OWNER_NAME = /(?<![\p{L}\p{N}])(?:[Cc]hannel|[Cc]haîne|[Cc]anal) (?:of|by|de|d['’]) ?\p{Lu}\p{Ll}+/u;
const TIP_PRAISE_SOURCE = "‹(?:empfehl\\p{L}*|recommend\\p{L}*|рекоменд\\p{L}*|совет(?:ую|уем)›|recommand\\p{L}*|hilfreich|geholfen|helpful|helped|changed everything|game changer|changed my life|leben verandert|изменил\\p{L}* (?:мою )?жизнь|change ma vie|полезн\\p{L}*|помог\\p{L}*|aide|utile)";
const TIP_PRAISE = re(TIP_PRAISE_SOURCE);
// Praise denied warns the reader off ("Ich kann diesen Kanal nicht empfehlen", "it never helped me", "Не рекомендую", "Je ne
// recommande pas", "ne m'a pas aidé"). Only filler words may stand between ("do not at all recommend", "nicht zu empfehlen"), so
// "nicht nur hilfreich", "nicht genug empfehlen", "don't miss this helpful channel", "pas mal utile" "je ne peux que recommander"
// and "Verpasst nicht diesen hilfreichen Kanal" still praise, and so do "can't recommend it highly enough", "cannot recommend it more 🙏" and "не могу не рекомендовать".
const TIP_DENIER = "(?<!‹verpass\\p{L}* )nicht|kein\\p{L}*|nie|niemals|niemand\\p{L}*|not|never|can['’]?t|cannot|won['’]?t|wouldn['’]?t|don['’]?t|doesn['’]?t|didn['’]?t|(?:has|have)n['’]?t been|(?:was|is|has|have|could|are)n['’]?t|(?<!‹(?:могу|можем|может) )не|никому|никак|pas|jamais|personne|wenig|null|nothing|nichts|ничем|rien|hardly";
const TIP_FILLER = "(?:very|so|sehr|besonders|очень|особо|tres|this|that|it|at|all|ever|really|personally|mehr|anyone|anybody|you|to|diesen|diese|dieses|den|die|das|es|zu|euch|wirklich|auf|keinen|fall|jemandem|ihn|этот|эту|это|его|вообще|вам|тебе|ce|cette|vraiment|vous|te|le|la|du|tout)";
const TIP_DENIED = re(`‹(?:${TIP_DENIER}) (?:${TIP_FILLER} ){0,2}${TIP_PRAISE_SOURCE}(?!(?: \\p{L}+){0,4} (?:enough|genug|assez|(?<!‹any )more)›)|‹ne (?:(?:le|la|les|vous|te|lui) )?${TIP_PRAISE_SOURCE} (?:vraiment )?(?:pas|plus|jamais|(?:\\p{L}+ ){0,3}?a personne)›`, "giu");
// A warning tells the reader to leave, avoid, not join or block the channel, worded with a positive verb ("I recommend leaving this
// channel while you can", "Рекомендую не вступать…, пока не поздно", "Ich empfehle, auszutreten", "Je vous recommande de quitter…").
// "Leaving this channel here" is the tip's own opener, and "помог выйти на доход" no exit.
const TIP_LEAVE = any("‹(?:leave|leaving|left) (?:this |the |that )?(?:channel|group)(?! here)|‹(?:leave|get out|run) while|‹stay(?:ing)? away|‹steer\\p{L}* clear|‹ignor\\p{L}*|‹skip(?:ping)? (?:it|this)›|‹avoid\\p{L}*|‹unsubscrib\\p{L}*",
  "‹(?:not|don['’]?t|never) (?:to )?(?:join|joining|subscrib\\p{L}*|click\\p{L}*)›|‹(?:block|blocking|mute|muting|report|reporting) (?:this|the|that) (?:channel|group)›",
  "‹(?:выйдите|выходите|выходи|отпиш\\p{L}*|подальше|обход\\p{L}*|избега\\p{L}*|бегите|заблок\\p{L}*|блокир\\p{L}*)›|‹выйти из (?:\\p{L}+ )?(?:канал|групп|чат)",
  "‹не (?:вступа\\p{L}*|подписыва\\p{L}*|заходи\\p{L}*|переходи\\p{L}*|жми\\p{L}*|нажима\\p{L}*|открыва\\p{L}*)|‹игнор\\p{L}*",
  // "советую не открывать", "рекомендую вам не …": advice not to do something, unlike "рекомендую не пропустить/не упустить".
  "‹(?:рекоменд\\p{L}*|совет(?:ую|уем))(?: \\p{L}+)? не (?!пропуст|упуст|пожале|откладыва)\\p{L}+(?:ть|ться|ти)›",
  "‹(?:meide\\p{L}*|austret\\p{L}*|auszutreten|tretet (?:\\p{L}+ ){0,3}?aus›|fernhalten|haltet euch (?:\\p{L}+ )?fern|finger weg|verlasst (?:den|die|diesen|diese)›|blockier\\p{L}*|blocken)|‹(?:kanal|gruppe|link) (?:zu )?melden›|‹nicht (?:zu )?(?:beizutreten|beitreten|abonnieren|klicken|anklicken)›",
  "‹(?:quitter|quittez|eviter|evitez|fuir|fuyez|desabonn\\p{L}*|bloque[rz]?|signale[rz])›|‹ne pas (?:rejoindre|cliquer|s['’]?abonner|vous abonner)›");
const LINK_WORD = "(?:der |the |le )?(?:link|lien|ссылк\\p{L}*|einladung|invite)";
const TIP_URGENCY = any(
  `‹(?:solange|bevor) (?:${LINK_WORD}|es|er) (?:noch )?(?:funktioniert|geht|gultig|aktiv|ablauft|verfallt|geloscht|weg)`,
  `‹(?:while|before) ${LINK_WORD} (?:still )?(?:works|is (?:still )?(?:active|valid|live|up)|lasts|expires|dies|gets (?:deleted|removed)|is (?:deleted|removed))|‹while you can›|‹(?:the )?link (?:will )?(?:expires?|dies|stops working) soon[,.!]? (?:so )?(?:join|get in|hurry|subscribe)›|‹before (?:it|they)['’]?s? (?:is |are )?(?:gone|closed|deleted|removed)›`,
  `‹пока ${LINK_WORD} (?:ещ[её] )?(?:работает|активна|действует|жива|не сгорела|не удалили)|‹пока не (?:удалили|закрыли|сгорела|поздно)›|‹ссылка скоро (?:перестанет работать|сгорит|удалится)[,.!]? (?:успе\\p{L}*|заходите|вступайте|переходите|подписывайтесь|залетайте|жми\\p{L}*|скорее)`,
  `‹(?:tant que|avant que) ${LINK_WORD} (?:fonctionne|marche|est (?:encore )?(?:actif|valide)|expire|ne (?:soit|sera) supprime)|‹tant qu['’]il est encore temps›`,
  // #1406: "Wird in Kürze gelöscht.", "will be deleted soon", "скоро удалю", "sera supprimé bientôt".
  "‹wird (?:bald|in kurze|gleich|demnachst)(?: \\p{L}+)? geloscht›|‹(?:will|gonna) be (?:deleted|removed) (?:soon|shortly)›|‹скоро (?:удалю|удалят|удалится|будет удал\\p{L}*)|‹будет удал\\p{L}* (?:скоро|в ближайшее время)›|‹sera (?:bientot supprime\\p{L}*|supprime\\p{L}* (?:bientot|sous peu))›");
const THANK_LATER = any("‹(?:ihr werdet|du wirst|sie werden) mir (?:spater )?(?:noch )?(?:danken|dankbar sein)›|‹(?:ihr werdet|du wirst) es mir (?:spater )?(?:noch )?danken›|‹dankt mir spater›", "‹thank me later›",
  "‹(?:потом|позже) (?:скажете|скажешь) (?:мне )?спасибо|‹спасибо (?:мне )?(?:потом|позже) (?:скажете|скажешь)|‹(?:потом|позже) спасибо (?:мне )?(?:скажете|скажешь)|‹спасибо (?:мне )?(?:скажете|скажешь) (?:потом|позже)",
  "‹(?:remerciez-moi|me remercier(?:ez|as)?) (?:plus tard|ensuite|apres)|‹(?:vous|tu) me remercier(?:ez|as)›");
// "Du hast nach einem Kanal gefragt: …", "Tu as demandé une chaîne : …" answer a request, like ADDRESSED in Russian and English.
const TIP_ASKED = any("‹(?:du hast|ihr habt|sie haben) (?:\\p{L}+ ){0,3}?gefragt›|‹(?:tu as|vous avez|tu m['’]as|vous m['’]avez) demande›");
function channelTip(message: ModerationMessage, raw: string, text: string): boolean {
  if (raw.length > CHANNEL_TIP_LENGTH) return false;
  const links = [raw, ...message.embeddedLinks, ...(message.inlineButtons ?? []).map((button) => button.url)];
  if (!links.some((link) => PRIVATE_INVITE.test(link))) return false;
  // A member asking about the paste ("Kennt das jemand? …") talks about it; the tip asks nothing. A reply to another member answers
  // them ("Kennt jemand einen guten Kanal?", "Wo findet ihr Wohnungen in Berlin?"), and "ты просил канал…" is a requested answer;
  // a bot that answers members with a tip is left to the model.
  // Read without links and handles, so a link's own text ("t.me/…", "?utm=…", "#school") is no word or question.
  const words = promoText(raw.replace(HANDLES, " "));
  if (relaysAd(raw, text) || sentences(words).some(isQuestion) || TIP_OWN.test(words) || ADDRESSED.test(text) || TIP_ASKED.test(text)
    || repliesToMember(message)) return false;
  if (!TIP_PRAISE.test(words.replace(TIP_DENIED, " ")) || TIP_LEAVE.test(words) || !TIP_FIRST.test(words) || TIP_INSTITUTION.test(words) || TIP_OWNER.test(words)
    || TIP_OWNER_NAME.test(raw.replace(HANDLES, " "))) return false;
  if (TIP_CHANNEL.test(words)) return TIP_URGENCY.test(words) || THANK_LATER.test(words);
  return TIP_GROUP.test(words) && TIP_URGENCY.test(words) && THANK_LATER.test(words);
}

// #1201: a member relaying an ad rather than posting it: a reposted author, a report, a warning, a victim's story or talk about
// such posts, in any language the rules read. `text` is the quote-free normalized text.
function relaysAd(raw: string, text: string): boolean {
  const undenied = text.replace(DENIAL, " ");
  return isAttributed(raw) || REPORT.test(undenied) || SEEN_AD.test(undenied) || VICTIM.test(undenied) || VICTIM_FR_DE.test(undenied)
    || warnedLead(undenied) || ABOUT_ADS.test(text) || ABOUT_ADS_FR_DE.test(text);
}

// #1410: a bare side-gig line with no pay, a perk and a closing call, forwarded by a relay account: "Подработка в удобное время,
// обращайся" (0.3196 with its sender's profile). A question to the chat ("Кто знает подработку в удобное время? Напишите") seeks one;
// one put to readers ("Нужна подработка в удобное время? Пиши") still recruits. Only a closing call counts, so a link ("Работа из
// дома, подробнее тут https://hh.ru") stays with #561's rules.
export const BARE_GIG_LENGTH = 80;
const GIG_PERK = any("‹(?:в (?:любое|удобное|свободное) время|(?:свободн|гибк)\\p{L}* график\\p{L}*|удал[её]нн\\p{L}*|из дома|на дому|онлайн|с телефона|без опыта|без вложений)›");
const GIG_CALL = re("(?<!‹не\\s)‹(?:обращайся|обращайтесь|пиши|пишите|напиши|напишите)(?: (?:в|во) ?(?:лс|личк\\p{L}*|личн\\p{L}*))?›(?:[^\\p{L}\\p{N}@]*@[a-z][a-z0-9_]{3,31})?[^\\p{L}\\p{N}]*$");
// "Быстрые деньги без вложений и привязки к графику. Пиши @…" names no job. It must open the message, so "Нужны быстрые деньги" is a seeker's.
const FAST_CASH = re("^[^\\p{L}\\p{N}]*(?:(?:есть|предлагаю|предлагаем) )?(?:быстр|легк|лёгк)\\p{L}* (?:деньг|денежк|деньжат)\\p{L}*›");
const READER_ASK = re("^\\s?(?:нужн\\p{L}*|хоч\\p{L}*|ищешь|ищете|интересует)›");
// #1945: "есть подработка, плачу 9 000": an unnamed side gig and a flat sum in crewSum's band, and nothing else. A named task or place,
// a question ("есть подработка?") or anything after the sum does not fit, nor does a bare "подработку на сегодня", which seeks one.
const GIG_LINE = re("^[^\\p{L}\\p{N}]*(?:(?:(?:всем )?привет\\p{L}*(?: всем)?|здравствуйте)[\\s,!.]+)?"
  + "(?:(?:(?:есть|имеется) )?(?:(?:срочн|разов|небольш|хорош|легк|лёгк)ая )?под ?работка|предлагаю (?:(?:срочн|разов|небольш|хорош|легк|лёгк)ую )?под ?работку)›(?: (?:на )?(?:сейчас|срочно|сегодня|завтра|вечер|вечером))*"
  + `[\\s.,!:—–-]*(?:оплата|оплачу|плачу|заплачу)[\\s:—–-]+(?:сразу )?${CREW_AMOUNT}[\\s.!]*$`);
// A question, doubt, laugh or quote mark that promoText drops ("плачу 9 000❓", "> есть подработка…") is talk about such an ad.
const GIG_LINE_TALK = /[❓❔❌🚫⛔⁉🤔🙄🤦🤡🤨😂🤣😅😆😁😹>«»‹›„“”"`]/u;
const bareGig = (message: ModerationMessage, raw: string, text: string) => raw.length <= BARE_GIG_LENGTH && !message.embeddedLinks.length
  && (!GIG_LINE_TALK.test(raw) && crewSum(GIG_LINE.exec(text)) || (GIG.test(text) || FAST_CASH.test(text)) && GIG_PERK.test(text) && GIG_CALL.test(text)
    && !sentences(text).some((part) => isQuestion(part) && !READER_ASK.test(part)));

// --- AI API resale (#1970): "GPT x0.03 (~1s first token) / Claude x0.4 / CCM x0.7 / AWSB x2.5 — fast and stable endpoint, details in
// my bio". Members compare model prices, multipliers and latency all day, so every part must be there: a list of labelled multipliers,
// one on a known AI name and one below 1 (a discount), praise for the service ("stable endpoint", "cheap API") and a pointer to the
// author's own bio or DMs. Around the list every word must be the ad's own (AI_AD_WORD): any other one ("Copilot multipliers:",
// "Looking for", "Jev missed this", "in batch mode") makes it talk, a buyer, a report or a reaction to a pasted ad.
export const AI_RESALE_LENGTH = 600;
const MULTIPLIER = "(?:x ?(?<a>\\d{1,3}(?:[.,]\\d{1,3})?)(?![\\p{L}\\d])|(?<![\\d.,])(?<b>\\d{1,3}(?:[.,]\\d{1,3})?) ?x›)";
const AI_ENTRY = re(`‹(?<label>\\p{L}[\\p{L}\\p{N}._-]{0,24}(?: [\\p{L}\\p{N}._-]{1,24}){0,3}?) ?[:–—-]? ?${MULTIPLIER}`, "giu");
const AI_NAME = any("‹(?:chat ?)?gpt|‹(?:openai|claude|anthropic|opus|sonnet|gemini|grok|deepseek|codex|bedrock)");
const AI_TIER = re("\\d|^(?:gpt|claude|opus|sonnet|haiku|fable|gemini|codex|mini|nano|pro|max|plus|ultra|flash|lite|turbo|code|thinking|api|all|models?|модел\\p{L}*)$");
const AI_PRAISE = "(?:cheap(?:est)?|discounted|affordable|stable|reliable|fast|official|дешев\\p{L}*|дешёв\\p{L}*|недорог\\p{L}*|стабильн\\p{L}*|надежн\\p{L}*|надёжн\\p{L}*|быстр\\p{L}*|рабоч\\p{L}*|официальн\\p{L}*)";
const AI_GOODS = "(?:api|endpoints?|relay|proxy|gateway|keys?|access|tokens|апи|эндпо[ий]нт\\p{L}*|ключ\\p{L}*|доступ\\p{L}*|токен\\p{L}*|прокси|релей)";
// The "official API" is the vendor's own, so on its own it is no praise.
const AI_PITCH = re(`‹(?!(?:official|официальн\\p{L}*) (?:api|апи)›)${AI_PRAISE}(?:,? (?:and |и )?${AI_PRAISE}›(?! (?:models?|модел\\p{L}*)›)|,? (?:(?:ai|llm) )?${AI_GOODS}›)`);
const AI_AD_WORD = re(`^(?:\\d+|${AI_PRAISE}|${AI_GOODS}|ai|llm|models?|service|prices?|rates?|we|sell|selling|sale|offer|best|new|hot|today['’]s|updated|tested|cheaper|than|very|super|full|free|trial|our|my|the|a|for|to|and|or|no|scam|`
  + "hi|hello|hey|all|everyone|guys|in|on|see|check|out|visit|me|us|bio|profile|details?|info|more|link|interested|don['’]?t|hesitate|dm|pm|message|text|write|contact|"
  + "ии|модел\\p{L}*|цен[аы]|прайс|прода[юе]м?|продаж\\p{L}*|и|к|в|на|для|за|наш\\p{L}*|без|обмана|привет|всем|здравствуйте|мо[её]м|мой|мне|сразу|очень|био|профил[еья]|описании|подробност\\p{L}*|подробнее|детали|инф\\p{L}*|ссылка|"
  + "смотри(?:те)?|чекай(?:те)?|пиши(?:те)?|лс|личк\\p{L}*|директ|интересно)$");
// What a member asks when the ad would answer them.
const AI_REQUEST = any(AI_NAME.source, `‹${AI_GOODS}›`, "‹(?:prices?|rates?|costs?|multipliers?|how much|цен\\p{L}*|поч[её]м|сколько|множител\\p{L}*)›");
const OWN_BIO = any("‹(?:in|on|see|check|check out|visit) (?:my |our |the )?(?:bio|profile)›",
  "‹(?:в|на|смотри|смотрите|чекай|чекайте) (?:мо[её]м |мой |нашем )?(?:био|профил[еь]|описании(?: профиля)?)›");
// Any question but the ad's own "Interested?" is a member's, and so are "Don't message…" and "cheaper than Claude".
const AI_TALK = re("(?<!‹(?:interested|интересно) ?)\\?|‹don['’]?t›(?! hesitate›)|‹than(?! official›)"
  + `|‹(?:дешевле|быстрее|стабильнее|над[её]жнее) (?:${AI_NAME.source})`);
// A pasted ad may carry no word but a reaction.
const AI_REACTION = /[👎💩🤮💀😭🙃🚩👀😡🤬😒🗑]/u;
// A link or handle is the ad's own only as a contact: "@admin" beside a pasted ad reports it.
const AI_CONTACT = re("(?:https?://)?‹(?:t|wa)\\.me/\\S+|(?<=‹(?:me|us|dm|pm|contact|write|message|text|мне|лс|личк\\p{L}*|пиши(?:те)?) ?[:–—-]? ?)@[a-z0-9_]+", "giu");
function aiApiResale(message: ModerationMessage, raw: string): boolean {
  if (raw.length > AI_RESALE_LENGTH || GIG_LINE_TALK.test(raw) || AI_REACTION.test(raw)) return false;
  // promoText drops these marks: the "×" sign, and the bullets and emoji between list entries.
  // A latency aside ("~1s first token") goes too.
  const text = promoText(raw.replace(/[×✕✖]\uFE0F?/gu, "x")
    .replace(/[~≈]?\d{1,3}(?:[.,]\d{1,3})? ?m?s(?:ec(?:ond)?)? (?:first[\s-]+token|ttft|latency)|(?<!\p{L})low[\s\u2011-]+latency(?!\p{L})/giu, " ").replace(/[|•·▪►]|\p{Extended_Pictographic}/gu, " / "));
  const entries = [...text.matchAll(AI_ENTRY)].map(({ 0: whole, index, groups }) => {
    const named = AI_NAME.exec(groups!.label!);
    // Words before the AI name are read with the rest of the text, and only a version or tier follows it ("Claude Opus 4.6", not
    // "Claude dropped to"). A label with no known name ("CCM") is one word.
    return { named: named !== null, start: index + (named?.index ?? 0), end: index + whole.length,
      strange: groups!.label!.slice(named?.index ?? 0).split(" ").slice(1).some((word) => !named || !AI_TIER.test(word)), times: Number((groups!.a ?? groups!.b)!.replace(",", ".")) };
  });
  // The text before, between and after the entries. Entries stand apart by a mark, not by words alone.
  const around = [...entries, undefined].map((entry, i) => text.slice(entries[i - 1]?.end ?? 0, entry?.start));
  return entries.length > 1 && !entries.some((entry) => entry.strange) && entries.some((entry) => entry.named) && entries.some(({ times }) => times > 0 && times < 1)
    && around.slice(1, -1).every((gap) => /[/,;.\n+–—-]/u.test(gap)) && AI_PITCH.test(text) && !AI_TALK.test(text)
    && (OWN_BIO.test(text) || callsToDm(linkedText(message, raw, text)))
    && around.every((part) => (part.replace(AI_CONTACT, " ").match(/@?[\p{L}\p{N}_'’]+/gu) ?? []).every((word) => AI_AD_WORD.test(word)))
    && !answersRequest(message, (source) => AI_REQUEST.test(source));
}

export function promoPattern(message: ModerationMessage): PromoPattern | undefined {
  if (message.mediaOnly) return;
  if (botSummon(message)) return "bot_summon";
  const raw = message.text.trim();
  if (!raw || isAttributed(raw)) return;
  const text = promoText(raw.replace(QUOTED, " "));
  const undenied = text.replace(DENIAL, " ");
  const seenAd = SEEN_AD.test(undenied) && !RECRUIT_CALL.test(undenied);
  if (REPORT.test(undenied) || seenAd) {
    return !seenAd && TRUST_PRAISE.test(text) && !REPORT.test(undenied.replace(TRUST_LINE, " ")) && profitTestimonial(message, raw.replace(QUOTED, " "), text)
      ? "profit_testimonial" : undefined;
  }
  if (chatMovedLure(message)) return "chat_moved_lure";
  const cjk = cjkJob(message);
  if (cjk) return cjk === "ad" ? "cjk_job_spam" : "cjk_job_mention";
  // A question about pay, or about whether the offer is real, is conversation, not an offer.
  const linked = linkedText(message, raw, text);
  if (((GIG.test(text) || hires(text)) && PAY.test(text) && callsToDm(linked) || bareGig(message, raw, text)) && !seeksWork(text) && !ownJob(text)
    && !asksAboutPay(text) && !doubtsTheOffer(text)) {
    if (callsItACon(undenied)) return;
    return answersRequest(message, (source) => GIG.test(source) || SEEKER.test(source) || WORK_TOPIC.test(source)) ? undefined : "side_gig_offer";
  }
  if (cryptoTradeAsk(message, text)) return "crypto_trade_ask";
  if (adultPromo(message, raw.replace(QUOTED, " "), text) || lonelyBait(raw.replace(QUOTED, " "), text)
    || albumBait(message, raw.replace(QUOTED, " "), text)) return "adult_content_promo";
  if (bookCopyOffer(message, raw, text)) return "book_copy_offer";
  if (profitTestimonial(message, raw.replace(QUOTED, " "), text)) return "profit_testimonial";
  if (payoutTestimonial(message, raw.replace(QUOTED, " "), text)) return "payout_testimonial";
  if (moneyBaitIn(message, raw, text) && !callsItACon(undenied)) return "money_bait";
  if (courierRecruitment(message, raw, text)) return "courier_recruitment";
  if (crewRecruitment(message, raw, text) && !callsItACon(undenied)) return "crew_recruitment";
  if (searchCodeBait(raw.replace(QUOTED, " "), text)) return "search_code_bait";
  if (vpnSearchShill(message, raw)) return "vpn_search_shill";
  if (channelTip(message, raw.replace(QUOTED, " "), text)) return "channel_tip";
  if (aiApiResale(message, raw.replace(QUOTED, " "))) return "ai_api_resale";
  if (raw.length <= HOOK_LENGTH && mindsetHook(message, raw, promoText(raw.replace(QUOTED, " ").replace(/[^\S\n]*\p{Extended_Pictographic}[\p{Extended_Pictographic}\uFE0F\u200D]*\s*(?=\p{Lu})/gu, "\n")))) return "mindset_hook";
  if (ADDRESSED.test(text) || answersRequest(message, (source) => BOT_TOPIC.test(source))) return;
  for (const match of text.matchAll(TESTIMONIAL)) {
    const sentenceStart = Math.max(...[".", "!", "?", "\n"].map((mark) => text.lastIndexOf(mark, match.index - 1))) + 1;
    if (OTHER_SUBJECT.test(text.slice(sentenceStart, match.index))) continue;
    const [rest, ...next] = sentences(text.slice(match.index + match[0].length));
    // A question ("Кто-нибудь проходил тест в @…bot?") is not an endorsement.
    if (isQuestion(rest!)) continue;
    if (!assessment(text.slice(sentenceStart, match.index + match[0].length) + rest!)) continue;
    // The outcome must be told, not asked ("Проходили тест в @…bot\nПомогло?"), unless the ad answers
    // its own question ("Помогло? Да, очень!").
    const told = !isQuestion(next[0] ?? "") || AFFIRM.test(next[1] ?? "");
    if (OUTCOME.test(rest! + " " + (told ? next[0] ?? "" : ""))) return "bot_testimonial";
  }
}
