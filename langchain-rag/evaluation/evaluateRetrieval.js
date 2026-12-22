require("dotenv").config({
  path: require("path").resolve(__dirname, "../../.env"),
});

const { performance } = require("perf_hooks");

const { getVectorStore } = require("../vectorStore/vectorStore");
const { rerankDocuments } = require("../services/rerankingPipeline");
const { evaluationQuestions } = require("./questions");

// Calculate Precision@K.
function calculatePrecision(documents, relevantChunkIds, k) {
  const topDocuments = documents.slice(0, k);

  if (topDocuments.length === 0) return 0;

  const relevantCount = topDocuments.filter((doc) =>
    relevantChunkIds.includes(doc.id)
  ).length;

  return relevantCount / topDocuments.length;
}

// Calculate Recall@K.
function calculateRecall(documents, relevantChunkIds, k) {
  const topDocuments = documents.slice(0, k);

  if (relevantChunkIds.length === 0) return 0;

  const relevantCount = topDocuments.filter((doc) =>
    relevantChunkIds.includes(doc.id)
  ).length;

  return relevantCount / relevantChunkIds.length;
}

async function evaluateRetrieval() {
  const vectorStore = await getVectorStore();

  const totals = {
    precision3: 0,
    precision5: 0,
    precision10: 0,
    recall3: 0,
    recall5: 0,
    recall10: 0,
    rerankedPrecision3: 0,
    rerankedRecall3: 0,
    top3Latency: 0,
    top5Latency: 0,
    top10Latency: 0,
    rerankingLatency: 0,
  };

  let successfulRerankingCount = 0;

  const totalQuestions = evaluationQuestions.length;

  try {
    for (const item of evaluationQuestions) {
      console.log("\n==================================");
      console.log(`Question ${item.id}: ${item.question}`);
      console.log("==================================");

      // Strategy 1: Vector Top 3.
      const top3Start = performance.now();

      const top3Results =
        await vectorStore.similaritySearchWithScore(item.question, 3);

      const top3Latency = performance.now() - top3Start;

      // Strategy 2: Vector Top 5.
      const top5Start = performance.now();

      const top5Results =
        await vectorStore.similaritySearchWithScore(item.question, 5);

      const top5Latency = performance.now() - top5Start;

      // Strategy 3: Vector Top 10.
      const top10Start = performance.now();

      const top10Results =
        await vectorStore.similaritySearchWithScore(item.question, 10);

      const top10Latency = performance.now() - top10Start;

      const top3Documents = top3Results.map(([doc]) => doc);
      const top5Documents = top5Results.map(([doc]) => doc);
      const top10Documents = top10Results.map(([doc]) => doc);

      console.log("\n--- Top 10 Retrieval Diagnostics ---");

      top10Results.forEach(([doc, distance], index) => {
        console.log(`Rank ${index + 1}:`);
        console.log("Chunk ID:", doc.id);
        console.log("Cosine Distance:", distance);
        console.log(
          "Relevant:",
          item.relevantChunkIds.includes(doc.id)
        );
      });

      // Strategy 4: Vector Top 10 + Gemini Reranking.
      let rerankedPrecision3 = null;
      let rerankedRecall3 = null;
      let rerankingLatency = 0;

      try {
        const candidates = top10Results.map(([document, distance]) => ({
          document,
          similarity_distance: distance,
        }));

        const rerankingStart = performance.now();

        const rerankedResults = await rerankDocuments(
          item.question,
          candidates
        );

        rerankingLatency = performance.now() - rerankingStart;

        const rerankedTop3 = rerankedResults
          .slice(0, 3)
          .map((result) => result.document);

        rerankedPrecision3 = calculatePrecision(
          rerankedTop3,
          item.relevantChunkIds,
          3
        );

        rerankedRecall3 = calculateRecall(
          rerankedTop3,
          item.relevantChunkIds,
          3
        );

        successfulRerankingCount++;
      } catch (error) {
        console.error(
          `Reranking failed for Question ${item.id}:`,
          error.message
        );
      }

      // Calculate vector retrieval metrics.
      const precision3 = calculatePrecision(
        top3Documents,
        item.relevantChunkIds,
        3
      );

      const precision5 = calculatePrecision(
        top5Documents,
        item.relevantChunkIds,
        5
      );

      const precision10 = calculatePrecision(
        top10Documents,
        item.relevantChunkIds,
        10
      );

      const recall3 = calculateRecall(
        top3Documents,
        item.relevantChunkIds,
        3
      );

      const recall5 = calculateRecall(
        top5Documents,
        item.relevantChunkIds,
        5
      );

      const recall10 = calculateRecall(
        top10Documents,
        item.relevantChunkIds,
        10
      );

      totals.precision3 += precision3;
      totals.precision5 += precision5;
      totals.precision10 += precision10;

      totals.recall3 += recall3;
      totals.recall5 += recall5;
      totals.recall10 += recall10;

      totals.top3Latency += top3Latency;
      totals.top5Latency += top5Latency;
      totals.top10Latency += top10Latency;

      if (rerankedPrecision3 !== null) {
        totals.rerankedPrecision3 += rerankedPrecision3;
        totals.rerankedRecall3 += rerankedRecall3;
        totals.rerankingLatency += rerankingLatency;
      }

      // Display question-level results.
      console.log("\n--- Evaluation Results ---");

      console.log(
        `Vector Precision@3: ${(precision3 * 100).toFixed(2)}%`
      );

      console.log(
        `Vector Recall@3: ${(recall3 * 100).toFixed(2)}%`
      );

      console.log(
        `Vector Precision@5: ${(precision5 * 100).toFixed(2)}%`
      );

      console.log(
        `Vector Recall@5: ${(recall5 * 100).toFixed(2)}%`
      );

      console.log(
        `Vector Precision@10: ${(precision10 * 100).toFixed(2)}%`
      );

      console.log(
        `Vector Recall@10: ${(recall10 * 100).toFixed(2)}%`
      );

      if (rerankedPrecision3 !== null) {
        console.log(
          `Reranked Precision@3: ${(rerankedPrecision3 * 100).toFixed(2)}%`
        );

        console.log(
          `Reranked Recall@3: ${(rerankedRecall3 * 100).toFixed(2)}%`
        );
      } else {
        console.log("Reranked metrics: Skipped");
      }

      console.log(`Vector Top 3 Latency: ${top3Latency.toFixed(2)} ms`);
      console.log(`Vector Top 5 Latency: ${top5Latency.toFixed(2)} ms`);
      console.log(`Vector Top 10 Latency: ${top10Latency.toFixed(2)} ms`);

      if (rerankedPrecision3 !== null) {
        console.log(
          `Reranking Latency: ${rerankingLatency.toFixed(2)} ms`
        );
      }
    }

    // Final evaluation summary.
    console.log("\n==================================");
    console.log("FINAL EVALUATION SUMMARY");
    console.log("==================================");

    console.log(`Total Questions: ${totalQuestions}`);

    console.log("\n--- Vector Retrieval ---");

    console.log(
      `Precision@3: ${((totals.precision3 / totalQuestions) * 100).toFixed(2)}%`
    );

    console.log(
      `Recall@3: ${((totals.recall3 / totalQuestions) * 100).toFixed(2)}%`
    );

    console.log(
      `Precision@5: ${((totals.precision5 / totalQuestions) * 100).toFixed(2)}%`
    );

    console.log(
      `Recall@5: ${((totals.recall5 / totalQuestions) * 100).toFixed(2)}%`
    );

    console.log(
      `Precision@10: ${((totals.precision10 / totalQuestions) * 100).toFixed(2)}%`
    );

    console.log(
      `Recall@10: ${((totals.recall10 / totalQuestions) * 100).toFixed(2)}%`
    );

    console.log("\n--- Average Retrieval Latency ---");

    console.log(
      `Top 3: ${(totals.top3Latency / totalQuestions).toFixed(2)} ms`
    );

    console.log(
      `Top 5: ${(totals.top5Latency / totalQuestions).toFixed(2)} ms`
    );

    console.log(
      `Top 10: ${(totals.top10Latency / totalQuestions).toFixed(2)} ms`
    );

    console.log("\n--- Gemini Reranking ---");

    if (successfulRerankingCount > 0) {
      console.log(
        `Reranked Precision@3: ${(
          (totals.rerankedPrecision3 / successfulRerankingCount) * 100
        ).toFixed(2)}%`
      );

      console.log(
        `Reranked Recall@3: ${(
          (totals.rerankedRecall3 / successfulRerankingCount) * 100
        ).toFixed(2)}%`
      );

      console.log(
        `Average Reranking Latency: ${(
          totals.rerankingLatency / successfulRerankingCount
        ).toFixed(2)} ms`
      );
    } else {
      console.log("No successful reranking runs.");
    }

    console.log(
      `Successful Reranking Runs: ${successfulRerankingCount}/${totalQuestions}`
    );

    console.log("==================================\n");
  } finally {
    await vectorStore.end();
  }
}

evaluateRetrieval().catch((error) => {
  console.error("Evaluation failed:", error);
});
