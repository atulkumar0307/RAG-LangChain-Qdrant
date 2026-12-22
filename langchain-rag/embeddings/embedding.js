
const { GoogleGenerativeAIEmbeddings } = require("@langchain/google-genai");

const documentEmbeddings = new GoogleGenerativeAIEmbeddings({
  apiKey: process.env.GEMINI_API_KEY,
  model: "gemini-embedding-001",
  taskType: "RETRIEVAL_DOCUMENT",
  outputDimensionality: 768,
});

const queryEmbeddings = new GoogleGenerativeAIEmbeddings({
  apiKey: process.env.GEMINI_API_KEY,
  model: "gemini-embedding-001",
  taskType: "RETRIEVAL_QUERY",
  outputDimensionality: 768,
});

module.exports = {
  documentEmbeddings,
  queryEmbeddings,
};
