import { CurrencyCode, formatMoney } from '../utils/calculator';

interface RiskSimulationTableProps {
  capital: number;
  currency: CurrencyCode;
  activeRiskPct: number;
}

const SIMULATION_RISKS = [1, 2, 3, 5, 10];
const RR_MATRIX = [
  { ratio: '1 : 1.0', breakEven: '50.0%', tenTrades: '5승 5패 시 본전' },
  { ratio: '1 : 1.5', breakEven: '40.0%', tenTrades: '4승 6패 시 본전' },
  { ratio: '1 : 2.0', breakEven: '33.3%', tenTrades: '4승 6패만 해도 수익' },
  { ratio: '1 : 3.0', breakEven: '25.0%', tenTrades: '3승 7패만 해도 수익' },
];

export function RiskSimulationTable({
  capital,
  currency,
  activeRiskPct,
}: RiskSimulationTableProps) {
  return (
    <section
      id="simulation"
      aria-labelledby="simulation-heading"
      className="scroll-mt-20"
    >
      <div className="mb-5 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2
            id="simulation-heading"
            className="font-display text-xl font-extrabold text-slate-50 sm:text-2xl"
          >
            2% 룰이 계좌를 살리는 수학적 이유
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            연속 손절이 발생했을 때 리스크 비율별 계좌 잔고 생존율과 회복에 필요한 수익률입니다.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Consecutive Loss Survival Table */}
        <div className="lg:col-span-7 overflow-hidden rounded-2xl border border-[#1e3a46] bg-[#0e1e26]">
          <div className="border-b border-[#1e3a46] px-5 py-3.5">
            <h3 className="text-sm font-bold text-slate-100">
              연속 손절 시 계좌 잔고 생존 시뮬레이션
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-[#1e3a46] bg-[#081217] text-slate-400">
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">1회 손실 비율</th>
                  <th className="px-4 py-3 font-semibold text-right whitespace-nowrap">3연패 후 잔고</th>
                  <th className="px-4 py-3 font-semibold text-right whitespace-nowrap">5연패 후 잔고</th>
                  <th className="px-4 py-3 font-semibold text-right whitespace-nowrap">10연패 후 생존율</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1e3a46]">
                {SIMULATION_RISKS.map((pct) => {
                  const factor = 1 - pct / 100;
                  const after3 = capital * Math.pow(factor, 3);
                  const after5 = capital * Math.pow(factor, 5);
                  const survival10 = Math.pow(factor, 10) * 100;
                  const isCurrent = Math.abs(activeRiskPct - pct) < 0.05;
                  const isDanger = pct >= 5;

                  return (
                    <tr
                      key={pct}
                      className={`transition-colors ${
                        isCurrent
                          ? 'bg-amber-500/10'
                          : 'hover:bg-[#132833]/70'
                      }`}
                    >
                      <td className="px-4 py-3 font-semibold whitespace-nowrap">
                        <span className={isCurrent ? 'text-amber-300' : 'text-slate-200'}>
                          {pct}% {pct === 2 ? '(권장)' : isDanger ? '(위험)' : ''}
                        </span>
                      </td>
                      <td className="font-mono-num px-4 py-3 text-right text-slate-200 whitespace-nowrap">
                        {formatMoney(after3, currency)}
                      </td>
                      <td className="font-mono-num px-4 py-3 text-right text-slate-200 whitespace-nowrap">
                        {formatMoney(after5, currency)}
                      </td>
                      <td
                        className={`font-mono-num px-4 py-3 text-right font-bold whitespace-nowrap ${
                          isDanger
                            ? 'text-rose-400'
                            : pct <= 2
                            ? 'text-emerald-400'
                            : 'text-amber-300'
                        }`}
                      >
                        {survival10.toFixed(1)}%
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Risk-Reward Breakeven Win Rate Matrix */}
        <div className="lg:col-span-5 overflow-hidden rounded-2xl border border-[#1e3a46] bg-[#0e1e26]">
          <div className="border-b border-[#1e3a46] px-5 py-3.5">
            <h3 className="text-sm font-bold text-slate-100">
              손익비별 손익분기 최소 승률
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-[#1e3a46] bg-[#081217] text-slate-400">
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">목표 손익비</th>
                  <th className="px-4 py-3 font-semibold text-right whitespace-nowrap">손익분기 승률</th>
                  <th className="px-4 py-3 font-semibold text-right whitespace-nowrap">10회 매매 기준</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1e3a46]">
                {RR_MATRIX.map((row) => (
                  <tr key={row.ratio} className="hover:bg-[#132833]/70 transition-colors">
                    <td className="font-mono-num px-4 py-3 font-bold text-sky-400 whitespace-nowrap">
                      {row.ratio}
                    </td>
                    <td className="font-mono-num px-4 py-3 text-right font-semibold text-slate-100 whitespace-nowrap">
                      {row.breakEven}
                    </td>
                    <td className="px-4 py-3 text-right text-xs text-slate-300 whitespace-nowrap">
                      {row.tenTrades}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
