import express from 'express';
import kakaoRouter from './routes/kakao.js';
const app = express();
// 미들웨어: 잘못된 Content-Type도 안전 처리
app.use(express.json({ strict: false, limit: '1mb' }));
app.use(express.text({ type: '*/*', limit: '1mb' }));
// health
app.get('/health', (_req, res) => {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.status(200).json({ ok: true, service: 'klydor', time: new Date().toISOString() });
});
// kakao skill route
app.use('/kakao', kakaoRouter);
// 전역 에러 핸들러: 항상 Kakao v2 JSON
// eslint-disable-next-line @typescript-eslint/no-unused-vars
app.use((err, _req, res, _next) => {
    console.error('[ERROR]', err);
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.status(200).json({
        version: '2.0',
        template: {
            outputs: [
                {
                    simpleText: {
                        text: `일시적인 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.

※ 베타 운영(사업자등록 준비 중)으로 결제/예약 대행은 하지 않습니다.`
                    }
                }
            ],
            quickReplies: [
                { label: '호텔', action: 'message', messageText: '호텔 추천' },
                { label: '항공', action: 'message', messageText: '항공 추천' },
                { label: '투어', action: 'message', messageText: '투어 추천' },
                { label: '예산맞춤', action: 'message', messageText: '예산 80만, 11/15–11/18, 2명' },
                { label: '상담원', action: 'message', messageText: '상담원 연결' }
            ]
        }
    });
});
const PORT = process.env.PORT ? Number(process.env.PORT) : 4010;
app.listen(PORT, () => {
    console.log(`[KLYDOR] Server started on port ${PORT}`);
});
