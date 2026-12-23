# Frontend

React + Vite interface for the RAG Document Assistant API.

## Run

Start the backend first (port 5000), then:

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5180.

Requests to `/api` are proxied to `http://localhost:5000`. Set the `BACKEND_URL`
environment variable before `npm run dev` to use another address.

`npm run build` writes static files to `dist/`. When hosting them, route `/api`
to the backend from the same origin, because the backend does not enable CORS.

## Views

- **Ask**: add a document, select it, ask a question, and open the text behind each answer.
- **Advanced** (switch in the header, off by default): choose the LangChain or Manual
  pipeline, compare retrieval methods in "Search test", see chunk details, and load
  the sample documents.
