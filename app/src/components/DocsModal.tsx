import { useEffect, useState } from "react";
import { Check, Copy, Download, FileText, X } from "lucide-react";

export type DocId = "audio" | "sources" | "agents" | "readme";

const BASE = import.meta.env.BASE_URL;

const DOC_TABS: { id: DocId; label: string; file: string; downloadName: string }[] = [
  { id: "audio", label: "Custom Audio Spec", file: `${BASE}docs/AUDIO_DATABASE_SPEC.md`, downloadName: "KoineVox_AUDIO_DATABASE_SPEC.md" },
  { id: "sources", label: "Academic Sources", file: `${BASE}docs/SOURCES.md`, downloadName: "KoineVox_SOURCES.md" },
  { id: "agents", label: "AI & Dev Guide", file: `${BASE}docs/AGENTS.md`, downloadName: "KoineVox_AGENTS.md" },
  { id: "readme", label: "Overview", file: `${BASE}docs/README.md`, downloadName: "KoineVox_README.md" },
];

interface DocsModalProps {
  initialDoc: DocId;
  onClose: () => void;
}

export function DocsModal({ initialDoc, onClose }: DocsModalProps) {
  const [activeDoc, setActiveDoc] = useState<DocId>(initialDoc);
  const [content, setContent] = useState<string>("Loading…");
  const [copied, setCopied] = useState(false);

  const currentTab = DOC_TABS.find((t) => t.id === activeDoc) ?? DOC_TABS[0];

  useEffect(() => {
    let cancelled = false;
    setContent("Loading…");
    fetch(currentTab.file)
      .then((r) => (r.ok ? r.text() : Promise.reject(new Error("Not found"))))
      .then((txt) => {
        if (!cancelled) setContent(txt);
      })
      .catch(() => {
        if (!cancelled) setContent("Documentation file could not be loaded.");
      });
    return () => {
      cancelled = true;
    };
  }, [currentTab.file]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      /* ignore */
    }
  };

  const handleDownload = () => {
    const blob = new Blob([content], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = currentTab.downloadName;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-panel resources-panel"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Documentation and Custom Audio Guide"
      >
        <div className="modal-header">
          <div className="modal-title" style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <FileText size={20} color="var(--ochre)" />
            Documentation &amp; Custom Audio Guide
          </div>
          <button className="mini-icon-btn" onClick={onClose} aria-label="Close documentation">
            <X size={18} />
          </button>
        </div>

        <div className="resources-tabs" role="tablist">
          {DOC_TABS.map((t) => (
            <button
              key={t.id}
              role="tab"
              aria-selected={activeDoc === t.id}
              className={`resources-tab-btn ${activeDoc === t.id ? "active" : ""}`}
              onClick={() => setActiveDoc(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="resources-meta-row" style={{ marginBottom: 8 }}>
          <span>
            Bundled offline &amp; AI-discoverable at <code>/llms.txt</code> and <code>{currentTab.file}</code>
          </span>
          <div style={{ display: "flex", gap: 6 }}>
            <button className="welcome-resource-btn" style={{ padding: "5px 10px", fontSize: "0.78rem" }} onClick={handleCopy}>
              {copied ? <Check size={13} color="var(--ochre)" /> : <Copy size={13} />}
              {copied ? "Copied!" : "Copy Markdown"}
            </button>
            <button className="welcome-resource-btn" style={{ padding: "5px 10px", fontSize: "0.78rem" }} onClick={handleDownload}>
              <Download size={13} />
              Download .md
            </button>
          </div>
        </div>

        <pre className="docs-markdown-viewer">{content}</pre>
      </div>
    </div>
  );
}
