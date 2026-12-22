require("dotenv").config();

const { retrieveFromQdrant } = require("../services/qdrantRetrieval");

async function testQdrantRetrieval() {
  try {
    const question =
      "What is Redis caching, and how does it improve backend application performance?";

    const documentId = "17f193c1-45bd-4dbe-b448-ae3a881d13fb";

    const results = await retrieveFromQdrant(
      question,
      3,
      documentId
    );

    console.log("\n========== QDRANT RETRIEVAL RESULTS ==========\n");
    console.log("Question:", question);
    console.log("Retrieved chunks:", results.length);

    results.forEach((result) => {
      console.log(`\nRank ${result.rank}`);
      console.log("Similarity score:", result.score);
      console.log("Filename:", result.filename);
      console.log("Chunk index:", result.chunkIndex);
      console.log("Content:", result.content);
      console.log("---------------------------------------");
    });
  } catch (error) {
    console.error("Test failed:", error.message);
  }
}

testQdrantRetrieval();
