require("dotenv").config({
  path: require("path").resolve(__dirname, "../../.env"),
});

const pool = require("../../config/db");

async function inspectCorpus() {
  try {
    const result = await pool.query(`
      SELECT
        id,
        content,
        metadata
      FROM langchain_document_chunks
      ORDER BY id
    `);

    console.log("\n========== DOCUMENT CORPUS ==========");
    console.log("Total chunks:", result.rows.length);

    result.rows.forEach((chunk, index) => {
      console.log(`\n========== CHUNK ${index + 1} ==========`);
      console.log("ID:", chunk.id);
      console.log("Source:", chunk.metadata?.source || "Unknown");
      console.log("Document ID:", chunk.metadata?.documentId || "N/A");
      console.log("Content:");
      console.log(chunk.content);
    });

    console.log("\n========== END OF CORPUS ==========\n");

  } catch (error) {
    console.error("Corpus inspection failed:", error.message);
  } finally {
    await pool.end();
  }
}

inspectCorpus();
