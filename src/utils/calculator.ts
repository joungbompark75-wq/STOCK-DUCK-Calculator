export type CurrencyCode = 'KRW' | 'USD';

export interface CalculatorInput {
  currency: CurrencyCode;
  capital: number;
  riskPct: number;
  entry: number;
  stop: number;
  target: number;
  symbol?: string;
}

export interface CalculatorResult {
  isValid: boolean;
  validationMessage: string | null;
  maxLoss: number;
  riskPerShare: number;
  stopPct: number;
  shares: number;
  investAmount: number;
  accountWeightPct: number;
  hasTarget: boolean;
  rewardPerShare: number;
  targetPct: number;
  expectedProfit: number;
  rrRatio: number;
  breakEvenWinRate: number;
  guidanceTone: 'positive' | 'caution' | 'warning';
  guidanceTitle: string;
  guidanceBody: string;
}

export interface SavedTradePlan extends CalculatorInput {
  id: string;
  symbol: string;
  createdAt: string;
  shares: number;
  investAmount: number;
  maxLoss: number;
  rrRatio: number;
}

export const PRESET_DEFAULTS: Record<CurrencyCode, Omit<CalculatorInput, 'symbol'>> = {
  KRW: {
    currency: 'KRW',
    capital: 50_000_000,
    riskPct: 2,
    entry: 70_000,
    stop: 63_000,
    target: 84_000,
  },
  USD: {
    currency: 'USD',
    capital: 30_000,
    riskPct: 2,
    entry: 350,
    stop: 315,
    target: 420,
  },
};

export const RISK_PRESETS = [
  { value: 1, label: '보수적 1%' },
  { value: 2, label: '표준 2% (권장)' },
  { value: 3, label: '공격적 3%' },
] as const;

export const STORAGE_KEY = 'stockduck_saved_plans_v1';

export function formatMoney(amount: number, currency: CurrencyCode): string {
  if (!Number.isFinite(amount)) return currency === 'USD' ? '$0' : '0원';
  if (currency === 'USD') {
    return (
      '$' +
      amount.toLocaleString('en-US', {
        minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
        maximumFractionDigits: 2,
      })
    );
  }
  return `${Math.round(amount).toLocaleString('ko-KR')}원`;
}

export function formatShares(shares: number): string {
  if (!Number.isFinite(shares) || shares <= 0) return '0주';
  return `${shares.toLocaleString('ko-KR')}주`;
}

export function calculatePosition(input: CalculatorInput): CalculatorResult {
  const safeCapital = Math.max(0, Number.isFinite(input.capital) ? input.capital : 0);
  const safeRiskPct = Math.max(0.1, Math.min(20, Number.isFinite(input.riskPct) ? input.riskPct : 2));
  const entry = Number.isFinite(input.entry) ? input.entry : 0;
  const stop = Number.isFinite(input.stop) ? input.stop : 0;
  const target = Number.isFinite(input.target) ? input.target : 0;

  const maxLoss = safeCapital * (safeRiskPct / 100);

  if (safeCapital <= 0) {
    return {
      isValid: false,
      validationMessage: '총 투자 계좌 금액을 0보다 크게 입력해주세요.',
      maxLoss: 0,
      riskPerShare: 0,
      stopPct: 0,
      shares: 0,
      investAmount: 0,
      accountWeightPct: 0,
      hasTarget: false,
      rewardPerShare: 0,
      targetPct: 0,
      expectedProfit: 0,
      rrRatio: 0,
      breakEvenWinRate: 0,
      guidanceTone: 'warning',
      guidanceTitle: '입력 확인 필요',
      guidanceBody: '총 투자 계좌 금액을 입력하면 1회 최대 손실 한도와 적정 매수 수량이 계산됩니다.',
    };
  }

  if (entry <= 0 || stop <= 0 || stop >= entry) {
    return {
      isValid: false,
      validationMessage: '손절 기준가는 매수 예정가보다 낮아야 합니다.',
      maxLoss,
      riskPerShare: 0,
      stopPct: 0,
      shares: 0,
      investAmount: 0,
      accountWeightPct: 0,
      hasTarget: false,
      rewardPerShare: 0,
      targetPct: 0,
      expectedProfit: 0,
      rrRatio: 0,
      breakEvenWinRate: 0,
      guidanceTone: 'warning',
      guidanceTitle: '손절가 범위 확인',
      guidanceBody: '매수가보다 낮은 손절 기준가를 입력하면 계좌 손실 한도 내 적정 수량이 자동 산출됩니다.',
    };
  }

  const riskPerShare = entry - stop;
  const stopPct = (riskPerShare / entry) * 100;
  const shares = Math.floor(maxLoss / riskPerShare);
  const investAmount = shares * entry;
  const accountWeightPct = safeCapital > 0 ? (investAmount / safeCapital) * 100 : 0;

  const hasTarget = target > entry;
  const rewardPerShare = hasTarget ? target - entry : 0;
  const targetPct = hasTarget ? (rewardPerShare / entry) * 100 : 0;
  const expectedProfit = hasTarget ? shares * rewardPerShare : 0;
  const rrRatio = hasTarget && riskPerShare > 0 ? rewardPerShare / riskPerShare : 0;
  const breakEvenWinRate = hasTarget && rrRatio > 0 ? (1 / (1 + rrRatio)) * 100 : 0;

  if (shares === 0) {
    return {
      isValid: true,
      validationMessage: null,
      maxLoss,
      riskPerShare,
      stopPct,
      shares: 0,
      investAmount: 0,
      accountWeightPct: 0,
      hasTarget,
      rewardPerShare,
      targetPct,
      expectedProfit: 0,
      rrRatio,
      breakEvenWinRate,
      guidanceTone: 'caution',
      guidanceTitle: '1주 리스크 초과',
      guidanceBody: `현재 1주당 손절 손실액(${formatMoney(riskPerShare, input.currency)})이 1회 최대 손실 한도(${formatMoney(maxLoss, input.currency)})보다 큽니다. 손절폭을 좁히거나 허용 비율을 조정하세요.`,
    };
  }

  if (accountWeightPct > 100) {
    return {
      isValid: true,
      validationMessage: null,
      maxLoss,
      riskPerShare,
      stopPct,
      shares,
      investAmount,
      accountWeightPct,
      hasTarget,
      rewardPerShare,
      targetPct,
      expectedProfit,
      rrRatio,
      breakEvenWinRate,
      guidanceTone: 'caution',
      guidanceTitle: '현금 비중 초과 주의',
      guidanceBody: `손절폭(-${stopPct.toFixed(1)}%)이 매우 타이트해 계산된 매수 금액이 총 계좌 금액의 ${accountWeightPct.toFixed(1)}%를 차지합니다. 레버리지 없이 운용하려면 계좌 잔고 한도 내에서 매수하세요.`,
    };
  }

  if (hasTarget) {
    if (rrRatio >= 2) {
      return {
        isValid: true,
        validationMessage: null,
        maxLoss,
        riskPerShare,
        stopPct,
        shares,
        investAmount,
        accountWeightPct,
        hasTarget,
        rewardPerShare,
        targetPct,
        expectedProfit,
        rrRatio,
        breakEvenWinRate,
        guidanceTone: 'positive',
        guidanceTitle: '우수한 손익비 구간',
        guidanceBody: `손익비 1 : ${rrRatio.toFixed(1)} 구조입니다. 10번 매매 중 ${Math.ceil(breakEvenWinRate / 10)}번 이상만 목표가에 도달해도 계좌는 우상향합니다.`,
      };
    }

    return {
      isValid: true,
      validationMessage: null,
      maxLoss,
      riskPerShare,
      stopPct,
      shares,
      investAmount,
      accountWeightPct,
      hasTarget,
      rewardPerShare,
      targetPct,
      expectedProfit,
      rrRatio,
      breakEvenWinRate,
      guidanceTone: 'caution',
      guidanceTitle: '손익비 보완 권장',
      guidanceBody: `손익비가 1 : ${rrRatio.toFixed(1)}로 다소 낮습니다. 손절폭을 줄이거나 목표가를 높여 최소 1 : 2 이상 구간에서 진입하는 전략을 검토하세요.`,
    };
  }

  return {
    isValid: true,
    validationMessage: null,
    maxLoss,
    riskPerShare,
    stopPct,
    shares,
    investAmount,
    accountWeightPct,
    hasTarget,
    rewardPerShare,
    targetPct,
    expectedProfit,
    rrRatio,
    breakEvenWinRate,
    guidanceTone: 'positive',
    guidanceTitle: '계좌 방어 한도 준수',
    guidanceBody: `${formatShares(shares)}만 매수하면 손절이 발생해도 계좌 전체 손실은 ${safeRiskPct}% 이내(${formatMoney(maxLoss, input.currency)})로 제한됩니다.`,
  };
}

export function parseInputFromUrl(): CalculatorInput {
  if (typeof window === 'undefined') {
    return { ...PRESET_DEFAULTS.KRW, symbol: '' };
  }

  const params = new URLSearchParams(window.location.search);
  const rawCur = params.get('cur');
  const currency: CurrencyCode = rawCur === 'USD' ? 'USD' : 'KRW';
  const fallback = PRESET_DEFAULTS[currency];

  const numOrFallback = (key: string, def: number): number => {
    const val = params.get(key);
    if (val === null || val === '') return def;
    const parsed = Number(val);
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : def;
  };

  return {
    currency,
    capital: numOrFallback('cap', fallback.capital),
    riskPct: numOrFallback('risk', fallback.riskPct),
    entry: numOrFallback('entry', fallback.entry),
    stop: numOrFallback('stop', fallback.stop),
    target: numOrFallback('target', fallback.target),
    symbol: params.get('sym')?.slice(0, 24) ?? '',
  };
}

export function buildShareUrl(input: CalculatorInput): string {
  const url = new URL(window.location.href);
  url.search = '';
  url.searchParams.set('cur', input.currency);
  url.searchParams.set('cap', String(input.capital));
  url.searchParams.set('risk', String(input.riskPct));
  url.searchParams.set('entry', String(input.entry));
  url.searchParams.set('stop', String(input.stop));
  url.searchParams.set('target', String(input.target));
  if (input.symbol && input.symbol.trim()) {
    url.searchParams.set('sym', input.symbol.trim());
  }
  return url.toString();
}

export function loadSavedPlans(): SavedTradePlan[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function persistSavedPlans(plans: SavedTradePlan[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(plans));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function exportPlansToCsv(plans: SavedTradePlan[]): void {
  const headers = [
    '저장일시',
    '종목명',
    '통화',
    '총계좌금액',
    '허용손실(%)',
    '매수예정가',
    '손절기준가',
    '목표매도가',
    '적정수량(주)',
    '총매수금액',
    '최대손실한도',
    '손익비',
  ];

  const rows = plans.map((p) => [
    new Date(p.createdAt).toLocaleString('ko-KR'),
    `"${(p.symbol || '미지정').replace(/"/g, '""')}"`,
    p.currency,
    p.capital,
    p.riskPct,
    p.entry,
    p.stop,
    p.target,
    p.shares,
    p.investAmount,
    p.maxLoss,
    p.rrRatio > 0 ? `1:${p.rrRatio.toFixed(2)}` : '-',
  ]);

  const csvContent = '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `stockduck_2pct_plans_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
