
const fs = require("fs/promises");
const pool = require("../../config/db");

// Get all uploaded documents
async function getUploadedDocuments() {
  const result = await pool.query(`
    SELECT
      d.id,
      d.original_name,
      d.filename,
      d.file_type,
      d.file_size,
      d.created_at,
      COUNT(c.id)::INTEGER AS total_chunks
    FROM uploaded_documents d
    LEFT JOIN langchain_document_chunks c
      ON c.document_id = d.id
    GROUP BY d.id
    ORDER BY d.created_at DESC
  `);

  return result.rows;
}

// Delete an uploaded document
async function deleteUploadedDocument(documentId) {
  // 1. Find document
  const result = await pool.query(
    `SELECT id, file_path
     FROM uploaded_documents
     WHERE id = $1`,
    [documentId]
  );

  if (result.rows.length === 0) {
    return null;
  }

  const document = result.rows[0];

  // 2. Delete database record
  // Associated chunks are deleted through ON DELETE CASCADE
  await pool.query(
    `DELETE FROM uploaded_documents
     WHERE id = $1`,
    [documentId]
  );

  // 3. Delete physical file
  try {
    await fs.unlink(document.file_path);
  } catch (error) {
    if (error.code !== "ENOENT") {
      throw error;
    }
  }

  return {
    documentId: document.id,
    message: "Document deleted successfully",
  };
}

module.exports = {
  getUploadedDocuments,
  deleteUploadedDocument,
};
