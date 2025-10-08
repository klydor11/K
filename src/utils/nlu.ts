// filename: src/utils/nlu.ts
export type Slots = {
  budget?: number;   // KRW
  start?: string;    // --MM-DD (연도 미지정)
  end?: string;      // --MM-DD
  persons?: number;
  city?: string;
};

export type Intent =
  | 'hotel'
  | 'flight'
  | 'tour'
  | 'budget'
  | 'agent'
  | 'help';

const cityDict = ['서울','제주','부산','오사카','도쿄','타이베이','파리','로마','홍콩','싱가포르'];

function parseBudget(text: string): number | undefined {
  // 80만, 150만원, 1,200,000원, 80만 원, 800000 KRW
  const m1 = text.match(/(\d{1,3}(?:[,\d]{0,3})*)(?:\s*)(?:원|KRW)/);
  if (m1) return Number(m1[1].replace(/,/g, ''));
  const m2 = text.match(/(\d{1,3})(?:\s*)만원/);
  if (m2) return Number(m2[1]) * 10000;
  const m3 = text.match(/(\d{1,3})(?:\s*)만\b/);
  if (m3) return Number(m3[1]) * 10000;
  return undefined;
}

function parsePersons(text: string): number | undefined {
  const m = text.match(/(\d+)\s*(?:명|인|people|명분)/i);
  if (m) return Number(m[1]);
  return undefined;
}

function normalizeMD(md: string) {
  // 11/15 -> --11-15 로 정규화 (연도 미지정)
  const [mm, dd] = md.split(/[./-]/).map(s => s.padStart(2, '0'));
  return `--${mm}-${dd}`;
}

function parseDateRange(text: string): { start?: string; end?: string } {
  // 11/15–11/18, 11.15~11.18, 11-15 - 11-18 허용
  // 인코딩 이슈 방지: en/em dash는 \u2013, \u2014 사용
  const m = text.match(/(\d{1,2}[./-]\d{1,2})\s*(?:\u2013|\u2014|~|-)\s*(\d{1,2}[./-]\d{1,2})/);
  if (m) {
    return { start: normalizeMD(m[1]), end: normalizeMD(m[2]) };
  }
  return {};
}

function parseCity(text: string): string | undefined {
  for (const c of cityDict) {
    if (text.includes(c)) return c;
  }
  return undefined;
}

export function detectIntent(utteranceRaw?: string): { intent: Intent; slots: Slots } {
  const utterance = (utteranceRaw || '').trim();
  const low = utterance.toLowerCase();

  const slots: Slots = {
    budget: parseBudget(utterance),
    persons: parsePersons(utterance),
    city: parseCity(utterance),
    ...parseDateRange(utterance)
  };

  if (low.match(/상담|상담원|사람|문의|콜백/)) return { intent: 'agent', slots };
  if (low.match(/호텔|숙소|리조트/)) return { intent: 'hotel', slots };
  if (low.match(/항공|비행기|항공권/)) return { intent: 'flight', slots };
  if (low.match(/투어|액티비티|패스/)) return { intent: 'tour', slots };
  if (low.match(/예산|맞춤|견적/)) return { intent: 'budget', slots };
  if (low.length === 0 || low.match(/도움|가이드|메뉴|처음|시작/)) return { intent: 'help', slots };

  // 슬롯 일부만 언급해도 예산맞춤으로 라우팅
  if (slots.budget || slots.start || slots.end || slots.persons) return { intent: 'budget', slots };

  return { intent: 'help', slots };
}
