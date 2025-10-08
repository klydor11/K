export type Hotel = {
  city: string;
  name: string;
  desc: string;
  image: string;
  link: string;
  priceKRW: number; // 1박가(예시)
  tags?: string[];
};

export const HOTELS: Hotel[] = [
  { city: '오사카', name: 'KLYDOR Select 오사카 베이', desc: '바다전망 · 조식 · 스파', image: 'https://picsum.photos/seed/osaka1/600/400', link: 'https://example.com/osaka1', priceKRW: 180000, tags: ['스파','베이뷰'] },
  { city: '오사카', name: '오사카 시티 엘리트', desc: '역세권 · 루프탑바', image: 'https://picsum.photos/seed/osaka2/600/400', link: 'https://example.com/osaka2', priceKRW: 140000, tags: ['역세권'] },
  { city: '오사카', name: '오사카 모던 스위트', desc: '가족룸 · 넓은객실', image: 'https://picsum.photos/seed/osaka3/600/400', link: 'https://example.com/osaka3', priceKRW: 160000 },
  { city: '제주', name: '제주 씨사이드 프리미어', desc: '바다뷰 · 조식', image: 'https://picsum.photos/seed/jeju1/600/400', link: 'https://example.com/jeju1', priceKRW: 190000 },
  { city: '제주', name: '제주 포레스트 라운지', desc: '숲속 힐링 · 온천', image: 'https://picsum.photos/seed/jeju2/600/400', link: 'https://example.com/jeju2', priceKRW: 150000 },
  { city: '타이베이', name: '타이베이 시티 프라임', desc: '명동급 상권 · 쇼핑', image: 'https://picsum.photos/seed/taipei1/600/400', link: 'https://example.com/taipei1', priceKRW: 130000 },
  { city: '타이베이', name: '타이베이 클래식 리버', desc: '리버뷰 · 조식', image: 'https://picsum.photos/seed/taipei2/600/400', link: 'https://example.com/taipei2', priceKRW: 120000 },
  { city: '도쿄', name: '도쿄 미드타운 엘리트', desc: '미드타운 · 라운지', image: 'https://picsum.photos/seed/tokyo1/600/400', link: 'https://example.com/tokyo1', priceKRW: 220000 },
  { city: '부산', name: '부산 하버 스카이', desc: '오션뷰 · 역세권', image: 'https://picsum.photos/seed/busan1/600/400', link: 'https://example.com/busan1', priceKRW: 170000 }
];

export function pickHotels(city?: string, budgetKRW?: number, limit = 3) {
  let list = HOTELS;
  if (city) list = list.filter(h => h.city === city);
  if (budgetKRW) list = list.filter(h => h.priceKRW <= budgetKRW);
  if (list.length === 0) list = HOTELS.slice(0, 5);
  return list.slice(0, limit).map(h => ({
    title: `${h.city} · ${h.name}`,
    description: `${h.desc} · 1박 약 ${Math.round(h.priceKRW/1000)*1000}원`,
    imageUrl: h.image,
    linkUrl: h.link
  }));
}

export function flightOutline(city?: string, persons?: number, budgetKRW?: number) {
  const p = persons ?? 2;
  const base = budgetKRW ? Math.min(450000, Math.max(150000, Math.floor(budgetKRW / Math.max(p,1)))) : 300000;
  const est = Math.round(base / 10000) * 10000;
  const dest = city ?? '오사카/타이베이/도쿄(예시)';
  return `항공 개요 (예시)
- 구간: 인천 → ${dest}
- 좌석: 이코노미 기준
- 예상 1인 왕복가: 약 ${est.toLocaleString()}원
- 수하물/출도착 시간은 항공사별 상이

${persons ? `* 인원 ${p}명 기준 총액 대략 ${ (est*p).toLocaleString()}원` : ''}`;
}

export function budgetCityCandidates(budgetKRW?: number) {
  if (!budgetKRW) return ['오사카','타이베이','도쿄'];
  if (budgetKRW <= 700000) return ['오사카','타이베이','후쿠오카'];
  if (budgetKRW <= 1200000) return ['오사카','타이베이','도쿄'];
  return ['도쿄','싱가포르','홍콩'];
}
