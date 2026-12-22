const { ChatGoogleGenerativeAI } = require("@langchain/google-genai");

const model = new ChatGoogleGenerativeAI({
  apiKey: process.env.GEMINI_API_KEY,
  model: process.env.GEMINI_MODEL,
  temperature: 0,
});

async function generateAnswer(question, retrievedDocuments) {
  if (!retrievedDocuments || retrievedDocuments.length === 0) {
    return {
      answer: "I couldn't find relevant information in the provided documents.",
      sources: [],
    };
  }

  // Prepare context with numbered source references
  const context = retrievedDocuments
    .map((item, index) => {
      return `Source ${index + 1}:\n${item.document.pageContent}`;
    })
    .join("\n\n");

  const prompt = `
You are a document question-answering assistant.

Answer the question using only the provided context.

Instructions:
- Give a clear and accurate answer.
- Cite supporting information using [Source 1], [Source 2], etc.
- Only cite sources that support your answer.
- Do not invent information.
- If the context is insufficient, say so.
- Do not cite sources that are irrelevant.

Context:
${context}

Question:
${question}

Answer:
`;

  const response = await model.invoke(prompt);

  // Build source information from the actual retrieved documents
  const sources = retrievedDocuments.map((item, index) => ({
    sourceId: index + 1,
    content: item.document.pageContent,
    metadata: item.document.metadata,
    similarity_distance: item.similarity_distance,
  }));

  return {
    answer: response.content,
    sources,
  };
}

module.exports = { generateAnswer };
