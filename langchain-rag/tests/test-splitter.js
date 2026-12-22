const path = require("path");

const {
  loadUploadedDocument,
} = require("../loaders/uploadedDocumentLoader");

const {
  splitDocuments,
} = require("../splitters/textSplitter");

async function testSplitter() {
  const filePath = path.join(
    __dirname,
    "../uploads/1797659037406-15154806.txt"
  );

  const document = await loadUploadedDocument(filePath);

  const chunks = await splitDocuments([document]);

  console.log("Original documents:", 1);
  console.log("Total chunks:", chunks.length);

  chunks.forEach((chunk, index) => {
    console.log(`\n========== CHUNK ${index + 1} ==========`);
    console.log("Content:\n", chunk.pageContent);
    console.log("Metadata:", chunk.metadata);
    console.log("Length:", chunk.pageContent.length);
  });
}

testSplitter().catch(console.error);
