const { retrieveDocuments } = require("./retrievalPipeline");
const { rerankDocuments } = require("./rerankingPipeline");
const { generateAnswer } = require("./generationPipeline");

async function runRAG(question, documentId = null) {
  // 1. Retrieve 10 candidate documents
  const candidates = await retrieveDocuments(question, 10, documentId);

  if (candidates.length === 0) {
    return {
      answer: "I don't have enough information to answer this question.",
      sources: [],
    };
  }

  // 2. Rerank candidates using Gemini
  const rankedResults = await rerankDocuments(question, candidates);

  // 3. Select the top 3 documents
  const topDocuments = rankedResults
    .slice(0, 3)
    .map((result) => result.document);

  // 4. Generate answer using reranked context
  const answer = await generateAnswer(question, topDocuments);

  // 5. Prepare source information
  const sources = rankedResults.slice(0, 3).map((result) => ({
    source: result.document.metadata.source,
    filename: result.document.metadata.filename,
    documentId: result.document.metadata.documentId || null,
    content: result.document.pageContent,
    similarityDistance: result.similarity_distance,
    rerankPosition: result.rerank_position,
  }));

  return {
    answer,
    sources,
  };
}

module.exports = { runRAG };
