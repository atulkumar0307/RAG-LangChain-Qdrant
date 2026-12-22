require("dotenv").config();

const { runRAG } = require("../services/ragPipeline");

async function testRAG() {
  try {
    const question =
      "What is Redis caching, and how does it improve backend application performance?";

    // Use your existing uploaded document ID
    const documentId = "17f193c1-45bd-4dbe-b448-ae3a881d13fb";

    const result = await runRAG(question, documentId);

    console.log("\n========== FINAL ANSWER ==========\n");
    console.log(result.answer);

    console.log("\n========== SOURCES ==========\n");

    result.sources.forEach((source, index) => {
      console.log(`Source ${index + 1}`);
      console.log("Filename:", source.filename);
      console.log("Rerank position:", source.rerankPosition);
      console.log("Similarity distance:", source.similarityDistance);
      console.log("Content:", source.content);
      console.log("------------------------------");
    });
  } catch (error) {
    console.error("RAG pipeline test failed:", error);
  }
}

testRAG();
