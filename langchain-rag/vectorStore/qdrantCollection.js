const qdrantClient = require("./qdrantClient");

const COLLECTION_NAME = "rag_document_chunks";

async function createCollection() {
  try {
    const collections = await qdrantClient.getCollections();

    const exists = collections.collections.some(
      (collection) => collection.name === COLLECTION_NAME
    );

    if (exists) {
      console.log("Collection already exists.");
      return;
    }

    await qdrantClient.createCollection(COLLECTION_NAME, {
      vectors: {
        size: 768,
        distance: "Cosine",
      },
    });

    console.log("Qdrant collection created successfully.");
  } catch (error) {
    console.error("Collection creation failed:", error.message);
    throw error;
  }
}

async function createDocumentIdIndex() {
  try {
    await qdrantClient.createPayloadIndex(COLLECTION_NAME, {
      field_name: "documentId",
      field_schema: "keyword",
      wait: true,
    });

    console.log("Document ID payload index created successfully.");
  } catch (error) {
    console.error("Payload index creation failed:", error.message);
    throw error;
  }
}

module.exports = {
  createCollection,
  createDocumentIdIndex,
  COLLECTION_NAME,
};
