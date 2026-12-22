const { ChatGoogleGenerativeAI } = require("@langchain/google-genai");
const { ChatPromptTemplate } = require("@langchain/core/prompts");

const model = new ChatGoogleGenerativeAI({
  apiKey: process.env.GEMINI_API_KEY,
  model: process.env.GEMINI_MODEL,
  temperature: 0,
});

const promptTemplate = ChatPromptTemplate.fromMessages([
  [
    "system",
    `You are a document question-answering assistant.

Answer the user's question using only the provided context.

Instructions:
- Give a clear and accurate answer.
- Cite supporting information using [Source 1], [Source 2], etc.
- Only cite sources that support your answer.
- Do not invent facts.
- If the context does not contain enough information, say so.
- Do not cite irrelevant sources.

Context:
{context}`,
  ],
  ["human", "{question}"],
]);

async function generateAnswer(question, documents) {
  if (!documents || documents.length === 0) {
    return "I don't have enough information to answer this question.";
  }

  const context = documents
    .map((doc, index) => {
      return `Source ${index + 1}:
Filename: ${doc.metadata.filename || "Unknown"}
Content: ${doc.pageContent}`;
    })
    .join("\n\n");

  const prompt = await promptTemplate.invoke({
    context,
    question,
  });

  const response = await model.invoke(prompt);

  const answer = Array.isArray(response.content)
    ? response.content
        .filter((block) => block.type === "text")
        .map((block) => block.text)
        .join("")
    : response.content;

  return answer.trim();
}

module.exports = { generateAnswer };
