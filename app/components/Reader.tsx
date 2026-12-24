"use client";

import { useState } from "react";
import dynamic from "next/dynamic";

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

    <div onMouseUp={handleMouseUp}>
      {pdfFile && <PdfViewer file={pdfFile} />}
    </div>

    {selectedText && (
      <div>
        <p>You Highlighted: {selectedText}</p>

        <button 
        className="mx-1 rounded-md border border-neutral-300 bg-white px-4 py-2 text-sm font-medium text-neutral-800 shadow-sm hover:bg-neutral-50"
        onClick={handleExplain}>Explain</button>

        {explanation && <p>{explanation}</p>}
      </div>
    )}
  </div>
);
}