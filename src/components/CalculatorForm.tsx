import { BookmarkPlus, RotateCcw } from 'lucide-react';
import {
  CalculatorInput,
  CurrencyCode,
  RISK_PRESETS,
  formatMoney,
} from '../utils/calculator';

interface CalculatorFormProps {
  input: CalculatorInput;
  canSave: boolean;
  justSaved: boolean;
  onCurrencyChange: (currency: CurrencyCode) => void;
  onFieldChange: <K extends keyof CalculatorInput>(field: K, value: CalculatorInput[K]) => void;
  onQuickAddCapital: (delta: number) => void;
  onReset: () => void;
  onSavePlan: () => void;
}

export function CalculatorForm({
  input,
  canSave,
  justSaved,
  onCurrencyChange,
  onFieldChange,
  onQuickAddCapital,
  onReset,
  onSavePlan,
}: CalculatorFormProps) {
  const stopPctPreview =
    input.entry > 0 && input.stop > 0 && input.stop < input.entry
      ? -((input.entry - input.stop) / input.entry) * 100
      : null;

  const targetPctPreview =
    input.entry > 0 && input.target > input.entry
      ? ((input.target - input.entry) / input.entry) * 100
      : null;

  const quickSteps =
    input.currency === 'KRW'
      ? [
          { label: '+100만', delta: 1_000_000 },
          { label: '+1,000만', delta: 10_000_000 },
          { label: '+5,000만', delta: 50_000_000 },
        ]
      : [
          { label: '+$1,000', delta: 1_000 },
          { label: '+$5,000', delta: 5_000 },
          { label: '+$10,000', delta: 10_000 },
        ];

  return (
    <section
      aria-label="매수 수량 계산 입력"
      className="rounded-2xl border border-[#1e3a46] bg-[#0e1e26] p-5 sm:p-6"
    >
      <div className="mb-5 flex items-center justify-between gap-4 border-b border-[#1e3a46] pb-4">
        <div>
          <h2 className="font-display text-base font-bold text-slate-100">
            포지션 조건 입력
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">
            계좌 총액과 손절 기준가를 기준으로 자동 계산됩니다.
          </p>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#264653] bg-[#081217] px-3 py-1.5 text-xs font-semibold text-slate-300 transition-colors hover:border-slate-500 hover:text-white focus-visible:outline-2 focus-visible:outline-amber-400 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>기본값</span>
        </button>
      </div>

      {/* 통화 단위 선택 (Segmented Control) */}
      <div className="mb-5">
        <span className="mb-2 block text-xs font-semibold text-slate-300">
          통화 단위
        </span>
        <div
          role="group"
          aria-label="통화 단위 선택"
          className="grid grid-cols-2 gap-1.5 rounded-xl border border-[#1e3a46] bg-[#081217] p-1"
        >
          <button
            type="button"
            onClick={() => onCurrencyChange('KRW')}
            className={`min-h-[40px] rounded-lg px-3 py-2 text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
              input.currency === 'KRW'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                : 'text-slate-400 hover:text-slate-200 border border-transparent'
            }`}
          >
            원화 (₩ · 한국주식)
          </button>
          <button
            type="button"
            onClick={() => onCurrencyChange('USD')}
            className={`min-h-[40px] rounded-lg px-3 py-2 text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
              input.currency === 'USD'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                : 'text-slate-400 hover:text-slate-200 border border-transparent'
            }`}
          >
            달러 ($ · 미국주식)
          </button>
        </div>
      </div>

      {/* 종목명 (선택) */}
      <div className="mb-5">
        <label
          htmlFor="symbol-input"
          className="mb-1.5 flex items-center justify-between text-xs font-semibold text-slate-300"
        >
          <span>종목명 또는 메모 (선택)</span>
          <span className="text-[11px] font-normal text-slate-400">
            플랜 저장 및 링크 공유 시 표시
          </span>
        </label>
        <input
          id="symbol-input"
          type="text"
          maxLength={24}
          placeholder={input.currency === 'KRW' ? '예: 삼성전자, SK하이닉스' : '예: NVDA, AAPL, QQQ'}
          value={input.symbol ?? ''}
          onChange={(e) => onFieldChange('symbol', e.target.value)}
          className="w-full rounded-xl border border-[#264653] bg-[#081217] px-3.5 py-2.5 text-sm font-medium text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
        />
      </div>

      {/* 총 투자 계좌 금액 */}
      <div className="mb-5">
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <label
            htmlFor="capital-input"
            className="text-xs font-semibold text-slate-300"
          >
            총 투자 계좌 금액
          </label>
          <span className="font-mono-num text-xs font-semibold text-amber-300">
            {formatMoney(input.capital, input.currency)}
          </span>
        </div>
        <input
          id="capital-input"
          type="number"
          inputMode="decimal"
          min="0"
          step="any"
          value={input.capital || ''}
          onChange={(e) => onFieldChange('capital', Math.max(0, Number(e.target.value) || 0))}
          className="font-mono-num w-full rounded-xl border border-[#264653] bg-[#081217] px-3.5 py-2.5 text-base font-bold text-white focus:border-amber-400 focus:outline-none"
        />
        <div className="mt-2 grid grid-cols-3 gap-1.5">
          {quickSteps.map((step) => (
            <button
              key={step.label}
              type="button"
              onClick={() => onQuickAddCapital(step.delta)}
              className="min-h-[34px] rounded-lg border border-[#1e3a46] bg-[#0b1920] px-2 py-1 text-xs font-semibold text-slate-300 transition-colors hover:border-[#2e5869] hover:text-white whitespace-nowrap cursor-pointer"
            >
              {step.label}
            </button>
          ))}
        </div>
      </div>

      {/* 1회 최대 손실 허용 비율 */}
      <div className="mb-5">
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <label
            htmlFor="risk-input"
            className="text-xs font-semibold text-slate-300"
          >
            1회 최대 손실 허용 비율 (권장 1% ~ 2%)
          </label>
          <span className="font-mono-num text-xs font-semibold text-slate-300">
            {input.riskPct}%
          </span>
        </div>
        <input
          id="risk-input"
          type="number"
          inputMode="decimal"
          min="0.1"
          max="20"
          step="0.1"
          value={input.riskPct || ''}
          onChange={(e) => onFieldChange('riskPct', Math.max(0.1, Number(e.target.value) || 0.1))}
          className="font-mono-num w-full rounded-xl border border-[#264653] bg-[#081217] px-3.5 py-2.5 text-base font-bold text-white focus:border-amber-400 focus:outline-none"
        />
        <div className="mt-2 grid grid-cols-3 gap-1.5">
          {RISK_PRESETS.map((preset) => {
            const isActive = Math.abs(input.riskPct - preset.value) < 0.001;
            return (
              <button
                key={preset.value}
                type="button"
                onClick={() => onFieldChange('riskPct', preset.value)}
                className={`min-h-[38px] rounded-lg border px-2 py-1.5 text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'border-amber-500/60 bg-amber-500/20 text-amber-300'
                    : 'border-[#264653] bg-[#0b1920] text-slate-300 hover:border-slate-500 hover:text-white'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 매수 예정가 & 손절 기준가 */}
      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label
            htmlFor="entry-input"
            className="mb-1.5 block text-xs font-semibold text-slate-300"
          >
            매수 예정가
          </label>
          <input
            id="entry-input"
            type="number"
            inputMode="decimal"
            min="0"
            step="any"
            value={input.entry || ''}
            onChange={(e) => onFieldChange('entry', Math.max(0, Number(e.target.value) || 0))}
            className="font-mono-num w-full rounded-xl border border-[#264653] bg-[#081217] px-3.5 py-2.5 text-base font-bold text-white focus:border-amber-400 focus:outline-none"
          />
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <label
              htmlFor="stop-input"
              className="text-xs font-semibold text-slate-300"
            >
              손절 기준가 (필수)
            </label>
            {stopPctPreview !== null && (
              <span className="font-mono-num text-[11px] font-bold text-rose-400">
                {stopPctPreview.toFixed(1)}%
              </span>
            )}
          </div>
          <input
            id="stop-input"
            type="number"
            inputMode="decimal"
            min="0"
            step="any"
            value={input.stop || ''}
            onChange={(e) => onFieldChange('stop', Math.max(0, Number(e.target.value) || 0))}
            className="font-mono-num w-full rounded-xl border border-[#264653] bg-[#081217] px-3.5 py-2.5 text-base font-bold text-white focus:border-amber-400 focus:outline-none"
          />
        </div>
      </div>

      {/* 목표 매도가 */}
      <div className="mb-6">
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <label
            htmlFor="target-input"
            className="text-xs font-semibold text-slate-300"
          >
            목표 매도가 (선택 · 손익비 계산용)
          </label>
          {targetPctPreview !== null && (
            <span className="font-mono-num text-[11px] font-bold text-sky-400">
              +{targetPctPreview.toFixed(1)}%
            </span>
          )}
        </div>
        <input
          id="target-input"
          type="number"
          inputMode="decimal"
          min="0"
          step="any"
          value={input.target || ''}
          onChange={(e) => onFieldChange('target', Math.max(0, Number(e.target.value) || 0))}
          className="font-mono-num w-full rounded-xl border border-[#264653] bg-[#081217] px-3.5 py-2.5 text-base font-bold text-white focus:border-amber-400 focus:outline-none"
        />
      </div>

      {/* 플랜 저장 액션 */}
      <button
        type="button"
        disabled={!canSave}
        onClick={onSavePlan}
        className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-extrabold text-[#071318] transition-colors duration-150 hover:bg-amber-400 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 cursor-pointer"
      >
        <BookmarkPlus className="h-4 w-4" aria-hidden="true" />
        <span>{justSaved ? '매매 플랜이 저장되었습니다' : '현재 계산 플랜 저장하기'}</span>
      </button>
    </section>
  );
}
