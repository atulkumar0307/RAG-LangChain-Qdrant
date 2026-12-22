const { v5: uuidv5 } = require("uuid");
const { loadUploadedDocument } = require("../loaders/uploadedDocumentLoader");
const { splitDocuments } = require("../splitters/textSplitter");
const { documentEmbeddings } = require("../embeddings/embedding");
const qdrantClient = require("../vectorStore/qdrantClient");
const { COLLECTION_NAME } = require("../vectorStore/qdrantCollection");
const pool = require("../../config/db");

const CHUNK_NAMESPACE = "6ba7b810-9dad-11d1-80b4-00c04fd430c8";

async function ingestDocumentToQdrant(documentId) {
  try {
    // 1. Get uploaded document information
    const result = await pool.query(
      `SELECT id, file_path, original_name
       FROM uploaded_documents
       WHERE id = $1`,
      [documentId]
    );

    if (result.rows.length === 0) {
      throw new Error("Uploaded document not found.");
    }

    const uploadedDocument = result.rows[0];

    // 2. Load document
    const document = await loadUploadedDocument(
      uploadedDocument.file_path
    );

    document.metadata.documentId = uploadedDocument.id;
    document.metadata.filename = uploadedDocument.original_name;

    // 3. Split document
    const chunks = await splitDocuments([document]);

    // 4. Generate embeddings
    const embeddings = await documentEmbeddings.embedDocuments(
      chunks.map((chunk) => chunk.pageContent)
    );

    // 5. Prepare Qdrant points
    const points = chunks.map((chunk, index) => {
      const identity = `${document.metadata.source}:${chunk.pageContent}`;

      return {
        id: uuidv5(identity, CHUNK_NAMESPACE),
        vector: embeddings[index],
        payload: {
          content: chunk.pageContent,
          metadata: chunk.metadata,
          documentId: uploadedDocument.id,
          filename: uploadedDocument.original_name,
          chunkIndex: index,
        },
      };
    });

    // 6. Store vectors in Qdrant
    await qdrantClient.upsert(COLLECTION_NAME, {
      wait: true,
      points,
    });

    return {
      success: true,
      documentId,
      filename: uploadedDocument.original_name,
      totalChunks: chunks.length,
      message: "Document ingested into Qdrant successfully.",
    };
  } catch (error) {
    console.error("Qdrant ingestion failed:", error.message);
    throw error;
  }
}

module.exports = { ingestDocumentToQdrant };
