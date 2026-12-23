import { useCallback, useEffect, useRef, useState } from "react";
import { listDocuments, uploadDocument } from "./api.js";
import Documents from "./components/Documents.jsx";
import Ask from "./components/Ask.jsx";
import Search from "./components/Search.jsx";
import HowItWorks from "./components/HowItWorks.jsx";

const MAX_BYTES = 10 * 1024 * 1024;
const ALLOWED = /\.(pdf|txt|docx)$/i;

export default function App() {
  const [advanced, setAdvanced] = useState(false);
  const [view, setView] = useState("ask");
  const [pipeline, setPipeline] = useState("langchain");
  const [scopeId, setScopeId] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [status, setStatus] = useState("loading");
  const [loadError, setLoadError] = useState("");
  const [panelOpen, setPanelOpen] = useState(false);
  const [busy, setBusy] = useState("");
  const [notice, setNotice] = useState(null);
  const fileInput = useRef(null);

  const refresh = useCallback(async () => {
    try {
      const data = await listDocuments();
      setDocuments(data.documents);
      setStatus("ready");
      setLoadError("");
    } catch (error) {
      setStatus("error");
      setLoadError(error.message);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  // A deleted document can no longer be the one being asked about.
  const scope = documents.find((doc) => doc.id === scopeId) || null;

  function selectScope(id) {
    setScopeId(id);
    setPanelOpen(false);
    if (id) {
      setPipeline("langchain");
      setView("ask");
    }
  }

  function toggleAdvanced(on) {
    setAdvanced(on);
    if (!on) {
      setPipeline("langchain");
      setView("ask");
    }
  }

  // Runs one document task at a time and reports the outcome in the notice bar.
  async function run(label, action) {
    setBusy(label);
    setNotice(null);
    try {
      setNotice({ text: await action() });
    } catch (error) {
      setNotice({ text: error.message, error: true });
    } finally {
      await refresh();
      setBusy("");
    }
  }

  function upload(file) {
    if (!file || busy) return;
    if (!ALLOWED.test(file.name)) {
      setNotice({ text: "This file type won't work. Choose a PDF, Word (.docx) or text (.txt) file.", error: true });
      return;
    }
    if (file.size > MAX_BYTES) {
      setNotice({ text: "This file is too big. The limit is 10 MB.", error: true });
      return;
    }
    run(`Reading ${file.name}. This can take a minute…`, async () => {
      const result = await uploadDocument(file);
      const id = result.duplicate ? result.existingDocument?.id : result.documentId;
      if (id) selectScope(id);
      return result.duplicate
        ? "You already added this document. It is selected, so you can ask about it now."
        : `${file.name} is ready. Type your question below.`;
    });
  }

  const pickFile = () => fileInput.current.click();

  return (
    <div className="app">
      <header className="topbar">
        <button
          className="panel-toggle"
          aria-expanded={panelOpen}
          aria-controls="documents"
          aria-label={`Documents (${documents.length})`}
          onClick={() => setPanelOpen((open) => !open)}
        >
          <span aria-hidden="true">☰</span>
        </button>
        <h1>
          <span className="logo" aria-hidden="true">D</span>
          RAG Document Assistant
        </h1>
        {advanced && (
          <nav aria-label="Views">
            <button aria-current={view === "ask" ? "page" : undefined} onClick={() => setView("ask")}>
              Ask
            </button>
            <button aria-current={view === "search" ? "page" : undefined} onClick={() => setView("search")}>
              Search test
            </button>
          </nav>
        )}
        <div className="topbar-end">
          <HowItWorks />
        </div>
      </header>

      <input
        ref={fileInput}
        type="file"
        accept=".pdf,.txt,.docx"
        hidden
        onChange={(e) => { upload(e.target.files[0]); e.target.value = ""; }}
      />

      <Documents
        open={panelOpen}
        advanced={advanced}
        onAdvanced={toggleAdvanced}
        onClose={() => setPanelOpen(false)}
        documents={documents}
        status={status}
        loadError={loadError}
        busy={busy}
        run={run}
        scopeId={scope?.id ?? null}
        onScope={selectScope}
        onRefresh={refresh}
        onPick={pickFile}
        onDropFile={upload}
      />

      {panelOpen && <div className="backdrop" onClick={() => setPanelOpen(false)} />}

      <main>
        <div className="notice-bar" aria-live="polite">
          {busy && <p className="notice working">{busy}</p>}
          {!busy && notice && (
            <p className={notice.error ? "notice error" : "notice success"}>
              <span>{notice.text}</span>
              <button onClick={() => setNotice(null)}>Close</button>
            </p>
          )}
        </div>
        {/* Both stay mounted so switching views keeps answers and results. */}
        <div className="view" hidden={view !== "ask"}>
          <Ask
            advanced={advanced}
            pipeline={pipeline}
            onPipeline={setPipeline}
            documents={documents}
            scope={scope}
            onScope={selectScope}
            onPick={pickFile}
            uploading={!!busy}
          />
        </div>
        <div className="view" hidden={view !== "search"}>
          <Search />
        </div>
      </main>
    </div>
  );
}
