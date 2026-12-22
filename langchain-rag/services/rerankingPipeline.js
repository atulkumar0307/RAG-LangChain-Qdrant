const { ChatGoogleGenerativeAI } = require("@langchain/google-genai");

const model = new ChatGoogleGenerativeAI({
  apiKey: process.env.GEMINI_API_KEY,
  model: process.env.GEMINI_MODEL,
  temperature: 0,
});

async function rerankDocuments(question, candidates) {
  if (!candidates.length) {
    return [];
  }

  const fallbackToOriginalOrder = (reason) => {
    console.warn(`Reranking fallback: ${reason}`);

    return candidates.map((candidate, index) => ({
      document: candidate.document,
      similarity_distance: candidate.similarity_distance,
      rerank_position: index + 1,
    }));
  };

  if (!process.env.GEMINI_API_KEY) {
    return fallbackToOriginalOrder("GEMINI_API_KEY is missing");
  }

  const rankingCandidates = candidates.map((candidate, index) => ({
    id: index,
    content: candidate.document.pageContent,
  }));

  const prompt = `
You are a document relevance ranking system.

Evaluate how relevant each document chunk is to the user's question.

Question:
${question}

Document chunks:
${JSON.stringify(rankingCandidates)}

Return only valid JSON:
{
  "ranked_ids": [2, 0, 1]
}

Rules:
- Order IDs from most relevant to least relevant.
- Include every provided ID exactly once.
- Do not invent IDs.
- Do not modify document content.
`;

  try {
    const response = await model.invoke(prompt);

      let output = typeof response.content === "string"
        ? response.content
        : response.content
        .filter((block) => block.type === "text")
        .map((block) => block.text)
        .join("");

    // Remove Markdown code fences from Gemini response
    output = output
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/, "")
      .trim();

    const parsed = JSON.parse(output);
    const rankedIds = parsed.ranked_ids;

    const validIds =
      Array.isArray(rankedIds) &&
      rankedIds.length === candidates.length &&
      new Set(rankedIds).size === candidates.length &&
      rankedIds.every(
        (id) =>
          Number.isInteger(id) &&
          id >= 0 &&
          id < candidates.length
      );

    if (!validIds) {
      return fallbackToOriginalOrder(
        "Gemini returned invalid ranking IDs"
      );
    }

    const rankedDocuments = rankedIds.map((id, index) => ({
      document: candidates[id].document,
      similarity_distance: candidates[id].similarity_distance,
      rerank_position: index + 1,
    }));

    console.log("\n--- LangChain Reranking Diagnostics ---");
    console.log("Original candidates:", candidates.length);
    console.log("Gemini ranking:", rankedIds);

    console.log("------------------------------\n");

    return rankedDocuments;
  } catch (error) {
    return fallbackToOriginalOrder(error.message);
  }
}

module.exports = { rerankDocuments };
