require("dotenv").config();

const { generateEmbedding } = require("../../manual-rag/services/embedding");
const { retrieveChunks } = require("../../manual-rag/services/retrieval");
const { retrieveDocuments } = require("../services/retrievalPipeline");

async function compareRetrieval() {
  const questions = [
    "What is Redis caching, and how does it improve backend application performance?",
    "What is the difference between Redis and MongoDB?",
    "How does Node.js handle concurrency and CPU-intensive tasks?",
  ];

  for (const question of questions) {
    console.log("\n========================================");
    console.log("QUESTION:", question);
    console.log("========================================");

    // Generate query embedding once
    const queryEmbedding = await generateEmbedding(
      question,
      "RETRIEVAL_QUERY"
    );

    // Manual RAG retrieval
    const manualResults = await retrieveChunks(queryEmbedding, 3);

    // LangChain retrieval
    const langchainResults = await retrieveDocuments(question, 3);

    console.log("\n--- MANUAL RAG ---");

    manualResults.forEach((result, index) => {
      console.log(`Rank: ${index + 1}`);
      console.log("Distance:", result.distance);
      console.log("Source:", result.source);
      console.log("Content:", result.content);
    });

    console.log("\n--- LANGCHAIN RAG ---");

    langchainResults.forEach((result, index) => {
      console.log(`Rank: ${index + 1}`);
      console.log("Distance:", result.similarity_distance);
      console.log("Source:", result.document.metadata.source);
      console.log("Content:", result.document.pageContent);
    });
  }
}

compareRetrieval().catch((error) => {
  console.error("Comparison failed:", error);
});
