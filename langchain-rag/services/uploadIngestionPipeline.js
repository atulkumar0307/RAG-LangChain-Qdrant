const { v4: uuidv4, v5: uuidv5 } = require("uuid");
const fs = require("fs/promises");
const crypto = require("crypto");
const path = require("path");

const pool = require("../../config/db");

const {
  loadUploadedDocument,
} = require("../loaders/uploadedDocumentLoader");

const { splitDocuments } = require("../splitters/textSplitter");
const { getVectorStore } = require("../vectorStore/vectorStore");

const CHUNK_NAMESPACE = "6ba7b810-9dad-11d1-80b4-00c04fd430c8";

async function ingestUploadedDocument(file) {
  let vectorStore;

  try {
    // 1. Generate SHA-256 hash of uploaded file
    const fileBuffer = await fs.readFile(file.path);

    const contentHash = crypto
      .createHash("sha256")
      .update(fileBuffer)
      .digest("hex");

    // 2. Check whether the document already exists
    const existingDocument = await pool.query(
      `SELECT id, original_name
       FROM uploaded_documents
       WHERE content_hash = $1`,
      [contentHash]
    );

    if (existingDocument.rows.length > 0) {
      await fs.unlink(file.path);

      return {
        duplicate: true,
        message: "This document has already been uploaded.",
        existingDocument: existingDocument.rows[0],
      };
    }

    // 3. Generate a unique document ID
    const documentId = uuidv4();

    // 4. Load uploaded document
    const document = await loadUploadedDocument(file.path);

    // 5. Save document information
    try {
      await pool.query(
        `INSERT INTO uploaded_documents
         (id, filename, original_name, file_path, file_type, file_size, content_hash)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [
          documentId,
          file.filename,
          file.originalname,
          file.path,
          path.extname(file.originalname).toLowerCase(),
          file.size,
          contentHash,
        ]
      );
    } catch (error) {
      if (error.code === "23505") {
        await fs.unlink(file.path);

        const duplicate = await pool.query(
          `SELECT id, original_name
           FROM uploaded_documents
           WHERE content_hash = $1`,
          [contentHash]
        );

        return {
          duplicate: true,
          message: "This document has already been uploaded.",
          existingDocument: duplicate.rows[0] || null,
        };
      }

      throw error;
    }

    // 6. Add document ID to metadata
    document.metadata.documentId = documentId;

    // 7. Split document into chunks
    const chunks = await splitDocuments([document]);

    // 8. Generate deterministic chunk IDs
    const ids = chunks.map((chunk) => {
      const identity = `${document.metadata.source}:${chunk.pageContent}`;
      return uuidv5(identity, CHUNK_NAMESPACE);
    });

    // 9. Check existing chunks
    const existingResult = await pool.query(
      `SELECT id
       FROM langchain_document_chunks
       WHERE id = ANY($1::uuid[])`,
      [ids]
    );

    const existingIds = new Set(
      existingResult.rows.map((row) => row.id)
    );

    const newChunks = [];
    const newIds = [];

    chunks.forEach((chunk, index) => {
      if (!existingIds.has(ids[index])) {
        newChunks.push(chunk);
        newIds.push(ids[index]);
      }
    });

    // 10. Insert new chunks into vector store
    if (newChunks.length > 0) {
      vectorStore = await getVectorStore();

      await vectorStore.addDocuments(newChunks, {
        ids: newIds,
      });

      // 11. Associate chunks with uploaded document
      await pool.query(
        `UPDATE langchain_document_chunks
         SET document_id = $1
         WHERE id = ANY($2::uuid[])`,
        [documentId, newIds]
      );
    }

    // 12. Return ingestion summary
    return {
      duplicate: false,
      documentId,
      filename: document.metadata.filename,
      totalChunks: chunks.length,
      savedChunks: newChunks.length,
      skippedChunks: chunks.length - newChunks.length,
    };
  } finally {
    // 13. Close vector store connection
    if (vectorStore) {
      await vectorStore.end();
    }
  }
}

module.exports = { ingestUploadedDocument };
