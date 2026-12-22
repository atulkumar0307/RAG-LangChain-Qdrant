require("dotenv").config();

const {
  retrieveDocuments,
} = require("../services/retrievalPipeline");

async function testRetrieval() {
  try {
    const documentId = "17f193c1-45bd-4dbe-b448-ae3a881d13fb";

    const results = await retrieveDocuments(
      "What is Redis caching, and how does it improve backend application performance?",
      3,
      documentId
    );

    console.log("\nRetrieved documents:", results.length);

    results.forEach((result, index) => {
      console.log(`\n========== RESULT ${index + 1} ==========`);

      console.log("Similarity distance:", result.similarity_distance);
      console.log("Content:", result.document.pageContent);
      console.log("Metadata:", result.document.metadata);
    });
  } catch (error) {
    console.error("Retrieval failed:", error);
  }
}

testRetrieval();
