const OFFLINE =
  "Can't connect to the server. Make sure the backend is running, then try again.";

// Gemini errors arrive as JSON inside the backend's "error" string.
function readableDetail(detail) {
  if (!detail) return "";
  try {
    return JSON.parse(detail).error?.message || detail;
  } catch {
    return detail;
  }
}

async function request(path, options) {
  let response;
  try {
    response = await fetch(path, options);
  } catch {
    throw new Error(OFFLINE);
  }

  const text = await response.text();
  let data = null;
  try {
    data = JSON.parse(text);
  } catch {
    // The proxy answers with a non-JSON 5xx when the backend is down.
    throw new Error(
      response.status >= 500 && !text.trim()
        ? OFFLINE
        : `The server sent an unexpected response (HTTP ${response.status}).`
    );
  }

  if (!response.ok) {
    const detail = readableDetail(data.error);
    if (/high demand|overloaded|UNAVAILABLE|\b503\b/i.test(detail)) {
      throw new Error("The AI service is busy right now. Wait a few seconds, then try again.");
    }
    throw new Error(
      [data.message, detail].filter(Boolean).join(": ") ||
        `Request failed (HTTP ${response.status}).`
    );
  }
  return data;
}

const post = (path, body) =>
  request(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body ?? {}),
  });

export const askLangChain = (question, documentId) =>
  post("/api/langchain/ask", documentId ? { question, documentId } : { question });

export const askManual = (question) => post("/api/ask", { question });

export const search = (method, question) => post(`/api/${method}`, { question });

export const listDocuments = () => request("/api/langchain/documents");

export const deleteDocument = (id) =>
  request(`/api/langchain/documents/${id}`, { method: "DELETE" });

export function uploadDocument(file) {
  const body = new FormData();
  body.append("document", file);
  return request("/api/langchain/upload", { method: "POST", body });
}

export const ingestLangChain = () => post("/api/langchain/ingest");
export const ingestManual = () => post("/api/ingest");
