"use client";

// Right-hand panel with a draggable left edge (WAI-ARIA "window splitter").
// Reads window and localStorage while rendering, so render it on the client only.

import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";

const MIN_WIDTH = 280;
const DEFAULT_WIDTH = 384;
const KEY_STEP = 16;
const STORAGE_KEY = "explanation-panel-width";

// The panel never takes more than 60% of the window, so the PDF stays readable.
const getMaxWidth = () =>
  Math.max(MIN_WIDTH, Math.round(window.innerWidth * 0.6));

function readStoredWidth() {
  try {
    return Number(localStorage.getItem(STORAGE_KEY)) || DEFAULT_WIDTH;
  } catch {
    return DEFAULT_WIDTH; // storage can be blocked
  }
}

export default function ResizablePanel({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  const panelId = useId();
  const [preferredWidth, setPreferredWidth] = useState(readStoredWidth);
  const [maxWidth, setMaxWidth] = useState(getMaxWidth);
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, width: 0 });

  const clamp = (value: number) =>
    Math.round(Math.min(Math.max(value, MIN_WIDTH), maxWidth));

  // Clamped on render, so a shrunken window doesn't overwrite the preference.
  const width = clamp(preferredWidth);

  useEffect(() => {
    const handleResize = () => setMaxWidth(getMaxWidth());
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    if (isDragging) return; // save once, when the drag ends
    try {
      localStorage.setItem(STORAGE_KEY, String(preferredWidth));
    } catch {
      // storage can be blocked
    }
  }, [preferredWidth, isDragging]);

  function handlePointerDown(e: PointerEvent<HTMLDivElement>) {
    if (e.button !== 0) return;
    e.preventDefault(); // don't start a text selection
    e.currentTarget.focus();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStart.current = { x: e.clientX, width };
    setIsDragging(true);
  }

  function handlePointerMove(e: PointerEvent<HTMLDivElement>) {
    if (!isDragging) return;
    // The panel is on the right, so moving left makes it wider.
    const { x, width: startWidth } = dragStart.current;
    setPreferredWidth(clamp(startWidth + x - e.clientX));
  }

  function handleKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const next = {
      ArrowLeft: width + KEY_STEP,
      ArrowRight: width - KEY_STEP,
      Home: MIN_WIDTH,
      End: maxWidth,
    }[e.key];

    if (next === undefined) return;
    e.preventDefault(); // don't scroll the page
    setPreferredWidth(clamp(next));
  }

  return (
    <div
      className="relative flex flex-col border-t border-neutral-200 lg:sticky lg:top-0 lg:h-screen lg:w-(--panel-width) lg:shrink-0 lg:self-start lg:border-t-0 lg:border-l dark:border-neutral-800"
      style={{ "--panel-width": `${width}px` } as CSSProperties}
    >
      <div
        role="separator"
        aria-orientation="vertical"
        aria-label={`Resize ${label}`}
        aria-controls={panelId}
        aria-valuenow={width}
        aria-valuemin={MIN_WIDTH}
        aria-valuemax={maxWidth}
        tabIndex={0}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onLostPointerCapture={() => setIsDragging(false)}
        onDoubleClick={() => setPreferredWidth(DEFAULT_WIDTH)}
        onKeyDown={handleKeyDown}
        className={`absolute inset-y-0 -left-1.5 z-10 hidden w-3 cursor-col-resize touch-none select-none outline-none after:absolute after:inset-y-0 after:left-1 after:w-1 hover:after:bg-blue-500/50 focus-visible:after:bg-blue-500 lg:block ${
          isDragging ? "after:bg-blue-500" : ""
        }`}
      />

      <aside
        id={panelId}
        aria-label={label}
        className="flex min-h-0 flex-col gap-4 overflow-y-auto p-4"
      >
        {children}
      </aside>
    </div>
  );
}
