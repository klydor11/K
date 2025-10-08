export function makeQuickReplies(labels) {
    return labels.map(([label, msg]) => ({ label, action: 'message', messageText: msg }));
}
export function simpleText(text, quick) {
    return {
        version: '2.0',
        template: {
            outputs: [{ simpleText: { text } }],
            ...(quick && quick.length ? { quickReplies: quick } : {})
        }
    };
}
export function basicCardCarousel(items, quick) {
    const cards = items.map(i => ({
        title: i.title,
        description: i.description,
        thumbnail: { imageUrl: i.imageUrl },
        buttons: i.buttons ?? [
            { label: '상세/예약', action: 'webLink', webLinkUrl: i.linkUrl },
            { label: '문의하기', action: 'message', messageText: '상담원 연결' }
        ]
    }));
    return {
        version: '2.0',
        template: {
            outputs: [{ carousel: { type: 'basicCard', items: cards } }],
            ...(quick && quick.length ? { quickReplies: quick } : {})
        }
    };
}
export const defaultQuick = makeQuickReplies([
    ['호텔', '호텔 추천'],
    ['항공', '항공 추천'],
    ['투어', '투어 추천'],
    ['예산맞춤', '예산 80만, 11/15–11/18, 2명'],
    ['상담원', '상담원 연결']
]);
export const BETA_NOTICE = '※ 베타 운영(사업자등록 준비 중)으로 결제/예약 대행은 하지 않습니다.';
