# 🎰 점심 메뉴 룰렛

React + Next.js 14 + Tailwind CSS로 만든 점심 메뉴 랜덤 룰렛 웹앱입니다.

## 기능

- **룰렛 돌리기** — 버튼 클릭 시 캔버스 룰렛이 회전 후 랜덤 메뉴 선정
- **기본 메뉴 20개** — 한식 6 / 중식 5 / 일식 5 / 양식 4
- **카테고리 필터** — 전체 / 한식 / 중식 / 일식 / 양식 탭으로 필터링
- **메뉴 추가 / 삭제** — 우측 패널에서 실시간 추가·삭제
- **결과 애니메이션** — 바운스 인 모달 + 플로팅 이모지 컨페티
- **모바일 최적화** — 모바일 세로 레이아웃 / 데스크탑 2열 레이아웃

## 실행 방법

### 1. 의존성 설치

```bash
cd lunch-roulette
npm install
```

### 2. 개발 서버 실행

```bash
npm run dev
```

브라우저에서 `http://localhost:3000` 으로 접속하세요.

### 3. 프로덕션 빌드

```bash
npm run build
npm start
```

## Vercel 배포

별도 설정 없이 Vercel에 바로 배포 가능합니다.

```bash
# Vercel CLI 사용 시
npm i -g vercel
vercel
```

또는 GitHub에 push 후 [vercel.com](https://vercel.com)에서 레포지토리를 import하세요.

## 파일 구조

```
lunch-roulette/
├── app/
│   ├── globals.css      # Tailwind + 커스텀 애니메이션
│   ├── layout.tsx       # HTML 레이아웃 & 메타데이터
│   └── page.tsx         # 루트 페이지
├── components/
│   ├── LunchRoulette.tsx  # 메인 클라이언트 컴포넌트 (상태 관리)
│   ├── RouletteWheel.tsx  # Canvas 룰렛 휠 + 스핀 애니메이션
│   └── ResultModal.tsx    # 결과 모달 + 컨페티
├── types.ts             # MenuItem, Category 타입
├── next.config.js
├── tailwind.config.ts
└── package.json
```
