# GuestCut

행사 참여자가 QR로 사진을 올리고, 하트 투표로 베스트 컷을 뽑아 상금을 주는 서비스.

## 개발

```bash
npm install
npm run dev   # http://localhost:3000/e/demo
```

## 구조

- `src/app/e/[slug]` 게스트 화면: 커버, 참여, 업로드, 갤러리, 사진 상세, 내 사진, 결과
- `src/lib/event-store.tsx` 게스트 상태. 현재는 localStorage 목업이며, 백엔드 단계에서 Supabase + R2로 교체
- `src/lib/config.ts` 브랜드 이름, 행사 유형별 문구
- `src/lib/mock.ts` 데모 행사 데이터

## 진행 단계

1. 기반과 디자인 시스템 ✅
2. 게스트 화면 (목업 데이터) ✅
3. 백엔드 연결 (Supabase, R2)
4. 주최자 화면과 QR 키트
5. 스크린 모드
6. 결제와 출시
