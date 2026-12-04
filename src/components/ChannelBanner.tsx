import { ExternalLink, Play } from 'lucide-react';

export function ChannelBanner() {
  return (
    <section
      id="channel"
      aria-labelledby="channel-heading"
      className="scroll-mt-20 rounded-2xl border border-amber-500/35 bg-gradient-to-br from-[#0f2530] to-[#09161d] p-6 sm:p-8"
    >
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="max-w-2xl">
          <div className="text-xs font-bold text-amber-300">
            STOCK DUCK 유튜브 · AI 주식연구소
          </div>
          <h2
            id="channel-heading"
            className="font-display mt-1.5 text-lg font-extrabold text-slate-50 sm:text-xl"
          >
            실전 2% 룰 적용법과 기법 검증 영상 확인하기
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-300">
            이 계산기 사용법과{' '}
            <strong className="font-bold text-white">승률 90% 기법 팩트체크 영상</strong>은
            유튜브에서 <strong className="font-bold text-amber-300">&apos;STOCK DUCK&apos;</strong>을
            검색하세요. 실시간 공포탐욕 및 종목 자동 스캐너{' '}
            <strong className="font-bold text-white">STOCK AI 컴파스</strong> 안내도 채널에서
            확인하실 수 있습니다.
          </p>
        </div>

        <a
          href="https://www.youtube.com/channel/UCrd2NaqA2SWv1v_pzB6dY0w"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-amber-500 px-5 py-3 text-sm font-extrabold text-[#071318] transition-colors duration-150 hover:bg-amber-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 whitespace-nowrap shrink-0"
        >
          <Play className="h-4 w-4 fill-current" aria-hidden="true" />
          <span>STOCK DUCK 유튜브 바로가기</span>
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
