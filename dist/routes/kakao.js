import { Router } from 'express';
import { BETA_NOTICE, basicCardCarousel, defaultQuick, makeQuickReplies, simpleText } from '../utils/kakao.js';
import { detectIntent } from '../utils/nlu.js';
import { pickHotels, flightOutline, budgetCityCandidates } from '../data/mock.js';
const router = Router();
// 안전 파서: 헤더가 text/plain 등이어도 JSON 추출 시도
function extractBody(req) {
    const b = req.body;
    if (!b)
        return {};
    if (typeof b === 'string') {
        try {
            return JSON.parse(b);
        }
        catch {
            return {};
        }
    }
    return b;
}
router.post('/skill', (req, res, next) => {
    try {
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        const body = extractBody(req);
        const utterance = body?.userRequest?.utterance;
        const { intent, slots } = detectIntent(utterance);
        const quick = defaultQuick;
        if (intent === 'hotel') {
            const items = pickHotels(slots.city, slots.budget);
            const header = `${BETA_NOTICE}

요청하신 조건에 맞춘 호텔 추천입니다.${slots.city ? ` (도시: ${slots.city})` : ''}${slots.budget ? ` · 예산: 약 ${slots.budget.toLocaleString()}원/박` : ''}`;
            const resp = basicCardCarousel(items, quick);
            resp.template.outputs.unshift({ simpleText: { text: header } });
            return res.status(200).json(resp);
        }
        if (intent === 'flight') {
            const text = `${BETA_NOTICE}

항공 추천 가이드입니다.
${flightOutline(slots.city, slots.persons, slots.budget)}

원하시는 날짜/출도착 시간/항공사 선호를 알려주시면 더 정교하게 제안드려요.`;
            const resp = simpleText(text, makeQuickReplies([
                ['직항만', '직항 항공 추천'],
                ['저녁출발', '저녁 출발 항공 추천'],
                ['예산맞춤', '예산 80만, 11/15–11/18, 2명'],
                ['상담원', '상담원 연결']
            ]));
            return res.status(200).json(resp);
        }
        if (intent === 'tour') {
            const text = `${BETA_NOTICE}

원하시는 도시·테마를 알려주시면 투어를 추천드립니다.
예) 오사카 유니버설 / 로마 시티투어 / 제주 액티비티`;
            const resp = simpleText(text, makeQuickReplies([
                ['오사카 투어', '오사카 투어 추천'],
                ['로마 투어', '로마 시티투어 추천'],
                ['제주 액티비티', '제주 액티비티 추천'],
                ['상담원', '상담원 연결']
            ]));
            return res.status(200).json(resp);
        }
        if (intent === 'budget') {
            const cities = budgetCityCandidates(slots.budget);
            const hotels = pickHotels(slots.city ?? cities[0], slots.budget, 3);
            const head = `${BETA_NOTICE}

맞춤 예산 추천 요약
- 예산: ${slots.budget ? `${slots.budget.toLocaleString()}원` : '미지정'}
- 기간: ${slots.start ?? '미지정'} ~ ${slots.end ?? '미지정'}
- 인원: ${slots.persons ?? '미지정'}명
- 후보 도시: ${cities.join(', ')}

호텔 후보(Top3)와 항공 개요를 함께 드립니다.`;
            const flight = flightOutline(slots.city ?? cities[0], slots.persons, slots.budget);
            const resp = basicCardCarousel(hotels, makeQuickReplies([
                ['후보도시 변경', '도시 후보 다시'],
                ['호텔 더보기', '호텔 더 추천'],
                ['항공상세', '항공 상세 추천'],
                ['상담원', '상담원 연결']
            ]));
            resp.template.outputs.unshift({ simpleText: { text: head } });
            resp.template.outputs.push({ simpleText: { text: flight } });
            return res.status(200).json(resp);
        }
        if (intent === 'agent') {
            const text = `${BETA_NOTICE}

상담원 연결 안내
- 카카오 채널 1:1 문의로 연결해 드립니다.
- 운영시간: 평일 10:00–18:00 (KST)
- 급한 문의: 메시지에 "급함"을 남겨주시면 우선 검토합니다.

※ KLYDOR는 정보 제공 + 마진형 모델이며 구독/수수료를 받지 않습니다.`;
            return res.status(200).json(simpleText(text, quick));
        }
        const guide = `KLYDOR에 오신 것을 환영합니다.
프리미엄 맞춤 여행 컨시어지로 호텔/항공/투어를 추천합니다.

${BETA_NOTICE}

예) 예산 80만, 11/15–11/18, 2명
예) 호텔 찾아줘 / 항공권 찾아줘 / 투어 추천해줘`;
        return res.status(200).json(simpleText(guide, quick));
    }
    catch (e) {
        return next(e);
    }
});
export default router;
