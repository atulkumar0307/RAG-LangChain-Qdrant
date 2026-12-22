# LangChain RAG Implementation

A document-based Retrieval-Augmented Generation (RAG) system built using **LangChain.js, Node.js, Google Gemini, PostgreSQL with pgvector, and Qdrant Cloud**.

This implementation demonstrates how to build a document question-answering pipeline using LangChain abstractions, manage document ingestion, perform semantic retrieval, generate context-grounded answers, and return source citations.

It is part of the [RAG Document Assistant](../README.md) project, which also includes a separate RAG implementation built from scratch without LangChain.

---

## Overview

The LangChain implementation provides a modular RAG pipeline that allows users to upload documents, process and split their content, generate embeddings, store document chunks in vector databases, retrieve relevant context, and generate answers using Google Gemini.

The implementation supports two vector database options:

- **PostgreSQL + pgvector** – Primary vector storage and retrieval.
- **Qdrant Cloud** – Alternative hosted vector database for comparison.

### Key Features

- Document loading using LangChain document loaders.
- Support for TXT, PDF, and DOCX uploads.
- Recursive character-based text splitting.
- Google Gemini embedding generation.
- PostgreSQL + pgvector integration.
- Qdrant Cloud integration.
- Semantic similarity search.
- Document-specific retrieval using document IDs.
- LLM-based reranking.
- Context-grounded answer generation.
- Source attribution and citations.
- Document upload, listing, and deletion.
- Duplicate document detection.
- Document reindexing.
- Chunk-size evaluation and retrieval comparison.
- Manual RAG vs LangChain retrieval comparison.

---

## Architecture

The implementation follows a modular pipeline:

```text
                    User Question
                          |
                          v
                   RAG Pipeline
                          |
                          v
                  Query Embeddings
                    (Gemini)
                          |
                          v
                  Vector Retrieval
                          |
                +---------+---------+
                |                   |
                v                   v
           PostgreSQL            Qdrant
             pgvector             Cloud
                |                   |
                +---------+---------+
                          |
                          v
                  Retrieved Documents
                          |
                          v
                      Reranking
                       (Gemini)
                          |
                          v
                  Relevant Context
                          |
                          v
                  Answer Generation
                       (Gemini)
                          |
                          v
                 Answer + Citations
```

The application separates document ingestion, embedding generation, vector storage, retrieval, reranking, and answer generation into independent modules.

---

## Technology Stack

| Category | Technology |
|---|---|
| Runtime | Node.js |
| Language | JavaScript |
| RAG Framework | LangChain.js |
| Backend | Express.js |
| LLM Provider | Google Gemini |
| Embedding Model | gemini-embedding-001 |
| Vector Database | PostgreSQL + pgvector |
| Hosted Vector Database | Qdrant Cloud |
| Database Driver | node-postgres |
| Document Processing | LangChain Document Loaders |
| Text Splitting | RecursiveCharacterTextSplitter |
| File Upload | Multer |
| Environment Configuration | dotenv |

---

## Project Structure

```text
langchain-rag/
│
├── embeddings/
│   └── embedding.js
│
├── evaluation/
│   ├── evaluateRetrieval.js
│   ├── inspectCorpus.js
│   └── questions.js
│
├── loaders/
│   ├── documentLoader.js
│   └── uploadedDocumentLoader.js
│
├── services/
│   ├── answerGeneration.js
│   ├── documentExtractor.js
│   ├── documentManagementService.js
│   ├── generationPipeline.js
│   ├── ingestionPipeline.js
│   ├── qdrantIngestionPipeline.js
│   ├── qdrantRetrieval.js
│   ├── ragPipeline.js
│   ├── reindexDocument.js
│   ├── rerankingPipeline.js
│   ├── retrievalPipeline.js
│   └── uploadIngestionPipeline.js
│
├── splitters/
│   └── textSplitter.js
│
├── tests/
│   ├── test-answer-generation.js
│   ├── test-chunk-sizes.js
│   ├── test-complete-rag.js
│   ├── test-embeddings.js
│   ├── test-extractor.js
│   ├── test-ingestion.js
│   ├── test-loader.js
│   ├── test-manual-vs-langchain.js
│   ├── test-qdrant-collection.js
│   ├── test-qdrant-connection.js
│   ├── test-qdrant-index.js
│   ├── test-qdrant-ingestion.js
│   ├── test-qdrant-retrieval.js
│   ├── test-rag-pipeline.js
│   ├── test-rag.js
│   ├── test-reindex.js
│   ├── test-retrieval-comparison.js
│   ├── test-retrieval-scores.js
│   ├── test-retrieval.js
│   ├── test-splitter.js
│   ├── test-upload-loader.js
│   ├── test-vector-db-comparison.js
│   └── test-vectorstore.js
│
├── utils/
│   └── uploadMiddleware.js
│
├── vectorStore/
│   ├── vectorStore.js
│   ├── qdrantClient.js
│   └── qdrantCollection.js
│
└── README.md
```

---

## 1. Document Loading

The document loading layer handles both predefined knowledge-base documents and user-uploaded files.

### Predefined Documents

The `documentLoader.js` module uses LangChain's `TextLoader` to load existing text documents.

Documents are loaded from the project's `documents/` directory.

### Uploaded Documents

The `uploadedDocumentLoader.js` module processes uploaded files and converts their extracted text into LangChain `Document` objects.

Supported formats:

- TXT
- PDF
- DOCX

Each document contains content and metadata, including its source filename.

---

## 2. Text Splitting

The `textSplitter.js` module uses LangChain's `RecursiveCharacterTextSplitter`.

The splitter divides documents into smaller chunks while attempting to preserve meaningful text boundaries.

### Default Configuration

| Parameter | Value |
|---|---:|
| Chunk Size | 300 |
| Chunk Overlap | 30 |

The splitter also supports configurable chunk sizes and overlap values for evaluation.

Document metadata is preserved across chunks, allowing retrieved content to be associated with its original document.

---

## 3. Embedding Generation

The `embedding.js` module integrates Google Gemini embeddings through LangChain.

**Model:** `gemini-embedding-001`

**Output dimensionality:** 768

Separate embedding configurations are used for documents and queries:

- `RETRIEVAL_DOCUMENT` – For document chunks.
- `RETRIEVAL_QUERY` – For user questions.

Embeddings convert text into numerical vectors that represent semantic meaning.

These vectors are used for similarity-based document retrieval.

---

## 4. Vector Database Integration

The implementation supports PostgreSQL with pgvector and Qdrant Cloud.

### PostgreSQL + pgvector

The `vectorStore.js` module initializes LangChain's `PGVectorStore`.

Configuration includes:

- PostgreSQL connection settings.
- Dedicated table for LangChain document chunks.
- Vector column for embeddings.
- Content column for document text.
- Metadata column for document information.
- Cosine distance strategy.

Table used:

`langchain_document_chunks`

### Qdrant Cloud

Qdrant is implemented as an alternative vector storage and retrieval backend.

Modules:

- `qdrantClient.js` – Initializes the Qdrant client.
- `qdrantCollection.js` – Creates and manages the collection and payload index.

Collection:

`rag_document_chunks`

Configuration:

| Parameter | Value |
|---|---|
| Vector Dimensions | 768 |
| Distance Metric | Cosine |
| Database | Qdrant Cloud |

The `documentId` payload index supports document-specific filtering.

Qdrant is maintained separately from PostgreSQL to compare vector database behaviour without replacing the existing PostgreSQL implementation.

---

## 5. Document Ingestion

Document ingestion converts source documents into searchable vector representations.

### Predefined Document Ingestion

The `ingestionPipeline.js` module:

1. Loads predefined documents.
2. Splits documents into chunks.
3. Generates deterministic chunk IDs.
4. Generates embeddings.
5. Checks for existing chunks.
6. Stores new chunks in the vector database.

### Uploaded Document Ingestion

The `uploadIngestionPipeline.js` module:

1. Receives an uploaded document.
2. Generates a unique document ID.
3. Checks for duplicate documents using SHA-256 content hashing.
4. Loads and extracts document content.
5. Splits the document into chunks.
6. Generates embeddings.
7. Stores document chunks and metadata.
8. Associates chunks with the uploaded document ID.

This enables document-level retrieval and management.

### Document Reindexing

The `reindexDocument.js` module handles reindexing an existing document.

It generates the required embeddings and performs database changes within a transaction to maintain consistency.

---

## 6. Retrieval Pipeline

The `retrievalPipeline.js` module retrieves relevant document chunks using LangChain's vector store.

It uses:

`similaritySearchWithScore()`

The retrieval process:

1. Receives the user's question.
2. Generates a query embedding.
3. Performs vector similarity search.
4. Retrieves the most relevant document chunks.
5. Optionally filters results using a document ID.

The retrieval pipeline returns both the retrieved documents and their similarity distances.

This allows the application to inspect retrieval results before answer generation.

---

## 7. Reranking

The `rerankingPipeline.js` module uses Google Gemini to rerank retrieved document chunks.

The process:

1. Receives the user's question and retrieved documents.
2. Assigns temporary IDs to candidate documents.
3. Sends the question and candidates to Gemini.
4. Requests relevance-based ranking.
5. Validates the returned ranking IDs.
6. Reorders the original documents based on the ranking.

The original document content and metadata are preserved.

Reranking improves the ordering of retrieved context before it is passed to the answer-generation stage.

---

## 8. Answer Generation

The `generationPipeline.js` module generates answers using Google Gemini.

The pipeline provides the user's question along with retrieved document context.

Gemini generates an answer based on the supplied context.

The implementation uses source labels such as:

`[Source 1]`

These labels allow the generated answer to reference the retrieved documents.

The final response includes:

- Generated answer.
- Source information.
- Document metadata associated with the retrieved context.

The system is designed to avoid unsupported answers when the retrieved context does not contain sufficient information.

---

## 9. Complete RAG Pipeline

The `ragPipeline.js` module coordinates the complete LangChain RAG workflow.

```text
User Question
     |
     v
Retrieve Relevant Documents
     |
     v
Retrieve Top Candidates
     |
     v
Rerank Retrieved Documents
     |
     v
Select Relevant Context
     |
     v
Generate Answer using Gemini
     |
     v
Return Answer + Sources
```

The pipeline combines retrieval, reranking, and answer generation into one workflow.

---

## 10. Document Management

The implementation supports document management through `documentManagementService.js`.

Available operations:

- Retrieve uploaded document records.
- Delete uploaded documents.
- Manage document-associated chunks.

Uploaded documents are associated with unique document IDs, allowing document-specific retrieval and management.

---

## 11. Evaluation and Comparison

The project includes experiments to understand retrieval behaviour and compare different RAG implementations.

### Chunk Size Comparison

Different chunk-size and overlap configurations were tested using the same source document.

| Chunk Size | Overlap | Generated Chunks |
|---:|---:|---:|
| 300 | 30 | 11 |
| 500 | 50 | 6 |
| 800 | 80 | 6 |

Retrieval results were compared using multiple questions to understand how chunk sizes affect the relevance and context of retrieved documents.

The results are specific to the tested document and questions, not a universal benchmark.

### Manual RAG vs LangChain

Both implementations were tested using the same questions.

The comparison focused on:

- Retrieved document relevance.
- Similarity distances.
- Retrieved context.
- Differences in chunking.
- Differences in stored datasets.

The experiments demonstrated that retrieval quality depends on the underlying data, chunking strategy, and retrieval configuration, not only on the framework being used.

### PostgreSQL vs Qdrant

The same question and document were used to compare retrieval from PostgreSQL + pgvector and Qdrant Cloud.

Both systems returned matching relevant content and similar rankings.

Their similarity values were approximately complementary because PostgreSQL was configured to return cosine distance, while Qdrant returned cosine similarity.

---

## 12. API Endpoints

The LangChain implementation is exposed through the root Express application.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/langchain/ingest` | Ingest predefined documents |
| POST | `/api/langchain/upload` | Upload and ingest a document |
| POST | `/api/langchain/ask` | Ask a question using LangChain RAG |
| GET | `/api/langchain/documents` | Retrieve uploaded documents |
| DELETE | `/api/langchain/documents/:id` | Delete an uploaded document |

### Ask a Question

**Endpoint**

`POST /api/langchain/ask`

**Request**

```json
{
  "question": "What is Redis caching?"
}
```

**Optional document-specific request**

```json
{
  "question": "What is Redis caching?",
  "documentId": "YOUR_DOCUMENT_UUID"
}
```

### Upload a Document

**Endpoint**

`POST /api/langchain/upload`

Content type:

`multipart/form-data`

Form field:

`document`

Supported file formats: TXT, PDF and DOCX.

### List Uploaded Documents

`GET /api/langchain/documents`

### Delete an Uploaded Document

`DELETE /api/langchain/documents/:id`

---

## 13. Installation and Setup

### Prerequisites

- Node.js
- PostgreSQL
- PostgreSQL pgvector extension
- Google Gemini API key
- Qdrant Cloud account and API key (for Qdrant integration)

### Install Dependencies

From the project root:

```bash
npm install
```

### Environment Variables

Create a `.env` file in the project root by copying `.env.example` and filling in your values.

```env
PORT=5000

DB_HOST=localhost
DB_PORT=5432
DB_USER=your_database_user
DB_PASSWORD=your_database_password
DB_NAME=your_database_name

GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=your_configured_gemini_model

QDRANT_URL=your_qdrant_cluster_url
QDRANT_API_KEY=your_qdrant_api_key
```

Use the database and model configuration appropriate to your local environment.

Never commit API keys or database credentials to version control.

---

## 14. Running the Application

Start the Express server from the project root:

```bash
node server.js
```

The API will be available at:

`http://localhost:5000`

Check the root endpoint:

```http
GET /
```

---

## 15. Running Tests

Run the test scripts from the project root, using their actual filenames inside `langchain-rag/tests/`.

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

The test suite covers RAG pipeline execution, retrieval behaviour, chunk-size experiments, and comparisons.

The API integration test can be run with:

```bash
node langchain-rag/tests/test-complete-rag.js
```

---

## Conclusion

This implementation demonstrates how to build a modular document question-answering system using LangChain.js.

It covers the complete RAG workflow, from document ingestion and embedding generation to vector retrieval, reranking, answer generation, and source citations.

By implementing both PostgreSQL + pgvector and Qdrant Cloud, the project also provides practical experience with different vector database solutions.

Together with the Manual RAG implementation, this project demonstrates both the fundamentals of RAG and how those concepts can be implemented using a framework such as LangChain.js.