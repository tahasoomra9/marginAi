"use client";

import { useState } from "react";

export default function Reader() {
  const [selectedText, setSelectedText] = useState("");
  const [explanation, setExplanation] = useState("");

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
      <p onMouseUp={handleMouseUp}>Did Sherlock Holmes kill Professor Moriarty</p>

      {selectedText && (
        <div>
          <p>You Highlighted: {selectedText}</p>
          <button onClick={handleExplain}>Explain</button>
          {explanation && <p>{explanation}</p>}
        </div>
      )}
    </div>
  );
}