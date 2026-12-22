require("dotenv").config();

const BASE_URL = process.env.TEST_BASE_URL || "http://localhost:5000";

const results = [];

function logResult(name, passed, details = "") {
  results.push({ name, passed });

  console.log(
    `${passed ? "PASS" : "FAIL"} | ${name}${details ? ` | ${details}` : ""}`
  );
}

async function request(method, endpoint, body) {
  const response = await fetch(`${BASE_URL}${endpoint}`, {
    method,
    headers: body ? { "Content-Type": "application/json" } : {},
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(120000),
  });

  const data = await response.json();

  return { response, data };
}

async function test(name, callback) {
  try {
    const details = await callback();
    logResult(name, true, details || "");
  } catch (error) {
    logResult(name, false, error.message);
  }
}

async function runTests() {
  console.log("\n======================================");
  console.log(" COMPLETE RAG PROJECT TEST SUITE");
  console.log("======================================");
  console.log("Server:", BASE_URL);
  console.log("--------------------------------------\n");

  const question = "What is Redis caching and how does it improve backend performance?";
  const irrelevantQuestion = "What is the capital of Mars?";

  // 1. Server health
  await test("Express server health", async () => {
    const { response, data } = await request("GET", "/");

    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    if (!data.message) throw new Error("Missing server message");

    return "Server is running";
  });

  // 2. Manual RAG retrieval
  await test("Manual RAG vector retrieval", async () => {
    const { response, data } = await request("POST", "/api/retrieve", {
      question,
    });

    if (!response.ok) throw new Error(data.error || `HTTP ${response.status}`);
    if (!Array.isArray(data.results)) throw new Error("Invalid results format");
    if (data.results.length === 0) throw new Error("No chunks retrieved");

    return `${data.results.length} chunks retrieved`;
  });

  // 3. Keyword search
  await test("PostgreSQL keyword search", async () => {
    const { response, data } = await request(
      "POST",
      "/api/keyword-search",
      { question }
    );

    if (!response.ok) throw new Error(data.error || `HTTP ${response.status}`);
    if (!Array.isArray(data.results)) throw new Error("Invalid results format");

    return `${data.results.length} results`;
  });

  // 4. Hybrid search
  await test("Hybrid search (vector + keyword)", async () => {
    const { response, data } = await request(
      "POST",
      "/api/hybrid-search",
      { question }
    );

    if (!response.ok) throw new Error(data.error || `HTTP ${response.status}`);
    if (!Array.isArray(data.results)) throw new Error("Invalid results format");
    if (data.results.length === 0) throw new Error("No results returned");

    return `${data.results.length} results`;
  });

  // 5. Reranking
  await test("Gemini reranking", async () => {
    const { response, data } = await request("POST", "/api/rerank", {
      question,
    });

    if (!response.ok) throw new Error(data.error || `HTTP ${response.status}`);
    if (!Array.isArray(data.results)) throw new Error("Invalid results format");

    return `${data.results.length} reranked results`;
  });

  // 6. Manual RAG answer generation
  await test("Manual RAG answer generation", async () => {
    const { response, data } = await request("POST", "/api/ask", {
      question,
    });

    if (!response.ok) throw new Error(data.error || `HTTP ${response.status}`);
    if (typeof data.answer !== "string" || !data.answer.trim()) {
      throw new Error("Answer is missing");
    }
    if (!Array.isArray(data.sources)) {
      throw new Error("Sources are missing or invalid");
    }

    return `Answer generated; ${data.sources.length} sources`;
  });

  // 7. LangChain RAG answer generation
  await test("LangChain RAG answer generation", async () => {
    const { response, data } = await request(
      "POST",
      "/api/langchain/ask",
      { question }
    );

    if (!response.ok) throw new Error(data.error || `HTTP ${response.status}`);
    if (typeof data.answer !== "string" || !data.answer.trim()) {
      throw new Error("Answer is missing");
    }
    if (!Array.isArray(data.sources)) {
      throw new Error("Sources are missing or invalid");
    }

    return `Answer generated; ${data.sources.length} sources`;
  });

  // 8. Uploaded document management
  await test("Uploaded document listing", async () => {
    const { response, data } = await request(
      "GET",
      "/api/langchain/documents"
    );

    if (!response.ok) throw new Error(data.error || `HTTP ${response.status}`);
    if (!Array.isArray(data.documents)) {
      throw new Error("Invalid documents format");
    }

    return `${data.totalDocuments} uploaded documents`;
  });

  // 9. Invalid question validation
  await test("Invalid question validation", async () => {
    const { response } = await request("POST", "/api/ask", {
      question: "",
    });

    if (response.status !== 400) {
      throw new Error(`Expected HTTP 400, received ${response.status}`);
    }

    return "Empty question correctly rejected";
  });

  // 10. Invalid LangChain document ID validation
  await test("Invalid document ID validation", async () => {
    const { response } = await request(
      "POST",
      "/api/langchain/ask",
      {
        question,
        documentId: "invalid-id",
      }
    );

    if (response.status !== 400) {
      throw new Error(`Expected HTTP 400, received ${response.status}`);
    }

    return "Invalid document ID correctly rejected";
  });

  // 11. Irrelevant question behaviour
  await test("Irrelevant question handling", async () => {
    const { response, data } = await request("POST", "/api/ask", {
      question: irrelevantQuestion,
    });

    if (!response.ok) throw new Error(data.error || `HTTP ${response.status}`);
    if (typeof data.answer !== "string" || !data.answer.trim()) {
      throw new Error("No answer or fallback response returned");
    }

    return "Pipeline returned a response; verify that it avoids unsupported claims";
  });

  // Final report
  const passed = results.filter((item) => item.passed).length;
  const failed = results.length - passed;

  console.log("\n======================================");
  console.log(" FINAL TEST REPORT");
  console.log("======================================");
  console.log(`Total tests : ${results.length}`);
  console.log(`Passed      : ${passed}`);
  console.log(`Failed      : ${failed}`);
  console.log("--------------------------------------");

  if (failed === 0) {
    console.log("API INTEGRATION TESTS PASSED");
  } else {
    console.log("SOME TESTS FAILED — REVIEW THE ERRORS ABOVE");
  }

  console.log("======================================\n");

  if (failed > 0) {
    process.exitCode = 1;
  }
}

runTests().catch((error) => {
  console.error("\nTest suite could not complete:", error.message);
  process.exitCode = 1;
});
