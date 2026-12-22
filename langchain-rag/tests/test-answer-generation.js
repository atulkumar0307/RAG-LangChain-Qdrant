require("dotenv").config();

const {
  retrieveDocuments,
} = require("../services/retrievalPipeline");

const {
  generateAnswer,
} = require("../services/answerGeneration");

async function testAnswerGeneration() {
  try {
    const question =
      "What is Redis caching, and how does it improve backend application performance?";

    const documentId =
      "17f193c1-45bd-4dbe-b448-ae3a881d13fb";

    const retrievedDocuments = await retrieveDocuments(
      question,
      3,
      documentId
    );

    const result = await generateAnswer(
      question,
      retrievedDocuments
    );

    console.log("\n========== GENERATED ANSWER ==========\n");
    console.log(result.answer);

    console.log("\n========== SOURCE CITATIONS ==========\n");

    result.sources.forEach((source) => {
      console.log(`Source ${source.sourceId}`);
      console.log("Filename:", source.metadata.filename);
      console.log("Document ID:", source.metadata.documentId);
      console.log("Content:", source.content);
      console.log("Similarity distance:", source.similarity_distance);
      console.log("-----------------------------------");
    });

  } catch (error) {
    console.error("Answer generation failed:", error);
  }
}

testAnswerGeneration();
