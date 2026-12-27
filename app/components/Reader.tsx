"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Markdown from "react-markdown"
import rehypeHighlight from "rehype-highlight";
import "highlight.js/styles/github-dark.css";
import ResizablePanel from "./ResizablePanel";
import { buttonClass } from "./styles";

const PdfViewer = dynamic(() => import("./PdfViewer"), { ssr: false });

export default function Reader() {
  const [selectedText, setSelectedText] = useState("");
  const [explanation, setExplanation] = useState("");
  const [pdfFile, setPdfFile] = useState<File| null>(null);
  const [isLoading, setIsLoading] = useState(false);


  const [floater, setFloater] = useState<{
    text: string;
    top: number;
    left: number;
  } | null>(null);
  const latestRequest = useRef(0);

  useEffect(() => {
    // Hide the button as soon as the selection is gone, wherever the click was.
    function handleSelectionChange() {
      if (!window.getSelection()?.toString().trim()) setFloater(null);
    }
    document.addEventListener("selectionchange", handleSelectionChange);
    return () =>
      document.removeEventListener("selectionchange", handleSelectionChange);
  }, []);

  function handleMouseUp() {
    setTimeout(() => {
      const selection = window.getSelection();
      const text = selection?.toString().trim();
      
      const inPdfText = selection?.anchorNode?.parentElement?.closest(
        ".react-pdf__Page__textContent",
      );

      if (!selection || !text || !inPdfText) {
        setFloater(null);
        return;
      }

      const rect = selection.getRangeAt(0).getBoundingClientRect();
      const center = rect.left + rect.width / 2;

      setFloater({
        text,
        // Leave room for browser selection popups (such as Opera's), which draw
        // over the page. Stay on screen for selections near the bottom.
        top:
          Math.min(rect.bottom + 56, window.innerHeight - 48) + window.scrollY,
        left:
          Math.min(Math.max(center, 60), window.innerWidth - 60) +
          window.scrollX,
      });
    }, 0);
  }

  async function handleExplain(text: string) {
    const request = ++latestRequest.current;
    setSelectedText(text);
    setFloater(null);
    setIsLoading(true);
    setExplanation("");

    try {
      const res = await fetch("/api/explain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });

      const data = await res.json();
      // Ignore answers to older requests, or ones the user has closed.
      if (request === latestRequest.current) setExplanation(data.explanation);
    } finally {
      if (request === latestRequest.current) setIsLoading(false);
    }
  }

  function handleClose() {
    latestRequest.current++;
    setSelectedText("");
    setExplanation("");
    setIsLoading(false);
  }

return (
  <div className="flex flex-1 flex-col">
    <header className="flex items-center gap-3 border-b border-neutral-200 px-4 py-3 dark:border-neutral-800">
      <label
        className={`${buttonClass} shrink-0 cursor-pointer has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-blue-600`}
      >
        {pdfFile ? "Change PDF" : "Open PDF"}
        <input
          type="file"
          accept=".pdf,application/pdf"
          className="sr-only"
          onChange={(e) => {
            const file = e.target.files?.[0];

            if (file) {
              setPdfFile(file);
            }
          }}
        />
      </label>

      {pdfFile && (
        <p className="min-w-0 truncate text-sm text-neutral-600 dark:text-neutral-400">
          {pdfFile.name}
        </p>
      )}
    </header>

    {!pdfFile && (
      <div className="flex flex-1 flex-col items-center justify-center gap-2 px-4 py-16 text-center">
        <h1 className="text-lg font-semibold">Open a PDF to start reading</h1>
        <p className="max-w-sm text-sm text-neutral-600 dark:text-neutral-400">
          Highlight any passage to get it explained.
        </p>
      </div>
    )}

    <div
      className={pdfFile ? "flex flex-1 flex-col lg:flex-row" : "hidden"}
    >
      <div className="min-w-0 flex-1" onMouseUp={handleMouseUp}>
        {pdfFile && <PdfViewer key = { `${pdfFile.name}-%{pdfFile.lastModified}` }
        file={pdfFile} />}
      </div>

      {selectedText && (
        <ResizablePanel label="Explanation panel">
          <div className="flex shrink-0 items-center justify-between">
            <h2 className="text-base font-semibold">Explanation</h2>
            <button
              type="button"
              className="-mr-1 rounded-md p-1.5 text-neutral-500 hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-blue-600 dark:text-neutral-400 dark:hover:bg-neutral-800"
              onClick={handleClose}
              aria-label="Close explanation"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                className="size-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              >
                <path d="M4 4l8 8M12 4l-8 8" />
              </svg>
            </button>
          </div>

          <div className="max-h-40 shrink-0 overflow-y-auto rounded-md bg-neutral-100 p-3 text-sm dark:bg-neutral-900">
            <p className="font-medium">You highlighted</p>
            <p className="mt-1 break-words text-neutral-600 dark:text-neutral-400">
              {selectedText}
            </p>
          </div>

          <button
            type="button"
            className={`${buttonClass} shrink-0 self-start`}
            onClick={() => handleExplain(selectedText)}
            disabled={isLoading}
          >
            {isLoading ? "Explaining..." : "Explain"}
          </button>

          {isLoading && (
            <div role="status" className="flex animate-pulse flex-col gap-2">
              <span className="sr-only">Loading explanation</span>
              <div className="h-3 w-full rounded bg-neutral-200 dark:bg-neutral-800" />
              <div className="h-3 w-11/12 rounded bg-neutral-200 dark:bg-neutral-800" />
              <div className="h-3 w-2/3 rounded bg-neutral-200 dark:bg-neutral-800" />
            </div>
          )}

          {explanation && (
            
            <div className="prose prose-sm dark:prose-invert prose-pre:p-0 prose-pre:bg-transparent prose-code:before:content-none prose-code:after:content-none min-w-0 max-w-none break-words">
            <Markdown rehypePlugins={[[rehypeHighlight, { detect: true } ]]}>
              {explanation}
            </Markdown>
            </div>
          )}
        </ResizablePanel>
      )}
    </div>

    {floater && (
      <button
        type="button"
        className="absolute z-20 -translate-x-1/2 rounded-full bg-neutral-900 px-4 py-2 text-sm font-medium text-white shadow-lg hover:bg-neutral-700 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200"
        style={{ top: floater.top, left: floater.left }}
        onMouseDown={(e) => e.preventDefault()} 
        onClick={() => handleExplain(floater.text)}
      >
        Explain This to Me
      </button>
    )}
  </div>
);
}