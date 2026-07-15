# TSA Agentic App

This repository contains a full-stack AI chat application with a backend that exposes chat, weather, RAG, and MongoDB features, and a frontend chat UI that connects to the backend.

## Application Flow

1. The user opens the frontend chat interface.
2. The frontend sends the user message to the backend API at /api/chat.
3. The backend processes the request and can use MCP tools such as:
   - weather tool for live weather data
   - RAG tool for retrieving relevant knowledge from stored content
   - MongoDB for storing and fetching documents
4. The backend returns a response to the frontend.
5. The frontend displays the reply in the chat UI.

## Project Structure

- backend/ - Express + TypeScript backend
- frontend/ - Vite + React + TypeScript frontend

## How to Run

### 1. Start the backend

```powershell
cd backend
npm install
npm run dev
```

The backend will run on http://localhost:3000.

### 2. Start the frontend

Open a second terminal and run:

```powershell
cd frontend
npm install
npm run dev
```

The frontend will run on http://localhost:3001.

### 3. Test the app

Open http://localhost:3001 in your browser and start chatting.

You can also test the backend APIs directly:

- Health check:
  ```powershell
  curl.exe http://localhost:3000/health
  ```

- RAG search:
  ```powershell
  $body = '{"query":"How do I get a refund?","topK":3}'
  Invoke-RestMethod -Method Post -Uri 'http://localhost:3000/api/rag/search' -ContentType 'application/json' -Body $body
  ```

- MongoDB insert:
  ```powershell
  $body = '{"title":"Sample Doc","content":"This was stored in MongoDB","category":"notes"}'
  Invoke-RestMethod -Method Post -Uri 'http://localhost:3000/api/mongo' -ContentType 'application/json' -Body $body
  ```

- MongoDB fetch:
  ```powershell
  Invoke-RestMethod -Uri 'http://localhost:3000/api/mongo'
  ```

## Notes

- The frontend uses a Vite proxy so requests to /api are forwarded to the backend.
- Make sure MongoDB is running locally or configure MONGO_URI in the backend environment file.
- The backend uses Gemini API credentials from the .env file.
