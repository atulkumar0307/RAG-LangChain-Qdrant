# Manual RAG Implementation

A hands-on implementation of a Retrieval-Augmented Generation (RAG) system using raw APIs and Node.js, without relying on frameworks such as LangChain or LlamaIndex.

The purpose of this implementation is to understand how individual RAG components work internally, how they communicate, and how they combine to produce context-aware answers from custom documents.

---

## 1. Project Overview

Retrieval-Augmented Generation (RAG) is an architecture that enhances Large Language Model (LLM) responses by retrieving relevant information from an external knowledge source before generating an answer.

Instead of relying entirely on the LLM's pre-trained knowledge, RAG provides relevant context retrieved from a document collection.

### Objectives

- Understand the complete RAG architecture.
- Implement document ingestion and preprocessing manually.
- Understand text chunking and overlapping.
- Generate embeddings using the Gemini API.
- Store and retrieve vector embeddings using PostgreSQL and pgvector.
- Implement semantic and keyword-based retrieval.
- Combine multiple retrieval strategies using hybrid search.
- Implement Reciprocal Rank Fusion (RRF).
- Understand and implement reranking.
- Generate context-aware answers using an LLM.
- Implement source attribution and citation mapping.
- Understand common RAG failure modes and evaluation techniques.
- Build a foundation for comparing manual RAG with framework-based RAG.

---

## 2. Technology Stack

| Technology | Purpose |
|---|---|
| Node.js | Backend runtime |
| Express.js | REST API development |
| JavaScript (CommonJS) | Application implementation |
| Google Gemini API | Embedding generation, reranking and answer generation |
| PostgreSQL 17 | Relational database |
| pgvector | Vector storage and similarity search |
| Docker | Running PostgreSQL with pgvector |
| Postman | API testing |

### Embedding Configuration

- Model: `gemini-embedding-001`
- Dimensions: `768`
- Document task type: `RETRIEVAL_DOCUMENT`
- Query task type: `RETRIEVAL_QUERY`

---

## 3. Project Structure

```text
manual-rag/
│
├── services/
│   ├── documentLoader.js
│   ├── embedding.js
│   ├── embeddingPipeline.js
│   ├── vectorStore.js
│   ├── retrieval.js
│   ├── retrievalPipeline.js
│   ├── keywordSearch.js
│   ├── hybridSearch.js
│   ├── reranking.js
│   ├── generation.js
│   └── ragPipeline.js
│
├── tests/
│   ├── test-chunking.js
│   ├── test-document-loader.js
│   ├── test-embedding-pipeline.js
│   └── test-embedding.js
│
├── utils/
│   └── chunkText.js
│
└── README.md
```

### Shared Project Resources

The following resources are maintained outside this folder and shared with the LangChain implementation:

```text
RAG-Document-Assistant/
│
├── config/
│   └── db.js
│
├── documents/
│   ├── mongodb.txt
│   ├── nodejs-advanced.txt
│   ├── nodejs-basics.txt
│   ├── nodejs.txt
│   ├── rag-multichunk-quality-test.txt
│   └── redis.txt
│
├── manual-rag/
├── langchain-rag/
├── uploads/
│
├── server.js
├── package.json
├── package-lock.json
├── .env
├── .env.example
└── .gitignore
```

The manual and LangChain implementations share the same Express server, database connection, source documents, environment configuration and Node.js dependencies.

Their implementation logic remains separate.

---

## 4. RAG Architecture

The manual implementation follows this workflow:

### A. Document Ingestion Pipeline

```text
Source Documents
      |
      v
Document Loader
      |
      v
Text Chunking
      |
      v
Embedding Generation
      |
      v
Vector Storage
      |
      v
PostgreSQL + pgvector
```

### B. Question Answering Pipeline

```text
User Question
      |
      v
Query Embedding
      |
      v
Hybrid Retrieval
      |
      +-------------------+
      |                   |
      v                   v
  Vector Search      Keyword Search
      |                   |
      +---------+---------+
                |
                v
       Reciprocal Rank Fusion
                |
                v
            Reranking
                |
                v
        Relevant Context
                |
                v
        Gemini Generation
                |
                v
       Citation Validation
                |
                v
          Final Answer
```

---

## 5. Component Breakdown

### 5.1 Document Loading

**File:** `services/documentLoader.js`

Responsible for loading source documents from the shared `documents/` directory.

Responsibilities:

- Read `.txt` files.
- Extract document content.
- Identify the source filename.
- Pass document content to the chunking utility.
- Attach source metadata to every generated chunk.

### 5.2 Text Chunking

**File:** `utils/chunkText.js`

Large documents are divided into smaller text segments called chunks.

Current baseline configuration:

- Chunk size: `300` characters
- Overlap: `75` characters

Overlap preserves some context between consecutive chunks and reduces the possibility of losing information at chunk boundaries.

### 5.3 Embedding Generation

**File:** `services/embedding.js`

Converts text into numerical vector representations using the Gemini embedding API.

Configuration:

- Model: `gemini-embedding-001`
- Dimensions: `768`
- Documents: `RETRIEVAL_DOCUMENT`
- Queries: `RETRIEVAL_QUERY`

Embeddings represent semantic information in a numerical format that can be compared using vector similarity operations.

### 5.4 Embedding Pipeline

**File:** `services/embeddingPipeline.js`

Coordinates the document ingestion process.

Responsibilities:

1. Load source documents.
2. Split documents into chunks.
3. Generate embeddings for chunks.
4. Pass generated embeddings to the vector store.
5. Save chunks and metadata in PostgreSQL.

### 5.5 Vector Storage

**File:** `services/vectorStore.js`

Stores document chunks and their corresponding embeddings in PostgreSQL using pgvector.

Current database table:

`document_chunks`

Stored information includes:

- Document content
- Source filename
- Chunk index
- Embedding vector

### 5.6 Vector Retrieval

**File:** `services/retrieval.js`

Retrieves semantically relevant document chunks using vector similarity.

Uses PostgreSQL pgvector cosine distance:

`<=>`

Important concepts:

- Query embeddings
- Cosine distance
- Top-K retrieval
- Similarity threshold

Lower cosine distance indicates greater vector similarity.

Current retrieval configuration:

- Top-K: `3`
- Distance threshold: `0.40`

The threshold is an initial experimental value, not a calibrated production setting.

### 5.7 Retrieval Pipeline

**File:** `services/retrievalPipeline.js`

Coordinates query embedding generation and vector retrieval.

Workflow:

1. Receive the user's question.
2. Generate a query embedding.
3. Search PostgreSQL for similar document vectors.
4. Return relevant chunks.

### 5.8 Keyword Search

**File:** `services/keywordSearch.js`

Implements traditional keyword-based retrieval using PostgreSQL full-text search.

Uses:

- `to_tsvector()`
- `plainto_tsquery()`
- `@@`
- `ts_rank()`

Unlike vector search, keyword search operates on the original document content rather than embeddings.

### 5.9 Hybrid Search

**File:** `services/hybridSearch.js`

Combines semantic vector retrieval and traditional keyword retrieval.

The objective is to benefit from both:

- Semantic search can identify conceptually related content.
- Keyword search can identify exact terms and phrases.

Both retrieval strategies run in parallel.

Their results are merged using Reciprocal Rank Fusion (RRF).

### 5.10 Reciprocal Rank Fusion (RRF)

RRF combines rankings from multiple retrieval systems into a unified ranking.

The formula:

`RRF Score = Σ 1 / (k + rank)`

Where:

- `k` is a ranking constant.
- `rank` is the position of a document in an individual retrieval result.
- The scores from each retrieval system are combined.

Current implementation uses `k = 60`.

Chunks appearing in multiple retrieval result sets can receive higher combined scores.

### 5.11 Reranking

**File:** `services/reranking.js`

Reranking improves the ordering of candidate chunks retrieved through hybrid search.

Current implementation uses Gemini to evaluate the relationship between:

- User question
- Retrieved document chunks

The model returns ranked candidate IDs, which are mapped back to the original chunks.

Reranking is different from retrieval:

- Retrieval identifies candidate documents.
- Reranking improves their order based on relevance.

This implementation uses LLM-based reranking as a learning experiment, rather than a dedicated cross-encoder reranker.

### 5.12 Answer Generation

**File:** `services/generation.js`

Uses Gemini to generate an answer from the user's question and retrieved context.

The model receives:

- User question
- Retrieved document chunks
- Temporary source IDs

The expected response is structured JSON:

```json
{
  "answer": "Generated answer",
  "citations": [1, 2]
}
```

JSON response formatting is used to make the output easier to validate and process.

### 5.13 RAG Pipeline

**File:** `services/ragPipeline.js`

Acts as the central orchestrator for the complete question-answering process.

Responsibilities:

1. Execute hybrid search.
2. Check whether relevant chunks were found.
3. Rerank retrieved candidates.
4. Generate an answer using Gemini.
5. Validate citation IDs.
6. Map citation IDs to original source filenames and chunk indexes.
7. Return the final response.

If no relevant chunks are found, the pipeline returns a fallback response rather than generating an answer without supporting context.

---

## 6. API Endpoints

The application uses a shared Express server.

Current manual implementation endpoints:

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/` | Check server status |
| POST | `/api/ingest` | Ingest source documents |
| POST | `/api/retrieve` | Semantic vector retrieval |
| POST | `/api/ask` | Complete RAG question answering |
| POST | `/api/keyword-search` | Keyword-based retrieval |
| POST | `/api/hybrid-search` | Hybrid retrieval using RRF |
| POST | `/api/rerank` | Rerank retrieved chunks |

### Example: Document Ingestion

```http
POST /api/ingest
```

Ingests documents, generates embeddings and stores the resulting chunks.

### Example: Semantic Retrieval

```http
POST /api/retrieve
Content-Type: application/json
```

```json
{
  "question": "What is Redis used for?"
}
```

### Example: Complete RAG Query

```http
POST /api/ask
Content-Type: application/json
```

```json
{
  "question": "What is Redis used for?"
}
```

Example response:

```json
{
  "question": "What is Redis used for?",
  "answer": "Redis is commonly used for caching, session management, rate limiting, and real-time application state.",
  "sources": [
    {
      "source": "redis.txt",
      "chunk_index": 0
    }
  ],
  "retrievedChunks": 3
}
```

---

## 7. Database Design

**Database:** `rag_learning`

**Extension:** `vector`

**Table:** `document_chunks`

The table stores both the original text and its embedding representation.

Conceptually:

| Column | Purpose |
|---|---|
| id | Unique chunk identifier |
| content | Original chunk text |
| source | Source document filename |
| chunk_index | Position of the chunk |
| embedding | 768-dimensional vector |

The original content supports keyword search, while the embedding column supports semantic similarity search.

---

## 8. Environment Configuration

The application uses a root-level `.env` file. Copy `.env.example` from the project root to `.env` and fill in your values.

Example configuration:

```env
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=your_configured_gemini_model

DB_HOST=localhost
DB_PORT=5432
DB_NAME=rag_learning
DB_USER=postgres
DB_PASSWORD=your_database_password

PORT=5000
```

**Running PostgreSQL in Docker:** `DB_PORT` must be the *host* port of the container's port mapping. PostgreSQL listens on 5432 inside the container, but if you map it to a different host port (for example `-p 5433:5432`), set `DB_PORT=5433`.

Never commit `.env` or expose API keys and database credentials.

---

## 9. Running the Application

The manual implementation runs on the shared Express server in the project root.

Install dependencies from the project root:

```bash
npm install
```

Make sure PostgreSQL with pgvector is running and your `.env` is configured, then start the server from the project root:

```bash
node server.js
```

The API will be available at:

`http://localhost:5000`

Check the root endpoint:

```http
GET /
```

Before asking questions, ingest the source documents from the `documents/` directory:

```http
POST /api/ingest
```

After ingestion, use the endpoints listed in [API Endpoints](#6-api-endpoints) to retrieve chunks or ask questions.

---

## 10. Implemented Concepts

The following concepts have been explored in this implementation:

- Retrieval-Augmented Generation
- Document ingestion
- Text chunking and overlap
- Vector embeddings
- Document and query embedding task types
- Cosine similarity and cosine distance
- Top-K retrieval
- Similarity thresholds
- PostgreSQL full-text search
- Semantic versus keyword retrieval
- Hybrid search
- Reciprocal Rank Fusion
- LLM-based reranking
- Context construction
- Structured LLM output
- Citation mapping
- No-relevant-context handling
- Retrieval and generation failure modes

---

## 11. RAG Evaluation Concepts

RAG quality depends on both retrieval quality and answer-generation quality.

Important evaluation metrics:

| Metric | Purpose |
|---|---|
| Precision@K | Measures how many retrieved results are relevant |
| Recall@K | Measures how many relevant documents were retrieved |
| Mean Reciprocal Rank (MRR) | Measures how highly the first relevant result is ranked |

Evaluation should consider:

1. Whether relevant chunks are retrieved.
2. Whether irrelevant chunks are filtered or ranked lower.
3. Whether generated answers are supported by retrieved context.
4. Whether citations point to the correct source chunks.
5. Whether the system abstains when sufficient context is unavailable.

These are evaluation concepts; a complete automated evaluation suite is not yet implemented.

---

## 12. Known Limitations and Future Improvements

The current implementation is a learning project and has several areas for improvement.

### Retrieval

- Experiment with chunk sizes and overlap.
- Calibrate similarity thresholds using a representative evaluation dataset.
- Evaluate retrieval quality across multiple queries.
- Add metadata filtering.

### Search

- Experiment with different hybrid-search weighting strategies.
- Compare RRF against other ranking approaches.

### Reranking

- Compare LLM-based reranking with dedicated cross-encoder models.
- Evaluate reranking latency and relevance improvements.

### Generation

- Improve citation validation.
- Evaluate factual grounding and hallucination rates.
- Improve handling of ambiguous questions.

### Production Readiness

- Add ingestion deduplication and idempotency.
- Add request validation and rate limiting.
- Add structured logging and error monitoring.
- Add automated tests.
- Add retrieval and generation evaluation datasets.

---

## 13. Manual RAG vs Framework-Based RAG

This project intentionally maintains two separate implementations:

| Area | Manual RAG | LangChain RAG |
|---|---|---|
| Document loading | Custom implementation | Framework loaders |
| Text splitting | Custom utility | Framework splitters |
| Embeddings | Native Gemini API | LangChain integration |
| Vector storage | Direct PostgreSQL/pgvector queries | LangChain vector-store integration |
| Retrieval | Custom SQL | Framework retrievers |
| Hybrid search | Custom implementation | Framework components or custom integration |
| Reranking | Custom Gemini integration | Framework integration or custom implementation |
| Generation | Native Gemini API | LangChain model integration |
| Orchestration | Custom JavaScript pipeline | LangChain chains/components |

The objective is not simply to use a framework, but to understand what the framework handles internally.

Both implementations will use the same source documents and shared application infrastructure, while maintaining separate implementation code and vector data.

---

## 14. Learning Philosophy

The manual implementation is the foundation of this project.

Before using abstractions provided by frameworks, the underlying mechanisms should be understood:

- What an embedding represents.
- How chunking affects retrieval.
- How vector similarity works.
- How retrieval strategies differ.
- How hybrid search combines results.
- Why reranking is useful.
- How retrieved context influences generation.
- How citations are mapped and validated.

**Core principle: Understand the underlying engineering first, then use frameworks to improve development speed, maintainability and orchestration.**

---

## Project Status

**Implementation:** Manual RAG baseline completed.

**Next phase:** Rebuild the Document Q&A pipeline using LangChain.js and compare both implementations component by component.