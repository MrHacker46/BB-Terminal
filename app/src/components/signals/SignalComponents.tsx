// Reusable signal display components extracted from INTEL.tsx

import { cn } from "@/lib/cn";
import { levelDot, type Signal } from "@/lib/signals";

/**
 * Display a single signal row with indicator dot, label, and optional detail
 */
export function SignalRow({ s }: { s: Signal }) {
  return (
    <div className="flex items-center gap-2">
      <span className={cn("w-2 h-2 rounded-full shrink-0", levelDot(s.level))} />
      <span className={cn(
        "flex-1",
        s.level === "bull" && "up",
        s.level === "bear" && "down",
        s.level === "neutral" && "text-term-text",
        s.level === "na" && "text-term-muted",
      )}>{s.label}</span>
      {s.detail && <span className="num text-term-muted text-[11px]">{s.detail}</span>}
    </div>
  );
}

/**
 * Key-Value pair display for financial metrics
 */
export function KV({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <>
      <div className="sub-header py-0.5">{k}</div>
      <div className="num text-right py-0.5">{v}</div>
    </>
  );
}

/**
 * NoDataBlock component for displaying empty state with suggestions
 */
export interface NoDataBlockProps {
  symbol: string;
  suggestions?: Array<{ symbol: string; name: string }>;
  onSuggestionClick?: (symbol: string) => void;
  trySymbols?: string[];
}

export function NoDataBlock({ 
  symbol, 
  suggestions = [],
  onSuggestionClick,
  trySymbols = ["AAPL", "MSFT", "NVDA", "TSLA", "GOOGL"]
}: NoDataBlockProps) {
  return (
    <div className="p-8 flex flex-col items-start gap-4 max-w-2xl">
      <div>
        <div className="text-term-red text-[11px] uppercase tracking-[0.3em] font-bold">NO DATA</div>
        <div className="text-term-heading text-xl mt-1">
          <span className="text-term-amber font-bold num">{symbol}</span> returned no usable data.
        </div>
      </div>
      <div className="text-term-text text-[12px] leading-relaxed">
        This ticker may be: a mutual fund / OTC / delisted security, or simply a typo.
        Yahoo Finance (the default provider) has no price, financials, or analyst coverage for it.
      </div>

      {suggestions.length > 0 && (
        <div className="w-full">
          <div className="sub-header mb-2">Did you mean…</div>
          <div className="flex flex-col border border-term-border">
            {suggestions.map((r) => (
              <button
                key={r.symbol}
                onClick={() => onSuggestionClick?.(r.symbol)}
                className="flex items-baseline gap-3 px-3 py-2 text-left hover:bg-term-amberSubtle border-b border-term-borderSoft last:border-0"
              >
                <span className="num text-term-amber font-bold w-20">{r.symbol}</span>
                <span className="text-term-heading flex-1 truncate">{r.name}</span>
                <span className="sub-header">OPEN INTEL →</span>
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="flex items-center gap-2 border-t border-term-border pt-4 text-[11px]">
        <span className="sub-header">TRY:</span>
        {trySymbols.map((s) => (
          <button key={s} onClick={() => onSuggestionClick?.(s)}
            className="px-2 py-0.5 border border-term-border hover:border-term-amber hover:text-term-amber text-term-amber num">
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}
