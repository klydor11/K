# KLYDOR Concierge — Kakao i OpenBuilder Skill

## 1) 로컬 실행
```bash
git clone <REPO_URL>
cd klydor-kakao-skill
pnpm i
pnpm build
pnpm start
# http://localhost:4010/health
```

## 2) 로컬 테스트 (curl)
```bash
curl -s -X POST http://localhost:4010/kakao/skill   -H "Content-Type: application/json"   -d '{ "userRequest": { "utterance": "호텔 찾아줘", "user": { "id": "local-test" } } }' | jq
```

## 3) 로컬 테스트 (Windows PowerShell)
```powershell
$body = @{ userRequest = @{ utterance = "예산 80만, 11/15–11/18, 2명"; user = @{ id = "ps-test" } } } | ConvertTo-Json
Invoke-RestMethod -Uri "http://localhost:4010/kakao/skill" -Method POST -ContentType "application/json" -Body $body
```

## 4) Render 배포
- Render Web Service 생성 → `Node 20`
- Environment: 기본
- **Build:** `pnpm i && pnpm build`
- **Start:** `pnpm start`
- Health Check Path: `/health`
- 배포 URL 예: `https://<RENDER_HOST>.onrender.com`

## 5) OpenBuilder 연결 체크리스트
- [스킬] 요청 URL: `https://<RENDER_HOST>.onrender.com/kakao/skill`
- [스킬] 헤더: `Content-Type: application/json`
- [테스트 JSON]
```json
{ "userRequest": { "utterance": "호텔 찾아줘", "user": { "id": "ob-test" } } }
```
- [테스트] 응답이 Kakao v2 JSON인지 확인
- [문제해결] Invalid Json 시 점검
  1) URL 경로 오탈자(`/kakao/skill`)  
  2) 헤더 `Content-Type`  
  3) 요청 JSON 구조(`userRequest.utterance`)  
  4) 서버 빌드/로그 확인(Render Events/Logs)  
  5) 방화벽/터널 이슈 유무  
```)

