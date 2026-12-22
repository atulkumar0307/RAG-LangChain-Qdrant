const qdrantClient = require("../vectorStore/qdrantClient");
const { COLLECTION_NAME } = require("../vectorStore/qdrantCollection");
const { queryEmbeddings } = require("../embeddings/embedding");

async function retrieveFromQdrant(question, limit = 3, documentId = null) {
  try {
    // 1. Generate query embedding
    const queryVector = await queryEmbeddings.embedQuery(question);

    // 2. Build metadata filter
    const filter = documentId
      ? {
          must: [
            {
              key: "documentId",
              match: {
                value: documentId,
              },
            },
          ],
        }
      : undefined;

    // 3. Search Qdrant using the updated query API
    const response = await qdrantClient.query(COLLECTION_NAME, {
      query: queryVector,
      limit,
      filter,
      with_payload: true,
      with_vector: false,
    });

    // 4. Extract and format points
    return response.points.map((result, index) => ({
      rank: index + 1,
      score: result.score,
      content: result.payload.content,
      filename: result.payload.filename,
      documentId: result.payload.documentId,
      chunkIndex: result.payload.chunkIndex,
    }));
  
  } catch (error) {
    console.error("Qdrant retrieval failed:");
    console.error("Message:", error.message);
    console.error("Status:", error.status);
    console.error("Response:", error.response?.data);
    console.error("Full error:", error);
    throw error;
  }
}

module.exports = { retrieveFromQdrant };
