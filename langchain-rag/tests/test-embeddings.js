require("dotenv").config();

const { loadDocuments } = require("../loaders/documentLoader");
const { splitDocuments } = require("../splitters/textSplitter");
const { documentEmbeddings } = require("../embeddings/embedding");

async function testEmbeddings() {
  const documents = await loadDocuments();
  const chunks = await splitDocuments(documents);

  const texts = chunks.map((chunk) => chunk.pageContent);

  const vectors = await documentEmbeddings.embedDocuments(texts);

  console.log("Total chunks:", chunks.length);
  console.log("Total embeddings:", vectors.length);
  console.log("Embedding dimensions:", vectors[0].length);
  console.log("First 5 values:", vectors[0].slice(0, 5));
}

testEmbeddings().catch(console.error);
