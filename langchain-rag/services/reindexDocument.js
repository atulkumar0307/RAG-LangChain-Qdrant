const { v5: uuidv5 } = require("uuid");

const pool = require("../../config/db");

const {
  loadUploadedDocument,
} = require("../loaders/uploadedDocumentLoader");

const { splitDocuments } = require("../splitters/textSplitter");

const {
  documentEmbeddings,
} = require("../embeddings/embedding");

const CHUNK_NAMESPACE = "6ba7b810-9dad-11d1-80b4-00c04fd430c8";

async function reindexDocument(documentId) {
  const client = await pool.connect();

  try {
    // 1. Find the existing uploaded document
    const result = await client.query(
      `SELECT id, file_path, original_name
       FROM uploaded_documents
       WHERE id = $1`,
      [documentId]
    );

    if (result.rows.length === 0) {
      throw new Error("Uploaded document not found.");
    }

    const uploadedDocument = result.rows[0];

    // 2. Load the original file
    const document = await loadUploadedDocument(
      uploadedDocument.file_path
    );

    document.metadata.documentId = uploadedDocument.id;

    // 3. Split document using the updated splitter
    const chunks = await splitDocuments([document]);

    // 4. Generate deterministic IDs
    const ids = chunks.map((chunk) => {
      const identity = `${document.metadata.source}:${chunk.pageContent}`;
      return uuidv5(identity, CHUNK_NAMESPACE);
    });

    // 5. Generate embeddings
    const texts = chunks.map((chunk) => chunk.pageContent);

    const embeddings = await documentEmbeddings.embedDocuments(texts);

    // 6. Begin transaction
    await client.query("BEGIN");

    // 7. Delete old chunks belonging to this document
    await client.query(
      `DELETE FROM langchain_document_chunks
       WHERE document_id = $1`,
      [documentId]
    );

    // 8. Insert newly generated chunks and embeddings
    for (let i = 0; i < chunks.length; i++) {
      await client.query(
        `INSERT INTO langchain_document_chunks
         (id, content, metadata, embedding, document_id)
         VALUES ($1, $2, $3::jsonb, $4::vector, $5)`,
        [
          ids[i],
          chunks[i].pageContent,
          JSON.stringify(chunks[i].metadata),
          `[${embeddings[i].join(",")}]`,
          documentId,
        ]
      );
    }

    // 9. Commit transaction
    await client.query("COMMIT");

    return {
      success: true,
      documentId,
      filename: uploadedDocument.original_name,
      totalChunks: chunks.length,
      message: "Document re-indexed successfully.",
    };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

module.exports = { reindexDocument };
