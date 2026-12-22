
const { TextLoader } = require("@langchain/classic/document_loaders/fs/text");
const path = require("path");

async function loadDocuments() {
  const documentsPath = path.join(__dirname, "../../documents");

  const files = ["nodejs.txt", "mongodb.txt", "redis.txt"];

  const allDocuments = [];

  for (const file of files) {
    const filePath = path.join(documentsPath, file);

    const loader = new TextLoader(filePath);

    const documents = await loader.load();

    allDocuments.push(...documents);
  }

  return allDocuments;
}

module.exports = { loadDocuments };
