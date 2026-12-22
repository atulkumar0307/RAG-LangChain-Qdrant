# RAG Document Assistant

A modular **Retrieval-Augmented Generation (RAG) Document Question-Answering System** built using Node.js, Express.js, Google Gemini, LangChain.js, PostgreSQL with pgvector, and Qdrant Cloud.

This project explores the implementation of RAG from two different perspectives:

1. **Manual RAG:** Building the complete RAG pipeline from scratch to understand its underlying concepts and internal workflow.
2. **LangChain RAG:** Rebuilding the pipeline using LangChain.js to understand framework-based RAG development and its abstractions.

The project also explores different retrieval strategies, document processing techniques, vector databases, reranking, source citations, and retrieval evaluation.

---

## Table of Contents

- [Project Overview](#project-overview)
- [Objectives](#objectives)
- [Key Features](#key-features)
- [Architecture](#architecture)
- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [Implementation Approaches](#implementation-approaches)
  - [Manual RAG](#1-manual-rag)
  - [LangChain RAG](#2-langchain-rag)
- [RAG Pipeline](#rag-pipeline)
- [Retrieval Strategies](#retrieval-strategies)
- [Vector Database Integration](#vector-database-integration)
- [Document Processing](#document-processing)
- [Evaluation and Experiments](#evaluation-and-experiments)
- [API Reference](#api-reference)
- [Installation and Setup](#installation-and-setup)
- [Environment Variables](#environment-variables)
- [Running the Application](#running-the-application)
- [Testing](#testing)
- [Key Learnings](#key-learnings)
- [Documentation](#documentation)

---

## Project Overview

Traditional LLM applications generate answers based on information learned during model training or information explicitly supplied in a prompt.

However, they do not automatically have access to a user's private documents, internal knowledge bases, or recently updated information.

Retrieval-Augmented Generation (RAG) addresses this limitation by retrieving relevant information from an external knowledge source and providing that information as context to an LLM.

This project implements a document-based RAG system where users can ingest documents, ask questions, retrieve relevant content, and receive context-grounded answers with source references.

Rather than relying on a single framework, the project implements the same fundamental workflow using both custom JavaScript code and LangChain.js.

---

## Objectives

The primary objectives of this project are:

- Understand RAG fundamentals by implementing the complete pipeline manually.
- Understand embeddings and semantic vector similarity.
- Explore document loading, chunking, and metadata management.
- Implement vector search using PostgreSQL and pgvector.
- Implement keyword-based retrieval using PostgreSQL full-text search.
- Combine vector and keyword retrieval using hybrid search.
- Implement Reciprocal Rank Fusion (RRF).
- Explore LLM-based reranking.
- Generate context-grounded answers with source citations.
- Rebuild the RAG pipeline using LangChain.js.
- Integrate and compare different vector database solutions.
- Evaluate retrieval quality using different chunking configurations.

---

## Key Features

### Document Processing
- Document loading and text extraction.
- Support for TXT, PDF, and DOCX uploads in the LangChain implementation.
- Character-based and recursive text splitting.
- Configurable chunk size and overlap.
- Metadata preservation.

### Embeddings and Retrieval
- Google Gemini embedding integration.
- Semantic vector search.
- PostgreSQL full-text keyword search.
- Hybrid retrieval.
- Reciprocal Rank Fusion.
- Document-specific retrieval.

### LLM Integration
- Google Gemini for answer generation.
- LLM-based document reranking.
- Structured JSON responses.
- Context-grounded answer generation.
- Source citations.
- Fallback responses when relevant information is unavailable.

### Vector Database Integration
- PostgreSQL with pgvector.
- Qdrant Cloud.
- Cosine similarity and distance-based retrieval.
- Comparison of vector database retrieval results.

### Document Management
- Document upload and ingestion.
- Duplicate document detection.
- Uploaded document listing.
- Document deletion.
- Document reindexing.

### Evaluation
- Chunk-size and overlap comparison.
- Manual RAG vs LangChain retrieval comparison.
- PostgreSQL vs Qdrant retrieval comparison.
- API integration testing.

---

## Architecture

The project contains two independent RAG implementations that share the same overall objective but use different approaches to build the retrieval and generation pipeline.

```text
                       RAG DOCUMENT ASSISTANT
                                |
                  +-------------+-------------+
                  |                           |
                  v                           v
             MANUAL RAG                  LANGCHAIN RAG
                  |                           |
          Custom Implementation          LangChain.js
                  |                           |
          +-------+-------+           +-------+-------+
          |       |       |           |       |       |
          v       v       v           v       v       v
        Load   Chunk   Embed         Load   Split   Embed
          |       |       |           |       |       |
          +-------+-------+           +-------+-------+
                  |                           |
                  v                           v
           PostgreSQL +               PostgreSQL +
              pgvector                    pgvector
                  |                           |
                  |                       Qdrant Cloud
                  |                           |
                  +-------------+-------------+
                                |
                                v
                       Document Retrieval
                                |
                                v
                            Reranking
                                |
                                v
                        Context Preparation
                                |
                                v
                        Gemini Generation
                                |
                                v
                         Answer + Sources
```

The Manual RAG and LangChain RAG implementations maintain separate ingestion and retrieval workflows.

Qdrant is integrated as an alternative vector database within the LangChain implementation.

---

## Technology Stack

| Category | Technology |
|---|---|
| Runtime | Node.js |
| Programming Language | JavaScript |
| Backend Framework | Express.js |
| RAG Framework | LangChain.js |
| LLM Provider | Google Gemini |
| Embedding Model | gemini-embedding-001 |
| Primary Database | PostgreSQL |
| Vector Extension | pgvector |
| Alternative Vector Database | Qdrant Cloud |
| Database Driver | node-postgres |
| Document Processing | LangChain Document Loaders |
| Text Splitting | RecursiveCharacterTextSplitter |
| File Upload | Multer |
| Duplicate Detection | SHA-256 |
| Environment Management | dotenv |
| API Testing | PowerShell / HTTP requests |

---

## Project Structure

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
├── langchain-rag/
│   │
│   ├── embeddings/
│   │   └── embedding.js
│   │
│   ├── evaluation/
│   │   ├── evaluateRetrieval.js
│   │   ├── inspectCorpus.js
│   │   └── questions.js
│   │
│   ├── loaders/
│   │   ├── documentLoader.js
│   │   └── uploadedDocumentLoader.js
│   │
│   ├── services/
│   │   ├── answerGeneration.js
│   │   ├── documentExtractor.js
│   │   ├── documentManagementService.js
│   │   ├── generationPipeline.js
│   │   ├── ingestionPipeline.js
│   │   ├── qdrantIngestionPipeline.js
│   │   ├── qdrantRetrieval.js
│   │   ├── ragPipeline.js
│   │   ├── reindexDocument.js
│   │   ├── rerankingPipeline.js
│   │   ├── retrievalPipeline.js
│   │   └── uploadIngestionPipeline.js
│   │
│   ├── splitters/
│   │   └── textSplitter.js
│   │
│   ├── tests/
│   │
│   ├── utils/
│   │   └── uploadMiddleware.js
│   │
│   ├── vectorStore/
│   │   ├── vectorStore.js
│   │   ├── qdrantClient.js
│   │   └── qdrantCollection.js
│   │
│   └── README.md
│
├── manual-rag/
│   │
│   ├── services/
│   ├── tests/
│   ├── utils/
│   └── README.md
│
├── uploads/
│
├── .env
├── .env.example
├── .gitignore
├── package-lock.json
├── package.json
├── server.js
└── README.md
```

*The tree provides a high-level view of the repository. Individual test files and any additional modules are maintained in their respective directories.*

---

## Implementation Approaches

The project implements RAG in two different ways to understand the difference between building the pipeline manually and using a dedicated framework.

### 1. Manual RAG

The Manual RAG implementation builds the complete retrieval and generation workflow using JavaScript, PostgreSQL, and Gemini APIs without using LangChain.

The purpose is to understand the underlying mechanisms rather than relying on framework abstractions.

**Implementation includes:**

1. Document loading and text extraction.
2. Character-based chunking with overlap.
3. Gemini embedding generation.
4. Embedding storage using PostgreSQL and pgvector.
5. Vector similarity search using cosine distance.
6. Keyword search using PostgreSQL full-text search.
7. Hybrid retrieval.
8. Reciprocal Rank Fusion.
9. Gemini-based reranking.
10. Context preparation and answer generation.
11. Citation validation and source mapping.
12. Fallback handling for unsupported questions.

**Default chunk configuration:**

| Parameter | Value |
|---|---:|
| Chunk Size | 300 |
| Chunk Overlap | 75 |

The implementation demonstrates how each RAG component works internally, including embedding generation, SQL-based retrieval, result merging, ranking, and citation handling.

Detailed documentation:

[Manual RAG Implementation →](manual-rag/README.md)

### 2. LangChain RAG

The LangChain implementation rebuilds the document question-answering workflow using LangChain.js.

Instead of manually implementing every component, it uses LangChain abstractions for document loading, text splitting, embedding integration, and vector store operations.

**Implementation includes:**

1. LangChain document loaders.
2. Recursive character-based text splitting.
3. Google Gemini embeddings.
4. PostgreSQL PGVectorStore integration.
5. Qdrant Cloud integration.
6. Document ingestion pipelines.
7. Semantic similarity retrieval.
8. Document-specific filtering.
9. Gemini-based reranking.
10. Context-grounded answer generation.
11. Source attribution.
12. Document upload and management.
13. Document reindexing.
14. Retrieval evaluation and comparison.

**Default chunk configuration:**

| Parameter | Value |
|---|---:|
| Chunk Size | 300 |
| Chunk Overlap | 30 |

Detailed documentation:

[LangChain RAG Implementation →](langchain-rag/README.md)

---

## RAG Pipeline

Both implementations follow the same fundamental RAG workflow.

### 1. Document Ingestion

Documents are loaded and their content is extracted.

The extracted content is divided into smaller chunks to make retrieval more effective.

### 2. Embedding Generation

Each document chunk is converted into a numerical vector using Google's Gemini embedding model.

These embeddings represent the semantic meaning of the document content.

### 3. Vector Storage

The generated embeddings and associated document metadata are stored in a vector database.

The project uses PostgreSQL with pgvector and also integrates Qdrant Cloud.

### 4. Retrieval

When a user asks a question, the system generates a query embedding and searches for semantically similar document chunks.

The Manual RAG implementation additionally supports keyword and hybrid retrieval.

### 5. Reranking

Retrieved chunks are passed to Gemini for relevance-based reranking.

This helps prioritize the most useful context for answer generation.

### 6. Answer Generation

The question and selected document context are passed to Gemini.

The model generates an answer based on the supplied information.

### 7. Source Citations

The generated answer includes references to the retrieved documents.

The application maps citation identifiers back to the original document names and chunk indexes.

When sufficient supporting information is unavailable, the system returns a fallback response rather than intentionally inventing an answer.

---

## Retrieval Strategies

The Manual RAG implementation explores multiple retrieval techniques.

### Vector Search

Uses embedding similarity to retrieve semantically relevant chunks.

PostgreSQL pgvector performs cosine-distance-based retrieval.

### Keyword Search

Uses PostgreSQL full-text search functionality.

It uses:

- `to_tsvector()`
- `plainto_tsquery()`
- `ts_rank()`

This retrieves content based on lexical matches.

### Hybrid Search

Combines semantic vector search and keyword search to retrieve relevant document chunks.

### Reciprocal Rank Fusion

RRF combines the rankings produced by different retrieval methods.

The implementation uses the following formula:

\[
RRF(d)=\sum_{r \in R}\frac{1}{k+rank_r(d)}
\]

Where:

- \(d\) represents a document chunk.
- \(R\) represents the retrieval result sets.
- \(rank_r(d)\) is the rank of the chunk in a retrieval result.
- \(k\) is the RRF constant, configured as 60.

### LLM-Based Reranking

Gemini evaluates retrieved candidates against the user's question and returns an updated relevance ranking.

The original chunk content and metadata are preserved.

---

## Vector Database Integration

The project explores two vector database solutions.

### PostgreSQL + pgvector

PostgreSQL is used as the primary database and vector storage solution.

The Manual RAG and LangChain implementations maintain their respective document chunk storage.

The LangChain implementation uses:

`langchain_document_chunks`

The database stores document content, embeddings, and associated metadata.

### Qdrant Cloud

Qdrant Cloud is integrated as an alternative hosted vector database.

Configuration:

| Parameter | Value |
|---|---|
| Collection | rag_document_chunks |
| Vector Dimensions | 768 |
| Distance Metric | Cosine |
| Deployment | Qdrant Cloud |

Qdrant supports vector similarity retrieval and document-specific filtering through payload metadata.

The integration was tested against PostgreSQL using the same question and document.

Both systems returned matching relevant content and similar rankings in the comparison test.

**Important:** Qdrant is an additional integration for comparison. It does not replace the PostgreSQL implementation.

---

## Document Processing

The LangChain implementation supports document uploads and document management.

Supported document formats:

- TXT
- PDF
- DOCX

The upload workflow:

```text
Document Upload
      |
      v
File Validation
      |
      v
Content Extraction
      |
      v
Duplicate Detection
      |
      v
Text Splitting
      |
      v
Embedding Generation
      |
      v
Vector Storage
      |
      v
Document Ready for Retrieval
```

Uploaded documents receive unique document identifiers.

These identifiers allow document-specific retrieval and management.

The system also includes operations for listing, deleting, and reindexing uploaded documents.

---

## Evaluation and Experiments

The project includes experiments to understand retrieval behaviour and compare implementation choices.

### 1. Chunk Size Comparison

Different chunk-size and overlap configurations were evaluated using the same test document.

| Chunk Size | Overlap | Number of Chunks |
|---:|---:|---:|
| 300 | 30 | 11 |
| 500 | 50 | 6 |
| 800 | 80 | 6 |

Multiple questions were used to compare the relevance and ordering of retrieved chunks.

The results showed that chunk configuration affects the number of chunks and the context returned during retrieval.

The observations are specific to the tested document and questions.

### 2. Manual RAG vs LangChain

Both implementations were tested using common questions.

The comparison examined:

- Retrieved content.
- Cosine distance.
- Relevance of top-ranked chunks.
- Differences in document datasets.
- Differences in chunking configurations.

The experiments highlighted that retrieval quality depends on the dataset, chunking strategy, and retrieval configuration, not simply the choice of framework.

### 3. PostgreSQL vs Qdrant

The same question and document were used to compare PostgreSQL pgvector and Qdrant retrieval.

Both databases returned matching relevant chunks and similar rankings.

The comparison also demonstrated the difference between cosine distance and cosine similarity:

\[
CosineSimilarity = 1 - CosineDistance
\]

Minor differences between results are expected due to implementation and numerical precision.

---

## API Reference

The Express server exposes APIs for both Manual RAG and LangChain RAG.

Base URL:

`http://localhost:5000`

### General

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Check API status |

### Manual RAG APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/ingest` | Ingest predefined documents |
| POST | `/api/retrieve` | Retrieve relevant document chunks |
| POST | `/api/ask` | Generate an answer using Manual RAG |
| POST | `/api/keyword-search` | Perform keyword-based retrieval |
| POST | `/api/hybrid-search` | Perform hybrid retrieval |
| POST | `/api/rerank` | Retrieve and rerank document chunks |

### LangChain RAG APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/langchain/ingest` | Ingest predefined documents |
| POST | `/api/langchain/upload` | Upload and ingest a document |
| POST | `/api/langchain/ask` | Generate an answer using LangChain RAG |
| GET | `/api/langchain/documents` | Retrieve uploaded documents |
| DELETE | `/api/langchain/documents/:id` | Delete an uploaded document |

### Example: Manual RAG Question

**Request**

```http
POST /api/ask
Content-Type: application/json
```

```json
{
  "question": "What is Redis commonly used for?"
}
```

**Example response**

```json
{
  "question": "What is Redis commonly used for?",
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

### Example: LangChain Question

**Request**

```http
POST /api/langchain/ask
Content-Type: application/json
```

```json
{
  "question": "What is Redis caching?"
}
```

An optional `documentId` can be supplied to restrict retrieval to a particular uploaded document.

### Example: Upload a Document

**Request**

```http
POST /api/langchain/upload
Content-Type: multipart/form-data
```

Form-data field:

`document`

Supported file types: TXT, PDF, DOCX.

---

## Installation and Setup

### Prerequisites

Make sure the following are installed or available:

- Node.js
- npm
- PostgreSQL
- PostgreSQL pgvector extension
- Google Gemini API key
- Qdrant Cloud account and API key for Qdrant integration

### 1. Clone the Repository

```bash
git clone YOUR_REPOSITORY_URL
cd RAG-Document-Assistant
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure PostgreSQL

Create a PostgreSQL database for the project.

Ensure the pgvector extension is available and enabled in the database:

```sql
CREATE EXTENSION IF NOT EXISTS vector;
```

Configure the database connection using the environment variables described below.

The application uses the required database tables for document storage, embeddings, and uploaded document management.

### 4. Configure Gemini

Create a Google Gemini API key and add it to your environment configuration.

### 5. Configure Qdrant Cloud

For the Qdrant integration:

1. Create a Qdrant Cloud cluster.
2. Obtain the cluster URL.
3. Generate an API key.
4. Add both values to your `.env` file.

Never expose the API key publicly.

---

## Environment Variables

Create a `.env` file in the project root by copying `.env.example` and filling in your values.

```env
PORT=5000

# PostgreSQL
DB_HOST=localhost
DB_PORT=5432
DB_USER=your_database_user
DB_PASSWORD=your_database_password
DB_NAME=your_database_name

# Google Gemini
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=your_configured_gemini_model

# Qdrant Cloud
QDRANT_URL=your_qdrant_cluster_url
QDRANT_API_KEY=your_qdrant_api_key
```

Update the values according to your local PostgreSQL and cloud configurations.

**Security:** Never commit `.env`, database credentials, or API keys to GitHub.

---

## Running the Application

Start the Express server from the project root:

```bash
node server.js
```

Expected output:

```text
Server running on port 5000
PostgreSQL connected successfully
```

The application is now available at:

`http://localhost:5000`

Check the API:

```http
GET /
```

Expected response:

```json
{
  "message": "RAG Document Assistant API is running"
}
```

---

## Testing

The project contains separate test directories for the Manual RAG and LangChain implementations.

The tests cover:

- RAG pipeline execution.
- Document retrieval.
- Chunk-size evaluation.
- Manual RAG vs LangChain retrieval comparison.
- Qdrant connection and retrieval.
- API integration.
- Input validation.
- Answer generation and citations.

Run the test scripts from the project root.

Example:

```bash
node langchain-rag/tests/test-rag-pipeline.js
```

```bash
node langchain-rag/tests/test-manual-vs-langchain.js
```

```bash
node langchain-rag/tests/test-chunk-sizes.js
```

Use the actual filenames present in the respective test directories.

The API integration suite can be run with:

```bash
node langchain-rag/tests/test-complete-rag.js
```

The Express server must be running before executing the HTTP integration tests.

---

## Key Learnings

This project provided practical experience with the core concepts and implementation of Retrieval-Augmented Generation.

### RAG Fundamentals
- Understanding the complete RAG workflow.
- Document ingestion and preprocessing.
- Chunking strategies and overlap.
- Embedding generation and vector similarity.

### Retrieval Engineering
- Semantic search.
- PostgreSQL full-text search.
- Hybrid retrieval.
- Reciprocal Rank Fusion.
- LLM-based reranking.

### LangChain.js
- Document loaders.
- Text splitters.
- Embedding integrations.
- Vector stores.
- Retrieval pipelines.
- LLM-based generation.

### Database Engineering
- PostgreSQL and pgvector.
- Vector similarity queries.
- Qdrant Cloud.
- Document metadata and filtering.
- Duplicate detection and document reindexing.

### Applied AI Development
- Gemini API integration.
- Context-grounded generation.
- Structured responses.
- Citation handling.
- Evaluation of retrieval quality.

---

## Documentation

This repository contains separate documentation for each implementation.

| Documentation | Description |
|---|---|
| [Manual RAG README](manual-rag/README.md) | Detailed explanation of the custom RAG implementation |
| [LangChain RAG README](langchain-rag/README.md) | Detailed explanation of the LangChain.js implementation |

---

## Conclusion

RAG Document Assistant is a practical exploration of Retrieval-Augmented Generation, covering both its fundamental implementation and framework-based development.

By building the pipeline manually and then rebuilding it using LangChain.js, the project demonstrates an understanding of the underlying retrieval and generation mechanisms rather than treating RAG as a black-box framework.

The additional integration of PostgreSQL with pgvector and Qdrant Cloud provides practical exposure to vector database technologies, while retrieval experiments help illustrate the impact of chunking, ranking, and retrieval configuration on answer quality.

**The primary goal is not just to build a document chatbot, but to understand how a complete RAG system works internally and how its components can be designed, implemented, and evaluated.**