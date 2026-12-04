import { ArrowUpRight, Download, Trash2 } from 'lucide-react';
import {
  SavedTradePlan,
  formatMoney,
  formatShares,
} from '../utils/calculator';

interface SavedPlansSectionProps {
  plans: SavedTradePlan[];
  canSaveCurrent: boolean;
  onSaveCurrent: () => void;
  onLoadPlan: (plan: SavedTradePlan) => void;
  onDeletePlan: (id: string) => void;
  onExportCsv: () => void;
}

export function SavedPlansSection({
  plans,
  canSaveCurrent,
  onSaveCurrent,
  onLoadPlan,
  onDeletePlan,
  onExportCsv,
}: SavedPlansSectionProps) {
  return (
    <section
      id="saved-plans"
      aria-labelledby="saved-plans-heading"
      className="scroll-mt-20"
    >
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2
            id="saved-plans-heading"
            className="font-display text-xl font-extrabold text-slate-50 sm:text-2xl"
          >
            저장된 매매 플랜
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            계산한 종목별 매수 계획을 브라우저에 저장해두고 비교하거나 CSV로 내보낼 수 있습니다.
          </p>
        </div>

        {plans.length > 0 && (
          <button
            type="button"
            onClick={onExportCsv}
            className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-[#264653] bg-[#0e1e26] px-3.5 py-2 text-xs font-bold text-slate-200 transition-colors hover:border-slate-500 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>CSV 내보내기</span>
          </button>
        )}
      </div>

      {plans.length === 0 ? (
        <div className="rounded-2xl border border-[#1e3a46] bg-[#0e1e26] px-6 py-10 text-center">
          <p className="text-sm font-semibold text-slate-200">
            아직 저장된 매매 플랜이 없습니다.
          </p>
          <p className="mt-1 text-xs text-slate-400">
            상단 계산기에서 종목명과 가격 조건을 입력한 뒤 플랜을 저장하면 이곳에 기록됩니다.
          </p>
          <button
            type="button"
            disabled={!canSaveCurrent}
            onClick={onSaveCurrent}
            className="mt-4 inline-flex min-h-[40px] items-center justify-center rounded-lg border border-amber-500/40 bg-amber-500/15 px-4 py-2 text-xs font-bold text-amber-300 transition-colors hover:bg-amber-500/25 disabled:opacity-40 cursor-pointer"
          >
            현재 계산 결과 저장하기
          </button>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#1e3a46] bg-[#0e1e26]">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-[#1e3a46] bg-[#081217] text-slate-400">
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">종목명</th>
                  <th className="px-4 py-3 font-semibold text-right whitespace-nowrap">매수가 / 손절가</th>
                  <th className="px-4 py-3 font-semibold text-right whitespace-nowrap">적정 수량</th>
                  <th className="px-4 py-3 font-semibold text-right whitespace-nowrap">총 매수금액</th>
                  <th className="px-4 py-3 font-semibold text-right whitespace-nowrap">손익비</th>
                  <th className="px-4 py-3 font-semibold text-right whitespace-nowrap">관리</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1e3a46]">
                {plans.map((plan) => (
                  <tr
                    key={plan.id}
                    className="transition-colors hover:bg-[#132833]/70"
                  >
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="font-bold text-slate-100">
                        {plan.symbol || '미지정 종목'}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {plan.currency} · 허용 {plan.riskPct}%
                      </div>
                    </td>
                    <td className="font-mono-num px-4 py-3 text-right text-slate-300 whitespace-nowrap">
                      {formatMoney(plan.entry, plan.currency)} /{' '}
                      <span className="text-rose-400">
                        {formatMoney(plan.stop, plan.currency)}
                      </span>
                    </td>
                    <td className="font-mono-num px-4 py-3 text-right font-bold text-emerald-400 whitespace-nowrap">
                      {formatShares(plan.shares)}
                    </td>
                    <td className="font-mono-num px-4 py-3 text-right text-slate-200 whitespace-nowrap">
                      {formatMoney(plan.investAmount, plan.currency)}
                    </td>
                    <td className="font-mono-num px-4 py-3 text-right font-semibold text-sky-400 whitespace-nowrap">
                      {plan.rrRatio > 0 ? `1 : ${plan.rrRatio.toFixed(2)}` : '-'}
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onLoadPlan(plan)}
                          className="inline-flex min-h-[32px] items-center gap-1 rounded-md border border-[#264653] bg-[#081217] px-2.5 py-1 text-xs font-semibold text-slate-200 transition-colors hover:border-amber-400/50 hover:text-amber-300 cursor-pointer"
                        >
                          <span>불러오기</span>
                          <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeletePlan(plan.id)}
                          aria-label={`${plan.symbol || '미지정 종목'} 플랜 삭제`}
                          className="inline-flex min-h-[32px] items-center justify-center rounded-md border border-transparent p-1.5 text-slate-400 transition-colors hover:border-rose-500/30 hover:bg-rose-500/10 hover:text-rose-400 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
