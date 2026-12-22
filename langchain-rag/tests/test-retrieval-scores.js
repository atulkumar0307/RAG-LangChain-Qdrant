
require("dotenv").config();

const { getVectorStore } = require("../vectorStore/vectorStore");

async function testRetrievalScores() {
  let vectorStore;

  try {
    vectorStore = await getVectorStore();

    const question = "What is the difference between Redis and MongoDB?";

    const results = await vectorStore.similaritySearchWithScore(
      question,
      3
    );

    console.log("\nQuestion:", question);
    console.log("\nRetrieved documents with scores:");

    results.forEach(([doc, score], index) => {
      console.log(`\nResult ${index + 1}`);
      console.log("Distance:", score);
      console.log("Content:", doc.pageContent);
      console.log("Source:", doc.metadata.source);
    });
  } catch (error) {
    console.error("Retrieval score test failed:", error);
  } finally {
    if (vectorStore) {
      await vectorStore.end();
    }
  }
}

testRetrievalScores();
