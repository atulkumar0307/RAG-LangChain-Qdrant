require("dotenv").config();

const { ingestDocumentToQdrant } = require("../services/qdrantIngestionPipeline");

async function testQdrantIngestion() {
  try {
    const documentId = "17f193c1-45bd-4dbe-b448-ae3a881d13fb";

    const result = await ingestDocumentToQdrant(documentId);

    console.log("\n========== QDRANT INGESTION RESULT ==========\n");
    console.log(result);
  } catch (error) {
    console.error("Test failed:", error.message);
  } finally {
    process.exit();
  }
}

testQdrantIngestion();
