
require("dotenv").config();

const { getVectorStore } = require("../vectorStore/vectorStore");

async function testVectorStore() {
  let vectorStore;

  try {
    vectorStore = await getVectorStore();

    console.log("LangChain vector store initialized successfully");
    console.log("Table: langchain_document_chunks");
  } catch (error) {
    console.error("Vector store initialization failed:", error);
  } finally {
    if (vectorStore) {
      await vectorStore.end();
      console.log("Database connection closed");
    }
  }
}

testVectorStore();
