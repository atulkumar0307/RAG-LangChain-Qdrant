require("dotenv").config();
const express = require("express");
const pool = require("./config/db");

const generateDocumentEmbeddings = require("./manual-rag/services/embeddingPipeline");
const { retrieveRelevantChunks } = require("./manual-rag/services/retrievalPipeline");
const { answerQuestion } = require("./manual-rag/services/ragPipeline");
const { searchByKeyword } = require("./manual-rag/services/keywordSearch");
const { hybridSearch } = require("./manual-rag/services/hybridSearch");
const { rerankChunks } = require("./manual-rag/services/reranking");

const { runRAG } = require("./langchain-rag/services/ragPipeline");
const upload = require("./langchain-rag/utils/uploadMiddleware");
const { ingestDocuments } = require("./langchain-rag/services/ingestionPipeline");
const { ingestUploadedDocument } = require("./langchain-rag/services/uploadIngestionPipeline");
const { getUploadedDocuments, deleteUploadedDocument } = require("./langchain-rag/services/documentManagementService");

const app = express();
app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    message: "RAG Document Assistant API is running",
  });
});

app.post("/api/ingest", async (req, res) => {
  try {
    const result = await generateDocumentEmbeddings();

    res.json({
      message: "Documents ingested successfully",
      savedChunks: result.saved,
    });
  } catch (error) {
    console.error("Ingestion failed:", error);

    res.status(500).json({
      message: "Document ingestion failed",
      error: error.message,
    });
  }
});

app.post("/api/retrieve", async (req, res) => {
  try {
    const { question } = req.body;

    if (!question || typeof question !== "string" || !question.trim()) {
      return res.status(400).json({
        message: "Please provide a valid question",
      });
    }

    const chunks = await retrieveRelevantChunks(question);

    res.json({
      question,
      totalResults: chunks.length,
      results: chunks,
    });
  } catch (error) {
    console.error("Retrieval failed:", error);

    res.status(500).json({
      message: "Document retrieval failed",
      error: error.message,
    });
  }
});

app.post("/api/ask", async (req, res) => {
  try {
    const { question } = req.body;

    if (!question || typeof question !== "string" || !question.trim()) {
      return res.status(400).json({
        message: "Please provide a valid question",
      });
    }

    const result = await answerQuestion(question.trim());

    res.json({
      question: question.trim(),
      answer: result.answer,
      sources: result.sources,
      retrievedChunks: result.retrievedChunks,
    });
  } catch (error) {
    console.error("RAG pipeline failed:", error);

    res.status(500).json({
      message: "Failed to generate answer",
      error: error.message,
    });
  }
});

app.post("/api/keyword-search", async (req, res) => {
  try {
    const { question } = req.body;

    if (!question || typeof question !== "string" || !question.trim()) {
      return res.status(400).json({
        message: "Please provide a valid question",
      });
    }

    const results = await searchByKeyword(question.trim());

    res.json({
      question: question.trim(),
      totalResults: results.length,
      results,
    });
  } catch (error) {
    console.error("Keyword search failed:", error);

    res.status(500).json({
      message: "Keyword search failed",
      error: error.message,
    });
  }
});

app.post("/api/hybrid-search", async (req, res) => {
  try {
    const { question } = req.body;

    if (!question || typeof question !== "string" || !question.trim()) {
      return res.status(400).json({
        message: "Please provide a valid question",
      });
    }

    const results = await hybridSearch(question.trim());

    res.json({
      question: question.trim(),
      totalResults: results.length,
      results,
    });
  } catch (error) {
    console.error("Hybrid search failed:", error);

    res.status(500).json({
      message: "Hybrid search failed",
      error: error.message,
    });
  }
});

app.post("/api/rerank", async (req, res) => {
  try {
    const { question } = req.body;

    if (!question || typeof question !== "string" || !question.trim()) {
      return res.status(400).json({
        message: "Please provide a valid question",
      });
    }

    // First retrieve candidates using hybrid search
    const chunks = await hybridSearch(question.trim());

    // Then rerank those candidates using Gemini
    const results = await rerankChunks(question.trim(), chunks);

    res.json({
      question: question.trim(),
      totalResults: results.length,
      results,
    });
  } catch (error) {
    console.error("Reranking failed:", error);

    res.status(500).json({
      message: "Reranking failed",
      error: error.message,
    });
  }
});

// --- RAG with LangChain ----


app.post("/api/langchain/ask", async (req, res) => {
  try {
    const { question, documentId } = req.body;

    if (!question || typeof question !== "string" || !question.trim()) {
      return res.status(400).json({
        message: "Please provide a valid question",
      });
    }

    if (
      documentId !== undefined &&
      (typeof documentId !== "string" ||
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(documentId))
    ) {
      return res.status(400).json({
        message: "Please provide a valid document ID",
      });
    }

    const result = await runRAG(question.trim(), documentId || null);

    res.json({
      question: question.trim(),
      documentId: documentId || null,
      answer: result.answer,
      sources: result.sources,
    });
  } catch (error) {
    console.error("LangChain RAG pipeline failed:", error);

    res.status(500).json({
      message: "Failed to generate answer using LangChain RAG",
      error: error.message,
    });
  }
});

app.post("/api/langchain/ingest", async (req, res) => {
  try {
    const result = await ingestDocuments();

    res.json({
      message: "LangChain document ingestion completed",
      ...result,
    });
  } catch (error) {
    console.error("LangChain ingestion failed:", error);

    res.status(500).json({
      message: "Failed to ingest documents using LangChain",
      error: error.message,
    });
  }
});

app.post("/api/langchain/upload",upload.single("document"), async (req, res) => {
    try {
      // Check whether a file was uploaded
      if (!req.file) {
        return res.status(400).json({
          message: "Please upload a document",
        });
      }

      // Ingest the uploaded document
      const result = await ingestUploadedDocument(req.file);

      res.status(200).json({
        message: "Document uploaded and ingested successfully",
        ...result,
      });
    } catch (error) {
      console.error("Document upload failed:", error);

      res.status(500).json({
        message: "Failed to upload and ingest document",
        error: error.message,
      });
    }
  }
);

app.get("/api/langchain/documents", async (req, res) => {
  try {
    const documents = await getUploadedDocuments();

    res.status(200).json({
      totalDocuments: documents.length,
      documents,
    });
  } catch (error) {
    console.error("Failed to fetch uploaded documents:", error);

    res.status(500).json({
      message: "Failed to retrieve uploaded documents",
      error: error.message,
    });
  }
});

app.delete("/api/langchain/documents/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const result = await deleteUploadedDocument(id);

    if (!result) {
      return res.status(404).json({
        message: "Document not found",
      });
    }

    res.status(200).json(result);
  } catch (error) {
    console.error("Failed to delete document:", error);

    res.status(500).json({
      message: "Failed to delete document",
      error: error.message,
    });
  }
});

pool.query("SELECT NOW()")
  .then((result) => {
    console.log("PostgreSQL connected successfully");
    console.log("Database time:", result.rows[0].now);
  })
  .catch((error) => {
    console.error("PostgreSQL connection failed:", error.message);
  });

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
