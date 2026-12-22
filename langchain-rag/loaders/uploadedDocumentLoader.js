
const path = require("path");
const { Document } = require("@langchain/core/documents");
const { extractText } = require("../services/documentExtractor");

async function loadUploadedDocument(filePath) {
  const text = await extractText(filePath);

  const document = new Document({
    pageContent: text,
    metadata: {
      source: filePath,
      filename: path.basename(filePath),
    },
  });

  return document;
}

module.exports = { loadUploadedDocument };
