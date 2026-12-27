"use client";

import { useEffect, useRef, useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/Page/TextLayer.css";
import "react-pdf/dist/Page/AnnotationLayer.css";
import { buttonClass, inputClass } from "./styles";

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url,
).toString();

export default function PdfViewer({ file }: { file: File }) {
  const [pageNumber, setPageNumber] = useState(1);
  const [numPages, setNumPages] = useState(0);
  const [inputPageNumber, setInputPageNumber] = useState("");
  const targetPage = Number(inputPageNumber);
  const isValidPage =
    Number.isInteger(targetPage) && targetPage >= 1 && targetPage <= numPages;

  // Shrink the page to fit when the explanation panel takes up more room.
  const containerRef = useRef<HTMLDivElement>(null);
  const [availableWidth, setAvailableWidth] = useState(0);
  const [naturalWidth, setNaturalWidth] = useState(0);

  useEffect(() => {
    let timeout: number | undefined;
    const observer = new ResizeObserver(([entry]) => {
      // Wait for resizing to pause, so the page isn't redrawn on every pixel.
      window.clearTimeout(timeout);
      timeout = window.setTimeout(
        () => setAvailableWidth(Math.floor(entry.contentRect.width)),
        100,
      );
    });
    observer.observe(containerRef.current!);
    return () => {
      observer.disconnect();
      window.clearTimeout(timeout);
    };
  }, []);

  return (
    <div className="flex h-full min-w-0 flex-col bg-neutral-100 dark:bg-neutral-900">
      <div className="sticky top-0 z-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 border-b border-neutral-200 bg-white px-4 py-2 dark:border-neutral-800 dark:bg-neutral-950">
        <div className="flex items-center gap-2">
          <button
            type="button"
            className={buttonClass}
            disabled={pageNumber === 1}
            onClick={() => setPageNumber(pageNumber - 1)}
          >
            Previous
          </button>
          <p className="min-w-28 text-center text-sm tabular-nums">
            Page {pageNumber} of {numPages}
          </p>
          <button
            type="button"
            className={buttonClass}
            disabled={pageNumber >= numPages}
            onClick={() => setPageNumber(pageNumber + 1)}
          >
            Next
          </button>
        </div>

        <div className="flex items-center gap-2">
          <input
            onChange={(e) => {
              setInputPageNumber(e.target.value);
            }}
            placeholder="Jump to page"
            aria-label="Jump to page"
            className={inputClass}
            type="number"
            min={1}
            max={numPages || undefined}
          />
          <button
            type="button"
            className={buttonClass}
            disabled={!isValidPage}
            onClick={() => setPageNumber(targetPage)}
          >
            Search
          </button>
        </div>
      </div>

      <div ref={containerRef} className="flex flex-col items-center px-4 py-8">
        <Document
          onItemClick={({ pageNumber }) => {
            setPageNumber(pageNumber);
          }}
          onLoadSuccess={({ numPages }) => setNumPages(numPages)}
          file={file}
        >
          <Page
            pageNumber={pageNumber}
            className="shadow-lg"
            width={
              naturalWidth && availableWidth
                ? Math.min(naturalWidth, availableWidth)
                : undefined
            }
            onLoadSuccess={({ originalWidth }) => setNaturalWidth(originalWidth)}
          />
        </Document>
      </div>
    </div>
  );
}
