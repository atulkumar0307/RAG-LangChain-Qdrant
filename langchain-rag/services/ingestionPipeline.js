const { v5: uuidv5 } = require("uuid");

const pool = require("../../config/db");

const { loadDocuments } = require("../loaders/documentLoader");
const { splitDocuments } = require("../splitters/textSplitter");
const { getVectorStore } = require("../vectorStore/vectorStore");

// Namespace used to generate deterministic chunk IDs
const CHUNK_NAMESPACE = "6ba7b810-9dad-11d1-80b4-00c04fd430c8";

async function ingestDocuments() {
  let vectorStore;

  try {
    // 1. Load source documents
    const documents = await loadDocuments();

    // 2. Split documents into chunks
    const chunks = await splitDocuments(documents);

    // 3. Generate stable IDs for every chunk
    const ids = chunks.map((chunk) => {
      const identity = `${chunk.metadata.source}:${chunk.pageContent}`;
      return uuidv5(identity, CHUNK_NAMESPACE);
    });

    // 4. Check which chunks already exist
    const existingResult = await pool.query(
      `SELECT id FROM langchain_document_chunks WHERE id = ANY($1::uuid[])`,
      [ids]
    );

    const existingIds = new Set(
      existingResult.rows.map((row) => row.id)
    );

    // 5. Keep only new chunks
    const newChunks = [];
    const newIds = [];

    chunks.forEach((chunk, index) => {
      if (!existingIds.has(ids[index])) {
        newChunks.push(chunk);
        newIds.push(ids[index]);
      }
    });

    // 6. Insert only new chunks
    if (newChunks.length > 0) {
      vectorStore = await getVectorStore();
      await vectorStore.addDocuments(newChunks, { ids: newIds });
    }

    return {
      totalDocuments: documents.length,
      totalChunks: chunks.length,
      savedChunks: newChunks.length,
      skippedChunks: chunks.length - newChunks.length,
    };
  } finally {
    if (vectorStore) {
      await vectorStore.end();
    }
  }
}

module.exports = { ingestDocuments };
