
const path = require("path");
const { loadUploadedDocument } = require("../loaders/uploadedDocumentLoader");

async function testUploadedLoader() {
  try {
    const filePath = path.join(
      __dirname,
      "../uploads/test-document.txt"
    );

    const document = await loadUploadedDocument(filePath);

    console.log("Document loaded successfully!");
    console.log("\nPage Content:");
    console.log(document.pageContent);

    console.log("\nMetadata:");
    console.log(document.metadata);
  } catch (error) {
    console.error("Loader failed:", error);
  }
}

testUploadedLoader();
