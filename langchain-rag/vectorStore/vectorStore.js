const { PGVectorStore } = require("@langchain/pgvector");

const {
  documentEmbeddings,
  queryEmbeddings,
} = require("../embeddings/embedding");

// Route document and query embedding operations separately.
const ragEmbeddings = {
  embedDocuments: (texts) => documentEmbeddings.embedDocuments(texts),
  embedQuery: (text) => queryEmbeddings.embedQuery(text),
};

const vectorStoreConfig = {
  postgresConnectionOptions: {
    type: "postgres",
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
  },
  tableName: "langchain_document_chunks",
  columns: {
    idColumnName: "id",
    vectorColumnName: "embedding",
    contentColumnName: "content",
    metadataColumnName: "metadata",
  },
  distanceStrategy: "cosine",
};

async function getVectorStore() {
  const vectorStore = await PGVectorStore.initialize(
    ragEmbeddings,
    vectorStoreConfig
  );

  return vectorStore;
}

module.exports = { getVectorStore };
