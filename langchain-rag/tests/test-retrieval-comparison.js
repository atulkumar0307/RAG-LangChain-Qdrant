require("dotenv").config();

const {
  loadUploadedDocument,
} = require("../loaders/uploadedDocumentLoader");

const { splitDocuments } = require("../splitters/textSplitter");

const {
  documentEmbeddings,
  queryEmbeddings,
} = require("../embeddings/embedding");

const path = require("path");

const configurations = [
  { size: 300, overlap: 30 },
  { size: 500, overlap: 50 },
  { size: 800, overlap: 80 },
];

// Use identical questions for every configuration.
const questions = [
  "What is Redis caching, and how does it improve backend application performance?",
  "What is Node.js and how does its event-driven architecture work?",
];

function cosineSimilarity(a, b) {
  const dotProduct = a.reduce(
    (sum, value, index) => sum + value * b[index],
    0
  );

  const magnitudeA = Math.sqrt(
    a.reduce((sum, value) => sum + value * value, 0)
  );

  const magnitudeB = Math.sqrt(
    b.reduce((sum, value) => sum + value * value, 0)
  );

  return dotProduct / (magnitudeA * magnitudeB);
}

async function testRetrievalComparison() {
  try {
    const filePath = path.join(
      __dirname,
      "../uploads/1797659037406-15154806.txt"
    );

    const document = await loadUploadedDocument(filePath);

    // Generate query embeddings once and reuse them.
    const questionVectors = await queryEmbeddings.embedDocuments(
      questions
    );

    console.log("\n========== RETRIEVAL QUALITY COMPARISON ==========\n");

    for (const config of configurations) {
      console.log(`\n========== ${config.size} / ${config.overlap} ==========\n`);

      const chunks = await splitDocuments(
        [document],
        config.size,
        config.overlap
      );

      const chunkVectors = await documentEmbeddings.embedDocuments(
        chunks.map((chunk) => chunk.pageContent)
      );

      for (let q = 0; q < questions.length; q++) {
        const question = questions[q];
        const questionVector = questionVectors[q];

        const rankedChunks = chunks.map((chunk, index) => ({
          content: chunk.pageContent,
          similarity: cosineSimilarity(
            questionVector,
            chunkVectors[index]
          ),
        }));

        rankedChunks.sort(
          (a, b) => b.similarity - a.similarity
        );

        console.log("\nQuestion:", question);

        rankedChunks.slice(0, 3).forEach((result, index) => {
          console.log(`\nRank ${index + 1}`);
          console.log(
            "Similarity:",
            result.similarity.toFixed(4)
          );
          console.log("Content:", result.content);
        });

        console.log("\n---------------------------------------");
      }
    }
  } catch (error) {
    console.error("Retrieval comparison failed:", error);
  }
}

testRetrievalComparison();
