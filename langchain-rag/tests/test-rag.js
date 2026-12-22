
require("dotenv").config();

const { runRAG } = require("../services/ragPipeline");

async function testRAG() {
  try {
    const question = "What is the difference between Redis and MongoDB?";

    console.log("\nQuestion:", question);
    console.log("\nGenerating answer...\n");

    const result = await runRAG(question);

    console.log("Answer:\n", result.answer);

    console.log("\nSources:");

    result.sources.forEach((source, index) => {
      console.log(`\nSource ${index + 1}:`);
      console.log("File:", source.source);
      console.log("Content:", source.content);
    });
  } catch (error) {
    console.error("RAG pipeline failed:", error);
  }
}

testRAG();
