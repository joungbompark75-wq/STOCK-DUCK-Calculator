import { useCallback, useEffect, useMemo, useState } from 'react';
import { CalculatorForm } from './components/CalculatorForm';
import { ChannelBanner } from './components/ChannelBanner';
import { ResultsPanel } from './components/ResultsPanel';
import { RiskSimulationTable } from './components/RiskSimulationTable';
import { SavedPlansSection } from './components/SavedPlansSection';
import { TopBar } from './components/TopBar';
import {
  CalculatorInput,
  CurrencyCode,
  PRESET_DEFAULTS,
  SavedTradePlan,
  buildShareUrl,
  calculatePosition,
  exportPlansToCsv,
  loadSavedPlans,
  parseInputFromUrl,
  persistSavedPlans,
} from './utils/calculator';

export default function App() {
  const [input, setInput] = useState<CalculatorInput>(() => parseInputFromUrl());
  const [savedPlans, setSavedPlans] = useState<SavedTradePlan[]>(() => loadSavedPlans());
  const [copied, setCopied] = useState(false);
  const [justSaved, setJustSaved] = useState(false);

  const result = useMemo(() => calculatePosition(input), [input]);

  // Keep browser URL query string softly synced without polluting history stack
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const shareUrl = buildShareUrl(input);
    window.history.replaceState(null, '', shareUrl);
  }, [input]);

  const handleCurrencyChange = useCallback((currency: CurrencyCode) => {
    setInput((prev) => {
      if (prev.currency === currency) return prev;
      return {
        ...PRESET_DEFAULTS[currency],
        riskPct: prev.riskPct,
        symbol: '',
      };
    });
  }, []);

  const handleFieldChange = useCallback(
    <K extends keyof CalculatorInput>(field: K, value: CalculatorInput[K]) => {
      setInput((prev) => ({
        ...prev,
        [field]: value,
      }));
    },
    []
  );

  const handleQuickAddCapital = useCallback((delta: number) => {
    setInput((prev) => ({
      ...prev,
      capital: Math.max(0, prev.capital + delta),
    }));
  }, []);

  const handleReset = useCallback(() => {
    setInput((prev) => ({
      ...PRESET_DEFAULTS[prev.currency],
      symbol: '',
    }));
  }, []);

  const handleCopyShareLink = useCallback(async () => {
    const url = buildShareUrl(input);
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback copy for restricted environments
      const textarea = document.createElement('textarea');
      textarea.value = url;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  }, [input]);

  const handleSavePlan = useCallback(() => {
    if (!result.isValid || result.shares <= 0) return;

    const newPlan: SavedTradePlan = {
      ...input,
      id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      symbol: input.symbol?.trim() || `${input.currency} 매매 플랜`,
      createdAt: new Date().toISOString(),
      shares: result.shares,
      investAmount: result.investAmount,
      maxLoss: result.maxLoss,
      rrRatio: result.rrRatio,
    };

    setSavedPlans((prev) => {
      const updated = [newPlan, ...prev].slice(0, 30);
      persistSavedPlans(updated);
      return updated;
    });

    setJustSaved(true);
    window.setTimeout(() => setJustSaved(false), 2000);
  }, [input, result]);

  const handleLoadPlan = useCallback((plan: SavedTradePlan) => {
    setInput({
      currency: plan.currency,
      capital: plan.capital,
      riskPct: plan.riskPct,
      entry: plan.entry,
      stop: plan.stop,
      target: plan.target,
      symbol: plan.symbol,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleDeletePlan = useCallback((id: string) => {
    setSavedPlans((prev) => {
      const updated = prev.filter((p) => p.id !== id);
      persistSavedPlans(updated);
      return updated;
    });
  }, []);

  const handleExportCsv = useCallback(() => {
    if (savedPlans.length === 0) return;
    exportPlansToCsv(savedPlans);
  }, [savedPlans]);

  return (
    <div className="min-h-screen bg-[#071318] bg-[radial-gradient(circle_at_18%_8%,rgba(56,189,248,0.12),transparent_42%),radial-gradient(circle_at_85%_88%,rgba(245,158,11,0.09),transparent_42%)] text-slate-100 flex flex-col">
      <TopBar copied={copied} onCopyShareLink={handleCopyShareLink} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10 space-y-12">
        {/* Hero Header + Primary Calculator Workspace */}
        <section id="calculator" className="scroll-mt-20">
          <div className="mb-7 max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-300">
              <span>STOCK DUCK</span>
              <span aria-hidden="true">·</span>
              <span>무료 계좌 방어 도구</span>
              <span aria-hidden="true">·</span>
              <span>KRW / USD 실시간 지원</span>
            </div>
            <h1 className="font-display mt-2 text-3xl font-black tracking-tight text-slate-50 sm:text-4xl">
              2% 룰 매수 수량 계산기
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-300 sm:text-base">
              감으로 몰빵하지 마세요. 총 투자금과 손절 기준가만 입력하면 계좌가 깨지지 않는{' '}
              <strong className="font-bold text-white">적정 매수 수량</strong>과{' '}
              <strong className="font-bold text-white">손익비</strong>를 바로 계산합니다.
            </p>
          </div>

          <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <CalculatorForm
                input={input}
                canSave={result.isValid && result.shares > 0}
                justSaved={justSaved}
                onCurrencyChange={handleCurrencyChange}
                onFieldChange={handleFieldChange}
                onQuickAddCapital={handleQuickAddCapital}
                onReset={handleReset}
                onSavePlan={handleSavePlan}
              />
            </div>

            <div className="lg:col-span-7 flex flex-col">
              <ResultsPanel input={input} result={result} />
            </div>
          </div>
        </section>

        {/* Risk & Consecutive Loss Survival Simulation */}
        <RiskSimulationTable
          capital={input.capital}
          currency={input.currency}
          activeRiskPct={input.riskPct}
        />

        {/* Saved Trade Plans (LocalStorage) */}
        <SavedPlansSection
          plans={savedPlans}
          canSaveCurrent={result.isValid && result.shares > 0}
          onSaveCurrent={handleSavePlan}
          onLoadPlan={handleLoadPlan}
          onDeletePlan={handleDeletePlan}
          onExportCsv={handleExportCsv}
        />

        {/* YouTube Channel CTA */}
        <ChannelBanner />
      </main>

      <footer className="border-t border-[#1e3a46] bg-[#061015]">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-5 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>
            STOCK DUCK · 본 계산기는 투자 참고용 리스크 관리 도구이며, 최종 매매 판단의 책임은 투자자 본인에게 있습니다.
          </p>
          <a
            href="https://www.youtube.com/channel/UCrd2NaqA2SWv1v_pzB6dY0w"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-slate-300 transition-colors hover:text-amber-300 whitespace-nowrap"
          >
            YouTube · STOCK DUCK
          </a>
        </div>
      </footer>
    </div>
  );
}
