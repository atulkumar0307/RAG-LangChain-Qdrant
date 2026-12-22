
const { loadDocuments } = require("../loaders/documentLoader");

async function testLoader() {
  const documents = await loadDocuments();

  console.log("Total documents:", documents.length);

  documents.forEach((doc, index) => {
    console.log(`\nDocument ${index + 1}`);
    console.log("Content:", doc.pageContent);
    console.log("Metadata:", doc.metadata);
  });
}

testLoader().catch(console.error);
