# STOCK DUCK · 2% 룰 매수 수량 계산기

감에 의존하는 분할 없는 몰빵 매매를 방지하고, 계좌 전체 자산을 보호하기 위한 **포지션 사이징(2% 룰) 웹 계산기**입니다.

## 주요 기능

- **원화(KRW) / 달러(USD) 실시간 전환**: 한국주식과 미국주식 모두에 맞춘 통화 포맷 및 기본값 프리셋 제공
- **적정 매수 수량 자동 산출**: 총 투자 계좌 금액, 1회 최대 손실 허용 비율(1%·2%·3% 또는 직접 입력), 매수 예정가, 손절 기준가 기반 즉시 계산
- **손익비(R:R) & 손익분기 승률 분석**: 목표 매도가 입력 시 목표 손익비와 계좌 유지를 위한 최소 승률 계산
- **연패 생존 시뮬레이션**: 리스크 비율별 연속 손절 시 잔고 생존율 및 손익비 매트릭스 제공
- **URL 공유 & 매매 플랜 저장**: 현재 계산 세팅을 링크로 복사해 공유하고, 관심 종목별 매매 플랜을 브라우저에 저장/CSV 내보내기 가능

## 로컬 실행 방법

```bash
npm install
npm run dev
```

프로덕션 빌드 테스트:

```bash
npm run build
npm run preview
```

## GitHub 업로드 및 Vercel 배포 가이드

1. 이 프로젝트를 GitHub 새 저장소(Repository)에 푸시합니다.
   ```bash
   git init
   git add .
   git commit -m "Initial commit: STOCK DUCK 2% rule calculator"
   git branch -M main
   git remote add origin https://github.com/<USERNAME>/<REPO_NAME>.git
   git push -u origin main
   ```
2. [Vercel](https://vercel.com)에 로그인한 뒤 **Add New Project**를 클릭합니다.
3. 방금 업로드한 GitHub 저장소를 선택합니다.
4. Framework Preset이 **Vite**로 자동 감지되는지 확인합니다 (`vercel.json` 포함됨).
   - Build Command: `npm run build`
   - Output Directory: `dist`
5. **Deploy**를 누르면 별도 환경 변수 설정 없이 즉시 배포 URL(`https://*.vercel.app`)이 생성됩니다.
