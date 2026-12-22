require("dotenv").config();

const { retrieveDocuments } = require("../services/retrievalPipeline");
const { retrieveFromQdrant } = require("../services/qdrantRetrieval");

async function compareVectorDatabases() {
  try {
    const question =
      "What is Redis caching, and how does it improve backend application performance?";

    const documentId = "17f193c1-45bd-4dbe-b448-ae3a881d13fb";

    console.log("\n========== POSTGRESQL RESULTS ==========\n");

    const postgresResults = await retrieveDocuments(
      question,
      3,
      documentId
    );

    console.log("\n========== QDRANT RESULTS ==========\n");

    const qdrantResults = await retrieveFromQdrant(
      question,
      3,
      documentId
    );

    console.log("\n========== SIDE-BY-SIDE COMPARISON ==========\n");

    for (let i = 0; i < 3; i++) {
      const pg = postgresResults[i];
      const qdrant = qdrantResults[i];

      console.log(`\nRANK ${i + 1}`);

      console.log("\nPostgreSQL:");
      if (pg) {
        console.log("Chunk:", pg.document.metadata.chunkIndex);
        console.log("Cosine distance:", pg.similarity_distance);
        console.log("Content:", pg.document.pageContent);
      } else {
        console.log("No result");
      }

      console.log("\nQdrant:");
      if (qdrant) {
        console.log("Chunk:", qdrant.chunkIndex);
        console.log("Cosine similarity:", qdrant.score);
        console.log("Content:", qdrant.content);
      } else {
        console.log("No result");
      }

      console.log("\n----------------------------------------");
    }
  } catch (error) {
    console.error("Comparison failed:", error.message);
  }
}

compareVectorDatabases();
