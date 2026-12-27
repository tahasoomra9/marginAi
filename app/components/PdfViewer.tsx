"use client";

import { useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/Page/TextLayer.css";
import "react-pdf/dist/Page/AnnotationLayer.css";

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

  return (
    <div className="flex flex-col items-center gap-4 bg-neutral-100 px-4 py-8 dark:bg-neutral-900">
      <Document
        onLoadSuccess={({ numPages }) => setNumPages(numPages)}
        file={file}
      >
        <Page pageNumber={pageNumber} className="shadow-lg" />
      </Document>

      <div>
        <button
          className="mx-1 rounded-md border border-neutral-300 bg-white px-4 py-2 text-sm font-medium text-neutral-800 shadow-sm hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-white"
          disabled = {pageNumber >= numPages}
          onClick={() => {
            setPageNumber(pageNumber + 1);
          }}
        >
          Next
        </button>
        <button
          className="mx-1 rounded-md border border-neutral-300 bg-white px-4 py-2 text-sm font-medium text-neutral-800 shadow-sm hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-white"
          disabled={pageNumber === 1}
          onClick={() => setPageNumber(pageNumber - 1)}
        >
          Previous
        </button>

        <input
          onChange={(e) => {
            setInputPageNumber(e.target.value);
          }}
          placeholder="Jump to Page"
          className="border-2"
          type="number"
        />
        <button
          className="mx-1 rounded-md border border-neutral-300 bg-white px-4 py-2 text-sm font-medium text-neutral-800 shadow-sm hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-white"
          disabled={!isValidPage}
          onClick={() => setPageNumber(targetPage)}
        >
          Search
        </button>
        <p>Page no.{pageNumber}</p>
      </div>
    </div>
  );
}
