import { useEffect, useRef, useState, useCallback } from "react";
import mermaid from "mermaid";

let renderCounter = 0;

function cleanupMermaidOrphans(id: string) {
  const orphan = document.getElementById("d" + id);
  orphan?.remove();
  const container = document.getElementById(id);
  container?.remove();
}

interface Props {
  code: string;
}

export default function MermaidPreview({ code }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);
  const currentIdRef = useRef<string | null>(null);

  const doRender = useCallback(async (source: string, signal: { cancelled: boolean }) => {
    if (!source.trim() || !containerRef.current) {
      if (containerRef.current) containerRef.current.innerHTML = "";
      setError(null);
      return;
    }

    if (currentIdRef.current) {
      cleanupMermaidOrphans(currentIdRef.current);
    }

    const id = `mmd-${++renderCounter}`;
    currentIdRef.current = id;

    try {
      mermaid.initialize({
        startOnLoad: false,
        theme: "default",
        securityLevel: "loose",
        flowchart: { useMaxWidth: true, htmlLabels: true },
      });

      await mermaid.parse(source);

      const { svg } = await mermaid.render(id, source);
      if (!signal.cancelled && containerRef.current) {
        containerRef.current.innerHTML = svg;
        setError(null);
      }
    } catch (e) {
      cleanupMermaidOrphans(id);
      if (!signal.cancelled) {
        const msg = e instanceof Error ? e.message : String(e);
        const cleaned = msg.replace(/Syntax error in text\s*mermaid version [\d.]+\s*/i, "").trim();
        setError(cleaned || "Invalid mermaid syntax — check your diagram code.");
        if (containerRef.current) containerRef.current.innerHTML = "";
      }
    }
  }, []);

  useEffect(() => {
    const signal = { cancelled: false };
    const timer = setTimeout(() => doRender(code, signal), 300);

    return () => {
      signal.cancelled = true;
      clearTimeout(timer);
      if (currentIdRef.current) {
        cleanupMermaidOrphans(currentIdRef.current);
      }
    };
  }, [code, doRender]);

  return (
    <div className="h-full flex flex-col">
      <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide px-4 py-2 border-b border-gray-200 bg-gray-50 shrink-0">
        Preview
      </h3>
      {error && (
        <div className="mx-4 mt-2 p-2 bg-red-50 border border-red-200 rounded text-red-700 text-sm">
          {error}
        </div>
      )}
      <div
        ref={containerRef}
        className="flex-1 overflow-auto p-4 flex items-start justify-center"
      />
    </div>
  );
}
