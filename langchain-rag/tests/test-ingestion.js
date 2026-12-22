
require("dotenv").config();

const { ingestDocuments } = require("../services/ingestionPipeline");

async function testIngestion() {
  try {
    const result = await ingestDocuments();

    console.log("Ingestion completed successfully");
    console.log("Total documents:", result.totalDocuments);
    console.log("Total chunks:", result.totalChunks);
    console.log("Saved chunks:", result.savedChunks);
  } catch (error) {
    console.error("Ingestion failed:", error);
  }
}

testIngestion();
