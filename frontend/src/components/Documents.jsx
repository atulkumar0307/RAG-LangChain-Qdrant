import { useState } from "react";
import { deleteDocument, ingestLangChain, ingestManual } from "../api.js";

export function formatSize(bytes) {
  const n = Number(bytes);
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${Math.round(n / 1024)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}

const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;

export function fileKind(name = "") {
  const ext = name.split(".").pop().toLowerCase();
  if (ext === "pdf") return "pdf";
  if (ext === "docx") return "doc";
  return "txt";
}

export default function Documents({
  open, advanced, onAdvanced, onClose, documents, status, loadError, busy, run,
  scopeId, onScope, onRefresh, onPick, onDropFile,
}) {
  const [confirming, setConfirming] = useState(null);
  const [dragging, setDragging] = useState(false);

  function start(label, action) {
    setConfirming(null);
    run(label, action);
  }

  return (
    <aside
      id="documents"
      className={`documents${open ? " open" : ""}`}
      aria-label="My documents"
    >
      <div className="drawer-head">
        <strong>Documents</strong>
        <button className="icon-btn close" aria-label="Close" onClick={onClose}>✕</button>
      </div>
      <button
        className={`dropzone${dragging ? " dragging" : ""}`}
        disabled={!!busy}
        onClick={onPick}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          onDropFile(e.dataTransfer.files[0]);
        }}
      >
        <span className="dropzone-icon" aria-hidden="true">+</span>
        <strong>Upload a document</strong>
        <span>Click or drop a file here</span>
        <span className="hint">PDF, Word or TXT · max 10 MB</span>
      </button>

      <h2>Your documents</h2>

      {status === "loading" && <p className="muted pad">Loading…</p>}
      {status === "error" && (
        <div className="notice error">
          <p>{loadError}</p>
          <button onClick={onRefresh}>Try again</button>
        </div>
      )}

      <ul className="doc-list">
        <li className={scopeId ? undefined : "selected"}>
          <button className="doc" aria-pressed={!scopeId} onClick={() => onScope(null)}>
            <span className="file-icon all" aria-hidden="true">ALL</span>
            <span className="doc-text">
              <span className="doc-name">All documents</span>
              <span className="muted">Search everything</span>
            </span>
          </button>
        </li>
        {documents.map((doc) => {
          const selected = doc.id === scopeId;
          const kind = fileKind(doc.original_name);
          return (
            <li key={doc.id} className={selected ? "selected" : undefined}>
              {confirming === doc.id ? (
                <div className="confirm">
                  <span>Delete <strong>{doc.original_name}</strong>?</span>
                  <div>
                    <button
                      className="danger"
                      disabled={!!busy}
                      onClick={() => start(`Deleting ${doc.original_name}…`, async () => {
                        await deleteDocument(doc.id);
                        return `${doc.original_name} was deleted.`;
                      })}
                    >
                      Yes, delete
                    </button>
                    <button onClick={() => setConfirming(null)}>Cancel</button>
                  </div>
                </div>
              ) : (
                <>
                  <button className="doc" aria-pressed={selected} onClick={() => onScope(selected ? null : doc.id)}>
                    <span className={`file-icon ${kind}`} aria-hidden="true">{kind.toUpperCase()}</span>
                    <span className="doc-text">
                      <span className="doc-name" title={doc.original_name}>{doc.original_name}</span>
                      <span className="muted">
                        {formatSize(doc.file_size)}
                        {advanced && ` · ${plural(doc.total_chunks, "chunk")}`}
                      </span>
                    </span>
                  </button>
                  <button
                    className="icon-btn"
                    disabled={!!busy}
                    aria-label={`Delete ${doc.original_name}`}
                    title="Delete"
                    onClick={() => setConfirming(doc.id)}
                  >
                    ✕
                  </button>
                </>
              )}
            </li>
          );
        })}
      </ul>
      {status === "ready" && documents.length === 0 && (
        <p className="muted pad">No documents yet. Upload one to get started.</p>
      )}

      {advanced && (
        <section className="samples">
          <h2>Sample documents</h2>
          <p className="muted">
            Loads the text files in the backend's documents folder. Needed once per database.
          </p>
          <button
            disabled={!!busy}
            onClick={() => start("Loading samples for LangChain…", async () => {
              const r = await ingestLangChain();
              return `LangChain: ${plural(r.savedChunks, "chunk")} added, ${r.skippedChunks} already there.`;
            })}
          >
            Load for LangChain
          </button>
          {confirming === "manual" ? (
            <div className="notice">
              <p>Loading again adds a second copy of every chunk. Continue only if Manual has no data yet.</p>
              <button
                onClick={() => start("Loading samples for Manual…", async () => {
                  const r = await ingestManual();
                  return `Manual: ${plural(r.savedChunks, "chunk")} added.`;
                })}
              >
                Load anyway
              </button>{" "}
              <button onClick={() => setConfirming(null)}>Cancel</button>
            </div>
          ) : (
            <button disabled={!!busy} onClick={() => setConfirming("manual")}>Load for Manual</button>
          )}
        </section>
      )}

      <label className="advanced" title="Show technical options for testing the search system">
        <input type="checkbox" checked={advanced} onChange={(e) => onAdvanced(e.target.checked)} />
        Developer options
      </label>
    </aside>
  );
}
