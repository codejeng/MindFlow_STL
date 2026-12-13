// ─── Personal Door Profile ───────────────────────────────────────────────────
//
// Nine short questions answered at registration. Each answer becomes one part of
// the player's door, so the door is drawn and described from who they say they are.
// Answers are turned into pictures and a riddle: some are never shown to friends.

export interface Choice { id: string; label: string }

/** Marks an answer the player typed themselves. */
export const OTHER = "other";
export const MAX_CUSTOM = 20;
export const WORD_COUNT = 3;

// ─── Q1-Q4: what the door looks like ─────────────────────────────────────────

export const DOOR_COLORS = [
  { id: "mint",   label: "เขียวมิ้นต์", color: "#93D6BA", dark: "#4B9478" },
  { id: "pink",   label: "ชมพู",      color: "#F0A9BD", dark: "#BD6680" },
  { id: "blue",   label: "ฟ้า",       color: "#8FC0E6", dark: "#4F82AE" },
  { id: "purple", label: "ม่วง",      color: "#AE92DA", dark: "#7757A8" },
  { id: "yellow", label: "เหลือง",    color: "#F6D978", dark: "#B08A23" },
  { id: "orange", label: "ส้ม",       color: "#EDA066", dark: "#B5602A" },
  { id: "green",  label: "เขียวเข้ม",  color: "#568E67", dark: "#2E5B3D" },
  { id: "brown",  label: "น้ำตาล",    color: "#AE8260", dark: "#74502F" },
] as const;

export const SYMBOLS = [
  { id: "compass",   label: "เข็มทิศ",    meaning: "การค้นหาเส้นทาง" },
  { id: "book",      label: "หนังสือ",    meaning: "เรื่องราวและการเรียนรู้" },
  { id: "lantern",   label: "โคมไฟ",     meaning: "แสงสว่างและความหวัง" },
  { id: "plant",     label: "ต้นไม้",     meaning: "การเติบโต" },
  { id: "key",       label: "กุญแจ",     meaning: "การค้นพบ" },
  { id: "brush",     label: "พู่กัน",     meaning: "ความคิดสร้างสรรค์" },
  { id: "doll",      label: "ตุ๊กตา",     meaning: "ความอบอุ่น" },
  { id: "hourglass", label: "นาฬิกาทราย", meaning: "เวลาและความอดทน" },
] as const;

export const NATURE = [
  { id: "sea",      label: "ทะเล",       meaning: "ลึกซึ้งและเปิดกว้าง" },
  { id: "tree",     label: "ต้นไม้ใหญ่",   meaning: "มั่นคงและให้ร่มเงา" },
  { id: "star",     label: "ดวงดาว",     meaning: "ส่องประกายในแบบของตัวเอง" },
  { id: "sun",      label: "ดวงอาทิตย์",  meaning: "สดใสและให้พลัง" },
  { id: "moon",     label: "ดวงจันทร์",   meaning: "สงบและอ่อนโยน" },
  { id: "flower",   label: "ดอกไม้",     meaning: "เบ่งบานตามจังหวะของตัวเอง" },
  { id: "mountain", label: "ภูเขา",      meaning: "หนักแน่นและท้าทาย" },
  { id: "cloud",    label: "ก้อนเมฆ",    meaning: "อิสระและช่างฝัน" },
] as const;

export const PLACES = [
  { id: "garden",   label: "สวนหรือพื้นที่สีเขียว" },
  { id: "water",    label: "ริมทะเลหรือแม่น้ำ" },
  { id: "library",  label: "ห้องสมุดหรือที่เงียบสงบ" },
  { id: "cafe",     label: "คาเฟ่หรือที่พบปะผู้คน" },
  { id: "home",     label: "บ้านหรือพื้นที่อบอุ่น" },
  { id: "mountain", label: "ภูเขาหรือที่ผจญภัย" },
  { id: "city",     label: "เมืองที่เต็มไปด้วยแสงสี" },
  { id: "fantasy",  label: "สถานที่ในจินตนาการ" },
] as const;

// ─── Q5-Q6: the words on the door ────────────────────────────────────────────

export const QUOTES = [
  { id: "try",     label: "ทุกอย่างเริ่มต้นได้จากการกล้าลอง" },
  { id: "story",   label: "ฉันเชื่อว่าทุกเรื่องราวมีความหมาย" },
  { id: "mistake", label: "ฉันเติบโตได้จากทุกความผิดพลาด" },
  { id: "differ",  label: "ความแตกต่างทำให้โลกน่าสนใจ" },
  { id: "safe",    label: "ฉันอยากเป็นพื้นที่ปลอดภัยให้ใครสักคน" },
  { id: "slow",    label: "แม้จะเดินช้า แต่ฉันก็ยังเดินต่อ" },
  { id: "answer",  label: "ฉันชอบค้นหาคำตอบในสิ่งที่ยังไม่รู้" },
  { id: "create",  label: "ความสุขของฉันคือการได้สร้างบางสิ่งขึ้นมา" },
  { id: "listen",  label: "ฉันเชื่อว่าการรับฟังเปลี่ยนความสัมพันธ์ได้" },
  { id: "sides",   label: "ฉันยังมีอีกหลายด้านที่รอให้ค้นพบ" },
] as const;

export const WORDS = [
  "กล้าหาญ", "อ่อนโยน", "สร้างสรรค์", "ช่างสงสัย", "มุ่งมั่น",
  "รับฟัง", "เป็นมิตร", "อิสระ", "อดทน", "มีความหวัง",
] as const;

// ─── Q7-Q8: ideas, retold as a riddle ────────────────────────────────────────

export const APPROACHES = [
  { id: "act",     label: "ลองลงมือทำก่อน แล้วเรียนรู้ระหว่างทาง", riddle: "เมื่อเจอทางที่ไม่คุ้น ฉันจะก้าวออกไปก่อน แล้วค่อยเรียนรู้ระหว่างทาง" },
  { id: "plan",    label: "ศึกษาข้อมูลและวางแผนก่อน",          riddle: "เมื่อเจอทางที่ไม่คุ้น ฉันจะกางแผนที่ดูให้ดีก่อนออกเดิน" },
  { id: "talk",    label: "ปรึกษาหรือพูดคุยกับคนอื่น",           riddle: "เมื่อเจอทางที่ไม่คุ้น ฉันจะหันไปถามคนข้าง ๆ ก่อนเสมอ" },
  { id: "observe", label: "สังเกตสถานการณ์และค่อย ๆ ตัดสินใจ",   riddle: "เมื่อเจอทางที่ไม่คุ้น ฉันจะหยุดมองรอบตัว แล้วค่อย ๆ เลือก" },
  { id: "invent",  label: "ใช้ความคิดสร้างสรรค์หาวิธีใหม่ ๆ",     riddle: "เมื่อเจอทางที่ไม่คุ้น ฉันจะหาทางใหม่ที่ยังไม่มีใครเคยเดิน" },
] as const;

export const VALUES = [
  { id: "growth",     label: "การเติบโตและพัฒนาตัวเอง",     riddle: "สิ่งที่ฉันตามหา คือตัวฉันที่ไปได้ไกลกว่าเมื่อวาน" },
  { id: "friends",    label: "ความสัมพันธ์และมิตรภาพ",       riddle: "สิ่งที่ฉันตามหา ไม่ใช่ปลายทาง แต่คือคนที่เดินไปด้วยกัน" },
  { id: "goal",       label: "ความสำเร็จและเป้าหมาย",        riddle: "สิ่งที่ฉันตามหา คือยอดเขาที่ฉันตั้งใจจะไปให้ถึง" },
  { id: "freedom",    label: "อิสระและการได้เป็นตัวเอง",     riddle: "สิ่งที่ฉันตามหา คือท้องฟ้ากว้างที่ไม่ต้องเป็นใครนอกจากตัวเอง" },
  { id: "peace",      label: "ความสงบและความมั่นคง",        riddle: "สิ่งที่ฉันตามหา คือที่ที่ใจได้พักและวางเท้าได้มั่นคง" },
  { id: "experience", label: "การค้นพบประสบการณ์ใหม่ ๆ",    riddle: "สิ่งที่ฉันตามหา คือเรื่องราวที่ฉันยังไม่เคยพบ" },
  { id: "giving",     label: "การสร้างประโยชน์ให้ผู้อื่น",     riddle: "สิ่งที่ฉันตามหา คือรอยยิ้มของคนที่ฉันได้ช่วยเหลือ" },
] as const;

// ─── Q9: a small mark only its owner can explain ─────────────────────────────

export const ITEMS = [
  { id: "phone",     label: "โทรศัพท์ / หูฟัง" },
  { id: "notebook",  label: "หนังสือ / สมุดบันทึก" },
  { id: "jewelry",   label: "เครื่องประดับ / ของสะสม" },
  { id: "pen",       label: "ปากกา / อุปกรณ์วาดเขียน" },
  { id: "keepsake",  label: "ตุ๊กตา / ของที่มีความหมาย" },
  { id: "charm",     label: "เครื่องราง / ของให้กำลังใจ" },
  { id: "none",      label: "ไม่มีเป็นพิเศษ" },
] as const;

type IdOf<T extends readonly { id: string }[]> = T[number]["id"];
export type DoorColorId = IdOf<typeof DOOR_COLORS>;
export type SymbolId    = IdOf<typeof SYMBOLS> | typeof OTHER;
export type NatureId    = IdOf<typeof NATURE>;
export type PlaceId     = IdOf<typeof PLACES>;
export type QuoteId     = IdOf<typeof QUOTES>;
export type ApproachId  = IdOf<typeof APPROACHES>;
export type ValueId     = IdOf<typeof VALUES>;
export type ItemId      = IdOf<typeof ITEMS> | typeof OTHER;

export interface DoorProfile {
  color: DoorColorId;
  symbol: SymbolId;
  symbolText?: string;   // typed by the player when symbol is "other"
  nature: NatureId;
  place: PlaceId;
  quote: QuoteId;
  words: string[];       // three; friends only ever see the first
  approach: ApproachId;
  value: ValueId;
  item: ItemId;
  itemText?: string;     // typed by the player when item is "other"
}

/** Answers so far; every part is optional until its question is reached. */
export type DoorAnswers = Partial<DoorProfile>;

const find = <T extends { id: string }>(list: readonly T[], id: string): T => list.find((x) => x.id === id) ?? list[0];

export const colorOf = (id: DoorColorId) => find(DOOR_COLORS, id);

/** "other" needs its text; anything else only has to be chosen. */
const answered = (id: string | undefined, text?: string) => !!id && (id !== OTHER || !!text?.trim());

/** Which answers each question page needs before moving on. */
export const PAGE_READY: ((a: DoorAnswers) => boolean)[] = [
  (a) => !!a.color && answered(a.symbol, a.symbolText),
  (a) => !!a.nature && !!a.place,
  (a) => !!a.quote && a.words?.length === WORD_COUNT,
  (a) => !!a.approach && !!a.value && answered(a.item, a.itemText),
];

export function toProfile(a: DoorAnswers): DoorProfile | null {
  if (!PAGE_READY.every((ready) => ready(a))) return null;
  return {
    ...(a as DoorProfile),
    symbolText: a.symbol === OTHER ? a.symbolText?.trim() : undefined,
    itemText: a.item === OTHER ? a.itemText?.trim() : undefined,
  };
}

// ─── Describing a door ───────────────────────────────────────────────────────

export const symbolName = (p: DoorProfile): string => (p.symbol === OTHER ? p.symbolText ?? "" : find(SYMBOLS, p.symbol).label);

export interface DoorLine {
  label: string;
  text: string;
  ownerOnly: boolean;   // told to the owner at registration, never to a guesser
}

export interface DoorDescription {
  quote: string;        // carved on the door
  riddle: string[];     // how they face new things, and what matters to them
  lines: DoorLine[];
}

export function describeDoor(p: DoorProfile): DoorDescription {
  const symbol = p.symbol === OTHER ? symbolName(p) : `${symbolName(p)} หมายถึง${find(SYMBOLS, p.symbol).meaning}`;
  const nature = find(NATURE, p.nature);
  return {
    quote: find(QUOTES, p.quote).label,
    riddle: [find(APPROACHES, p.approach).riddle, find(VALUES, p.value).riddle],
    lines: [
      { label: "สีประตู", text: colorOf(p.color).label, ownerOnly: false },
      { label: "สัญลักษณ์กลางประตู", text: symbol, ownerOnly: false },
      { label: "ลวดลาย", text: `${nature.label} ${nature.meaning}`, ownerOnly: false },
      { label: "ฉากหลัง", text: find(PLACES, p.place).label, ownerOnly: false },
      { label: "คำที่อยากให้จดจำ", text: p.words[0], ownerOnly: false },
      { label: "อีก 2 คำของคุณ", text: p.words.slice(1).join(", "), ownerOnly: true },
      ...(p.item === "none" ? [] : [{
        label: "เครื่องหมายเล็กด้านล่าง", ownerOnly: true,
        text: p.item === OTHER ? p.itemText ?? "" : find(ITEMS, p.item).label,
      }]),
    ],
  };
}

// ─── Decoys ──────────────────────────────────────────────────────────────────

// Stand-ins for typed answers, so a typed one does not give away that a door is real
const DECOY_SYMBOLS = ["ร่ม", "กล้องถ่ายรูป", "แก้วกาแฟ", "จักรยาน", "กระเป๋าเป้", "กีตาร์"];
const DECOY_WORDS   = ["ใจเย็น", "ร่าเริง", "จริงใจ", "ใจดี", "ขี้เล่น", "รอบคอบ"];

const pick = <T,>(items: readonly T[]): T => items[Math.floor(Math.random() * items.length)];

const isTypedWord = (word: string) => !(WORDS as readonly string[]).includes(word);

/** A made-up profile that mirrors `real` in which answers were typed by hand. */
export function makeDecoyProfile(real: DoorProfile, taken: DoorProfile[]): DoorProfile {
  for (;;) {
    const words = [...WORDS].sort(() => Math.random() - 0.5).slice(0, WORD_COUNT) as string[];
    if (isTypedWord(real.words[0])) words[0] = pick(DECOY_WORDS);
    const typed = real.symbol === OTHER;
    const decoy: DoorProfile = {
      color: pick(DOOR_COLORS).id,
      symbol: typed ? OTHER : pick(SYMBOLS).id,
      symbolText: typed ? pick(DECOY_SYMBOLS) : undefined,
      nature: pick(NATURE).id, place: pick(PLACES).id, quote: pick(QUOTES).id, words,
      approach: pick(APPROACHES).id, value: pick(VALUES).id, item: pick(ITEMS).id,
    };
    // Never the same colour and symbol as another door, so each stands apart at a glance
    if (!taken.some((t) => t.color === decoy.color && symbolName(t) === symbolName(decoy))) return decoy;
  }
}

/** True when a guesser could not tell the two doors apart. */
export function looksSame(a: DoorProfile, b: DoorProfile): boolean {
  const seen = (p: DoorProfile) => [p.color, p.symbol, symbolName(p), p.nature, p.place, p.quote, p.words[0], p.approach, p.value, p.item].join("|");
  return seen(a) === seen(b);
}
