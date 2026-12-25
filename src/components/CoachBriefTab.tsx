import React, { useMemo, useState } from "react";
import { Check, Copy, Download, FileText, Printer } from "lucide-react";
import type { TeamDossier } from "../types";
import { generateCoachBriefMarkdown } from "../lib/reportGenerator";

interface CoachBriefTabProps {
  c9: TeamDossier;
  opponent: TeamDossier;
}

export const CoachBriefTab: React.FC<CoachBriefTabProps> = ({ c9, opponent }) => {
  const [copied, setCopied] = useState(false);
  const markdown = useMemo(() => generateCoachBriefMarkdown(c9, opponent), [c9, opponent]);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(markdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `cloud9-scouting-brief-vs-${opponent.name.toLowerCase().replace(/\s+/g, "-")}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="no-print rounded-xl bg-[#0B1222] border border-slate-800/90 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-[#00AEEF]/15 border border-[#00AEEF]/30">
            <FileText className="w-5 h-5 text-[#00AEEF]" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white">
              Auto-Generated Cloud9 Pre-Match Coach Brief — vs {opponent.name}
            </h2>
            <p className="text-xs text-slate-400">
              Ready for Discord, Notion, or print-to-PDF before stage walkout
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-semibold cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? "Copied!" : "Copy Markdown"}
          </button>
          <button
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#00AEEF] hover:bg-[#0099d4] text-slate-950 text-xs font-semibold cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> Download .md
          </button>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 hover:border-slate-500 text-slate-200 text-xs font-semibold cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" /> Print / PDF
          </button>
        </div>
      </div>

      <div className="rounded-xl bg-[#0B1222] border border-slate-800/90 p-6">
        <pre className="whitespace-pre-wrap font-mono text-xs text-slate-200 leading-relaxed">
          {markdown}
        </pre>
      </div>
    </div>
  );
};
