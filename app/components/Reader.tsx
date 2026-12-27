"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import Markdown from "react-markdown"

const PdfViewer = dynamic(() => import("./PdfViewer"), { ssr: false });

export default function Reader() {
  const [selectedText, setSelectedText] = useState("");
  const [explanation, setExplanation] = useState("");
  const [pdfFile, setPdfFile] = useState<File| null>(null);

  function handleMouseUp() {
    setTimeout(() => {
      const highlightedText = window.getSelection()?.toString().trim() ?? "";
      setSelectedText(highlightedText);
    }, 0);

  }

  async function handleExplain() {
    const res = await fetch("/api/explain", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: selectedText }),
    });

    const data = await res.json();
    setExplanation(data.explanation);
  }

return (
  <div>
    <input
      type="file"
      accept=".pdf,application/pdf"
      onChange={(e) => {
        const file = e.target.files?.[0];

        if (file) {
          setPdfFile(file);
        }
      }}
    />

    <div className="flex flex-col lg:flex-row lg:items-start">
      <div className="min-w-0 flex-1" onMouseUp={handleMouseUp}>
        {pdfFile && <PdfViewer file={pdfFile} />}
      </div>

      {selectedText && (
        <aside className="flex flex-col gap-4 border-t border-neutral-200 p-4 lg:sticky lg:top-0 lg:max-h-screen lg:w-80 lg:shrink-0 lg:overflow-y-auto lg:border-t-0 lg:border-l xl:w-96 dark:border-neutral-800">
          <p className="max-h-40 shrink-0 overflow-y-auto border-l-4 border-neutral-300 pl-3 text-sm text-neutral-500 dark:border-neutral-700">
            You Highlighted: {selectedText}
          </p>

          <button
            className="self-start rounded-md border border-neutral-300 bg-white px-4 py-2 text-sm font-medium text-neutral-800 shadow-sm hover:bg-neutral-50"
            onClick={handleExplain}
          >
            Explain
          </button>

          {explanation && (
            
            <Markdown>
              {explanation}
            </Markdown>
          )}
        </aside>
      )}
    </div>
  </div>
);
}