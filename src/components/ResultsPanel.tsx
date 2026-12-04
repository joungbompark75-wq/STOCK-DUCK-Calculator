import { AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import {
  CalculatorInput,
  CalculatorResult,
  formatMoney,
  formatShares,
} from '../utils/calculator';

interface ResultsPanelProps {
  input: CalculatorInput;
  result: CalculatorResult;
}

export function ResultsPanel({ input, result }: ResultsPanelProps) {
  const { currency, entry, stop, target, riskPct } = input;

  // Compute proportional markers for the Stop -> Entry -> Target visual bar
  const hasRange = result.isValid && entry > stop;
  const maxPrice = result.hasTarget ? target : entry + (entry - stop) * 2;
  const minPrice = stop;
  const span = Math.max(1, maxPrice - minPrice);
  const entryPosPct = hasRange
    ? Math.min(82, Math.max(18, ((entry - minPrice) / span) * 100))
    : 35;

  const toneStyles = {
    positive: {
      border: 'border-emerald-500/35 bg-emerald-500/10 text-emerald-200',
      label: '적정 구조',
      Icon: CheckCircle2,
      iconColor: 'text-emerald-400',
    },
    caution: {
      border: 'border-amber-500/40 bg-amber-500/10 text-amber-100',
      label: '검토 필요',
      Icon: Info,
      iconColor: 'text-amber-400',
    },
    warning: {
      border: 'border-rose-500/40 bg-rose-500/10 text-rose-100',
      label: '입력 확인',
      Icon: AlertTriangle,
      iconColor: 'text-rose-400',
    },
  }[result.guidanceTone];

  const GuidanceIcon = toneStyles.Icon;

  return (
    <section
      aria-label="적정 매수 수량 계산 결과"
      className="flex flex-1 flex-col justify-between rounded-2xl border border-[#1e3a46] bg-[#0e1e26] overflow-hidden"
    >
      {/* Top Primary Focal Output */}
      <div className="bg-gradient-to-br from-emerald-500/12 via-[#0b1920] to-[#081217] p-6 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
          <span className="font-semibold text-slate-300">
            적정 매수 수량 (손절 시 계좌 -{riskPct}% 이내 방어)
          </span>
          {input.symbol?.trim() && (
            <span className="font-semibold text-amber-300">
              {input.symbol.trim()}
            </span>
          )}
        </div>

        <div className="mt-3 flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <div className="font-mono-num text-4xl font-extrabold tracking-tight text-emerald-400 sm:text-5xl">
            {result.isValid ? formatShares(result.shares) : '입력 확인'}
          </div>
          {result.isValid && (
            <span className="font-mono-num text-sm font-semibold text-slate-300">
              1주당 손절 리스크 {formatMoney(result.riskPerShare, currency)}
            </span>
          )}
        </div>

        <p className="font-mono-num mt-2.5 text-sm text-slate-200">
          {result.isValid
            ? `총 매수금액 ${formatMoney(result.investAmount, currency)} · 계좌 비중 ${result.accountWeightPct.toFixed(1)}%`
            : result.validationMessage}
        </p>
      </div>

      {/* Hairline-divided Secondary Metrics Grid */}
      <div className="grid grid-cols-1 divide-y divide-[#1e3a46] border-t border-[#1e3a46] sm:grid-cols-2 sm:divide-x sm:divide-y-0">
        <div className="bg-[#081217]/70 p-5 sm:p-6">
          <div className="text-xs font-semibold text-slate-400">
            1회 최대 손실 한도
          </div>
          <div className="font-mono-num mt-1.5 text-2xl font-extrabold text-rose-400 sm:text-3xl">
            {formatMoney(result.maxLoss, currency)}
          </div>
          <div className="font-mono-num mt-1.5 text-xs text-slate-300">
            {result.isValid
              ? `손절폭 -${result.stopPct.toFixed(1)}% (계좌의 ${riskPct}%)`
              : '손절폭 -'}
          </div>
        </div>

        <div className="bg-[#081217]/70 p-5 sm:p-6">
          <div className="text-xs font-semibold text-slate-400">
            손익비 (목표 매도가 기준)
          </div>
          <div className="font-mono-num mt-1.5 text-2xl font-extrabold text-sky-400 sm:text-3xl">
            {result.isValid && result.hasTarget
              ? `1 : ${result.rrRatio.toFixed(2)}`
              : '-'}
          </div>
          <div className="font-mono-num mt-1.5 text-xs text-slate-300">
            {result.isValid && result.hasTarget
              ? `손익분기 승률 ${result.breakEvenWinRate.toFixed(1)}% · 예상수익 +${formatMoney(result.expectedProfit, currency)}`
              : '매수가보다 높은 목표가 입력 시 계산'}
          </div>
        </div>
      </div>

      {/* Visual Price Ladder: Stop -> Entry -> Target */}
      <div className="border-t border-[#1e3a46] bg-[#0a171d] px-5 py-5 sm:px-6">
        <div className="mb-3 flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-300">가격 구간 및 손익비 구조</span>
          <span className="font-mono-num text-slate-400">
            {result.isValid && result.hasTarget
              ? `위험 -${result.stopPct.toFixed(1)}% / 기대 +${result.targetPct.toFixed(1)}%`
              : result.isValid
              ? `손절폭 -${result.stopPct.toFixed(1)}%`
              : '유효한 가격 입력 대기'}
          </span>
        </div>

        <div
          aria-hidden="true"
          className="relative flex h-3 w-full overflow-hidden rounded-full bg-[#122630]"
        >
          <div
            className="h-full bg-rose-500/75 transition-all duration-200"
            style={{ width: `${hasRange ? entryPosPct : 35}%` }}
          />
          <div
            className={`h-full transition-all duration-200 ${
              result.hasTarget ? 'bg-emerald-400/80' : 'bg-slate-700/60'
            }`}
            style={{ width: `${hasRange ? 100 - entryPosPct : 65}%` }}
          />
        </div>

        <div className="mt-2.5 grid grid-cols-3 gap-2 text-xs">
          <div>
            <div className="text-[11px] text-rose-400 font-semibold">손절 기준가</div>
            <div className="font-mono-num font-bold text-slate-200">
              {stop > 0 ? formatMoney(stop, currency) : '-'}
            </div>
          </div>
          <div className="text-center">
            <div className="text-[11px] text-slate-400 font-semibold">매수 예정가</div>
            <div className="font-mono-num font-bold text-white">
              {entry > 0 ? formatMoney(entry, currency) : '-'}
            </div>
          </div>
          <div className="text-right">
            <div className="text-[11px] text-sky-400 font-semibold">목표 매도가</div>
            <div className="font-mono-num font-bold text-slate-200">
              {result.hasTarget ? formatMoney(target, currency) : '미입력'}
            </div>
          </div>
        </div>
      </div>

      {/* Strategy Advice Callout (Clean full border, no thick left bar) */}
      <div className="border-t border-[#1e3a46] p-5 sm:p-6">
        <div
          className={`flex items-start gap-3 rounded-xl border p-4 ${toneStyles.border}`}
        >
          <GuidanceIcon
            className={`mt-0.5 h-5 w-5 shrink-0 ${toneStyles.iconColor}`}
            aria-hidden="true"
          />
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs font-extrabold">
              <span>{toneStyles.label}</span>
              <span aria-hidden="true">·</span>
              <span>{result.guidanceTitle}</span>
            </div>
            <p className="mt-1 text-xs leading-relaxed sm:text-[13px]">
              {result.guidanceBody}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
