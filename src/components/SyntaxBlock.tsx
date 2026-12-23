import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { LanguageId } from '../types';
import { highlightLine } from '../utils/syntax';

interface SyntaxBlockProps {
  code: string;
  languageId: LanguageId;
  showCopy?: boolean;
  label?: string;
}

export function SyntaxBlock({ code, languageId, showCopy = false, label }: SyntaxBlockProps) {
  const [copied, setCopied] = useState(false);
  const lines = code.split('\n');

  const handleCopy = () => {
    if (!navigator.clipboard) return;
    navigator.clipboard.writeText(code).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="rounded-xl border border-[#2a2e38] bg-[#13151b] text-[#e5e7eb] overflow-hidden">
      {(label || showCopy) && (
        <div className="flex items-center justify-between px-4 py-2 border-b border-[#222630] bg-[#181b23]">
          <span className="text-xs font-medium text-[#8b91a0] truncate">
            {label ?? languageId.toUpperCase()}
          </span>
          {showCopy && (
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#aeb4c2] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-[#4ade80]" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Skopiowano' : 'Kopiuj'}
            </button>
          )}
        </div>
      )}
      <pre className="p-4 text-sm sm:text-[15px] leading-relaxed overflow-x-auto font-mono">
        {lines.map((line, idx) => (
          <div key={idx} className="flex">
            {lines.length > 1 && (
              <span className="w-6 shrink-0 select-none text-right pr-3 text-[#4d5362]">
                {idx + 1}
              </span>
            )}
            <code className="whitespace-pre">{highlightLine(line, languageId)}</code>
          </div>
        ))}
      </pre>
    </div>
  );
}
