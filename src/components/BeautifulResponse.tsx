import React from "react";

interface BeautifulResponseProps {
  text: string;
}

export function BeautifulResponse({ text }: BeautifulResponseProps) {
  if (!text) return null;

  const lines = text.split("\n");
  const processedBlocks: React.ReactNode[] = [];
  
  let currentTableRows: string[][] = [];
  let isInsideTable = false;
  
  let currentListItems: React.ReactNode[] = [];
  let listType: "bullet" | "number" | null = null;

  const flushTable = (index: number) => {
    if (currentTableRows.length > 0) {
      const headers = currentTableRows[0];
      // filter out alignment rows like |---|---|
      const rows = currentTableRows.slice(1).filter(row => {
        return !row.some(cell => cell.includes("---"));
      });

      processedBlocks.push(
        <div key={`table-${index}`} className="my-4 overflow-x-auto rounded-xl border border-slate-200/80 bg-white shadow-xs">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                {headers.map((h, i) => (
                  <th key={i} className="px-4 py-3 font-mono text-xs font-semibold uppercase tracking-wider text-slate-600">
                    {h.trim()}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((row, rIdx) => (
                <tr key={rIdx} className={rIdx % 2 === 0 ? "bg-white" : "bg-slate-50/30"}>
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} className="px-4 py-3.5 text-sm text-slate-600">
                      {parseInlineBold(cell.trim())}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      currentTableRows = [];
      isInsideTable = false;
    }
  };

  const flushList = (index: number) => {
    if (currentListItems.length > 0) {
      if (listType === "bullet") {
        processedBlocks.push(
          <ul key={`list-${index}`} className="my-4 space-y-2.5 list-none pl-1">
            {currentListItems}
          </ul>
        );
      } else {
        processedBlocks.push(
          <ol key={`list-${index}`} className="my-4 space-y-2.5 list-none pl-1">
            {currentListItems}
          </ol>
        );
      }
      currentListItems = [];
      listType = null;
    }
  };

  const parseInlineBold = (textStr: string) => {
    if (!textStr) return "";
    // Regex for bold text, like **name**
    const parts = textStr.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, index) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return (
          <strong key={index} className="font-semibold text-slate-900 bg-amber-50 px-1 py-0.5 rounded-sm">
            {part.slice(2, -2)}
          </strong>
        );
      }
      return part;
    });
  };

  for (let idx = 0; idx < lines.length; idx++) {
    const line = lines[idx];
    const trimmedLine = line.trim();

    // Handle tables
    if (trimmedLine.startsWith("|")) {
      flushList(idx);
      isInsideTable = true;
      const cells = trimmedLine
        .split("|")
        .map(c => c.trim())
        .filter((_, i, arr) => i > 0 && i < arr.length - 1);
      
      currentTableRows.push(cells);
      continue;
    } else if (isInsideTable) {
      flushTable(idx);
    }

    // Handle Horizontal Rules
    if (trimmedLine === "---" || trimmedLine === "***") {
      flushList(idx);
      processedBlocks.push(
        <hr key={`hr-${idx}`} className="my-6 border-t-2 border-dashed border-slate-200" />
      );
      continue;
    }

    // Handle Headers
    if (trimmedLine.startsWith("#")) {
      flushList(idx);
      const level = (trimmedLine.match(/^#+/)?.[0] || "").length;
      const headingText = trimmedLine.replace(/^#+\s*/, "");
      
      if (level === 1) {
        processedBlocks.push(
          <h1 key={`h-${idx}`} className="text-2xl font-serif italic font-semibold text-slate-900 tracking-tight mt-5 mb-3 pb-2 border-b border-slate-200">
            {headingText}
          </h1>
        );
      } else if (level === 2) {
        processedBlocks.push(
          <h2 key={`h-${idx}`} className="text-xl font-serif italic font-semibold text-slate-800 tracking-tight mt-6 mb-3">
            {headingText}
          </h2>
        );
      } else {
        processedBlocks.push(
          <h3 key={`h-${idx}`} className="text-sm font-bold uppercase tracking-wider text-slate-500 mt-5 mb-2 flex items-center gap-2">
            <span className="w-1 h-3.5 bg-primary-blue rounded-full"></span>
            {headingText}
          </h3>
        );
      }
      continue;
    }

    // Handle Lists
    const bulletMatch = trimmedLine.match(/^[-*+]\s+(.*)$/);
    const numMatch = trimmedLine.match(/^(\d+)\.\s+(.*)$/);

    if (bulletMatch) {
      if (listType !== "bullet") {
        flushList(idx);
        listType = "bullet";
      }
      currentListItems.push(
        <li key={`li-${idx}`} className="flex items-start gap-2.5 text-sm text-slate-600 leading-relaxed">
          <span className="text-secondary-blue text-xs mt-1.5 select-none">✦</span>
          <span>{parseInlineBold(bulletMatch[1])}</span>
        </li>
      );
      continue;
    } else if (numMatch) {
      if (listType !== "number") {
        flushList(idx);
        listType = "number";
      }
      currentListItems.push(
        <li key={`li-${idx}`} className="flex items-start gap-2.5 text-sm text-slate-600 leading-relaxed">
          <span className="flex items-center justify-center font-mono text-primary-blue font-bold text-xs bg-accent-bg w-5 h-5 rounded-full shrink-0 select-none">
            {numMatch[1]}
          </span>
          <span className="pt-0.5">{parseInlineBold(numMatch[2])}</span>
        </li>
      );
      continue;
    } else {
      flushList(idx);
    }

    // Normal paragraph (could be empty)
    if (trimmedLine) {
      // Check for highlight tags like [Highly Likely Covered] or [Case-by-Case] etc.
      if (trimmedLine.toLowerCase().includes("highly likely covered") || trimmedLine.toLowerCase().includes("[highly likely covered]")) {
        processedBlocks.push(
          <div key={`param-${idx}`} className="my-4 bg-emerald-50 border-l-4 border-emerald-500 p-4 rounded-r-lg">
            <h4 className="font-bold text-emerald-800 text-sm tracking-tight uppercase">Coverage Recommendation</h4>
            <p className="text-sm text-emerald-700 font-medium mt-1">{trimmedLine}</p>
          </div>
        );
      } else if (trimmedLine.toLowerCase().includes("case-by-case") || trimmedLine.toLowerCase().includes("[case-by-case]")) {
        processedBlocks.push(
          <div key={`param-${idx}`} className="my-4 bg-amber-50 border-l-4 border-amber-500 p-4 rounded-r-lg">
            <h4 className="font-bold text-amber-800 text-sm tracking-tight uppercase">Coverage Recommendation</h4>
            <p className="text-sm text-amber-700 font-medium mt-1">{trimmedLine}</p>
          </div>
        );
      } else if (trimmedLine.toLowerCase().includes("not covered") || trimmedLine.toLowerCase().includes("[not covered]")) {
        processedBlocks.push(
          <div key={`param-${idx}`} className="my-4 bg-rose-50 border-l-4 border-rose-500 p-4 rounded-r-lg">
            <h4 className="font-bold text-rose-800 text-sm tracking-tight uppercase">Coverage Recommendation</h4>
            <p className="text-sm text-rose-700 font-medium mt-1">{trimmedLine}</p>
          </div>
        );
      } else {
        processedBlocks.push(
          <p key={`param-${idx}`} className="text-sm text-slate-600 leading-relaxed my-3 font-medium">
            {parseInlineBold(line)}
          </p>
        );
      }
    }
  }

  // Flush any remaining tables or lists
  flushTable(lines.length);
  flushList(lines.length);

  return (
    <div className="space-y-1 font-sans">
      {processedBlocks}
    </div>
  );
}
