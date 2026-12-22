require("dotenv").config();

const {
  loadUploadedDocument,
} = require("../loaders/uploadedDocumentLoader");

const { splitDocuments } = require("../splitters/textSplitter");

const path = require("path");

async function testChunkSizes() {
  try {
    const filePath = path.join(
      __dirname,
      "../uploads/1797659037406-15154806.txt"
    );

    const document = await loadUploadedDocument(filePath);

    const configurations = [
      { size: 300, overlap: 30 },
      { size: 500, overlap: 50 },
      { size: 800, overlap: 80 },
    ];

    console.log("\n========== CHUNK SIZE COMPARISON ==========\n");

    for (const config of configurations) {
      const chunks = await splitDocuments(
        [document],
        config.size,
        config.overlap
      );

      const averageLength =
        chunks.reduce(
          (total, chunk) => total + chunk.pageContent.length,
          0
        ) / chunks.length;

      console.log(`Chunk size: ${config.size}`);
      console.log(`Overlap: ${config.overlap}`);
      console.log(`Total chunks: ${chunks.length}`);
      console.log(`Average actual length: ${averageLength.toFixed(2)}`);

      console.log("\n---------------------------------------\n");
    }
  } catch (error) {
    console.error("Chunk-size experiment failed:", error);
  }
}

testChunkSizes();
