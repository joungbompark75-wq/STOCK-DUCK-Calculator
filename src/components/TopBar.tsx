import { Check, Share2 } from 'lucide-react';

interface TopBarProps {
  copied: boolean;
  onCopyShareLink: () => void;
}

export function TopBar({ copied, onCopyShareLink }: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#1e3a46] bg-[#071318]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
        <a
          href="#calculator"
          className="font-display text-lg font-extrabold tracking-tight text-slate-50 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-400"
        >
          STOCK DUCK
        </a>

        <nav
          aria-label="주요 섹션 이동"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300"
        >
          <a
            href="#calculator"
            className="whitespace-nowrap shrink-0 transition-colors hover:text-amber-300 hover:underline underline-offset-4"
          >
            매수 계산기
          </a>
          <a
            href="#simulation"
            className="whitespace-nowrap shrink-0 transition-colors hover:text-amber-300 hover:underline underline-offset-4"
          >
            연패 시뮬레이션
          </a>
          <a
            href="#saved-plans"
            className="whitespace-nowrap shrink-0 transition-colors hover:text-amber-300 hover:underline underline-offset-4"
          >
            저장된 플랜
          </a>
          <a
            href="#channel"
            className="whitespace-nowrap shrink-0 transition-colors hover:text-amber-300 hover:underline underline-offset-4"
          >
            유튜브 안내
          </a>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onCopyShareLink}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-amber-500/40 bg-amber-500/15 px-4 py-2 text-xs font-bold text-amber-300 transition-colors duration-150 hover:bg-amber-500/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                <span>링크 복사됨</span>
              </>
            ) : (
              <>
                <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>계산 링크 복사</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
