# TSA Agentic App

This repository contains a full-stack AI chat application with a backend that exposes chat, weather, RAG, and MongoDB features, and a frontend chat UI that connects to the backend.

## Application Flow

1. The user opens the frontend chat interface.
2. The frontend sends the user message to the backend API at /api/chat.
3. The backend processes the request and can use MCP tools such as:
   - weather tool for live weather data
   - RAG tool for retrieving relevant knowledge from stored content
   - MongoDB for storing and fetching documents
   - PayPal payment tools for creating and capturing payment orders
4. The backend returns a response to the frontend.
5. The frontend displays the reply in the chat UI.

## PayPal Integration

The backend includes a gRPC-based PayPal integration that communicates with a NestJS payment microservice. The integration exposes two MCP tools:

### Available PayPal Tools

- **createPayPalOrder**: Initiates a payment order through the payment microservice
  - Inputs: `amount` (string), `currency` (string, default "USD"), `referenceId` (string)
  - Returns: payment order ID and PayPal approval URL
  
- **capturePayPalOrder**: Finalizes a payment order after user approval
  - Inputs: `paymentOrderId` (string), `paypalOrderId` (optional string)
  - Returns: capture confirmation from the payment service

### PayPal Setup

1. **Environment Configuration**: Set these in `backend/.env`:
   - `PAYMENT_SERVICE_URL`: gRPC endpoint for the payment microservice (default: `localhost:50061`)
   - `PAYPAL_RETURN_URL`: redirect URL after successful payment (default: `http://localhost:3000/payment/success`)
   - `PAYPAL_CANCEL_URL`: redirect URL if payment is cancelled (default: `http://localhost:3000/payment/cancel`)

2. **Payment Microservice**: Deploy a NestJS payment microservice that implements the gRPC contract defined in `backend/src/proto/payment.proto`. See the [freeCodeCamp tutorial](https://www.freecodecamp.org/news/how-to-implement-paypal-in-a-microservice-architecture-using-nestjs-grpc-and-docker/) for implementation details.

3. **Testing**: Once the payment microservice is running and `PAYMENT_SERVICE_URL` is configured, the PayPal tools will be available in your MCP chat interface.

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

- **PayPal payment tools** (via MCP interface):
  - Create a payment order:
    - Tool name: `createPayPalOrder`
    - Parameters: `amount: "50"`, `currency: "USD"`, `referenceId: "user-123"`
    - Expected response: payment order ID and PayPal approval URL
  
  - Capture a payment order:
    - Tool name: `capturePayPalOrder`
    - Parameters: `paymentOrderId: "{order-id-from-create}"`, `paypalOrderId: "{optional}"`
    - Expected response: capture confirmation

## Notes

- The frontend uses a Vite proxy so requests to /api are forwarded to the backend.
- Make sure MongoDB is running locally or configure MONGO_URI in the backend environment file.
- The backend uses Gemini API credentials from the .env file.
- PayPal integration requires a running NestJS payment microservice implementing the gRPC contract. See `backend/src/proto/payment.proto` for the service definition.
- PayPal tools will gracefully fail if the payment microservice is not reachable; check `PAYMENT_SERVICE_URL` in your environment configuration.
- For Docker-based deployment, use `docker-compose.yml` to orchestrate the MCP backend and payment microservice.

## GitHub Actions PR CI

This repository includes a GitHub Actions workflow for pull requests targeting `master`.

The workflow runs on PR events such as opened, reopened, synchronized, and ready_for_review. It performs:

- repository checkout
- Node.js setup (version 20)
- backend dependency install and type-check build
- frontend dependency install, build, and lint

To use it, push your feature branch and open a PR into `master`. The CI status appears on the PR.
