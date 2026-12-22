const { getVectorStore } = require("../vectorStore/vectorStore");

async function retrieveDocuments(question, k = 10, documentId = null) {
  let vectorStore;

  try {
    vectorStore = await getVectorStore();

    const results = await vectorStore.similaritySearchWithScore(
      question,
      k,
      documentId ? { documentId } : undefined
    );

    console.log("\n--- Retrieval Diagnostics ---");
    console.log("Question:", question);
    console.log("Document ID:", documentId);
    console.log("Requested candidates:", k);
    console.log("Retrieved candidates:", results.length);

    const candidates = results.map(([document, distance], index) => {
      console.log(`Candidate ${index + 1}:`);
      console.log("Cosine distance:", distance);
      console.log("Document ID:", document.metadata.documentId);
      console.log("Content:", document.pageContent);

      return {
        document,
        similarity_distance: distance,
      };
    });

    console.log("------------------------------\n");

    return candidates;
  } finally {
    if (vectorStore) {
      await vectorStore.end();
    }
  }
}

module.exports = { retrieveDocuments };
