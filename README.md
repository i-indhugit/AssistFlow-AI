# AssistFlow AI

> Smarter Support, Faster Resolutions.

AssistFlow AI is a production-grade AI-powered Customer Support Assistant SaaS application. It utilizes Retrieval-Augmented Generation (RAG) to allow companies to upload their knowledge base (PDFs, DOCX, TXT documents) and provides an intelligent customer support interface. The AI answers questions strictly from the uploaded context, cites source documents, computes a confidence score, and escalates to a human support ticket system if confidence falls below a threshold.

---

## 1. System Architecture

```mermaid
graph TD
    subgraph Frontend [Next.js 15 App Router]
        LP[Landing & Pricing Pages]
        Auth[Auth: Login/Register]
        Dash[Dashboard & Metrics]
        KB[Knowledge Base Management]
        Chat[AI Chat Interface + Escalation]
        Anal[Analytics Charts]
    end

    subgraph Backend [FastAPI API Gateway]
        AuthMW[JWT Middleware]
        DocSvc[Document Upload & Parsing]
        RAG[RAG Pipeline Svc]
        VecSvc[FAISS Management]
        LLMSvc[Gemini API Integration]
        DbSvc[Postgres Core & Tickets]
    end

    subgraph Storage & Services
        DB[(PostgreSQL - Local Docker)]
        FAISS[(FAISS Index files on Disk)]
        Docs[(Local Document Storage)]
        Gemini[Gemini 2.5 Flash / Embeddings API]
    end

    %% Flow connections
    LP --> Auth
    Auth --> Dash
    KB -->|Uploads File| DocSvc
    DocSvc -->|Parse & Chunk| RAG
    RAG -->|Generate Embeddings| Gemini
    RAG -->|Save Embeddings| FAISS
    RAG -->|Store Document & Chunk Metadata| DB
    
    Chat -->|Query| RAG
    RAG -->|Embed Query| Gemini
    RAG -->|Vector Search| FAISS
    FAISS -->|Retrieve Chunks| RAG
    RAG -->|Generate Response| Gemini
    RAG -->|Log Activity & Chat History| DB
    
    %% Ticket flow
    RAG -->|Low Confidence Score| Chat
    Chat -->|Escalate| DbSvc
    DbSvc -->|Create Support Ticket| DB
```

---

## 2. Folder Structure

```
assistflow-ai/
├── docker-compose.yml
├── README.md
├── frontend/
│   ├── app/             # Page layouts, routing
│   ├── components/      # UI components (shadcn elements, buttons, sidebar)
│   ├── hooks/           # Custom react hooks (auth, query hooks)
│   ├── services/        # API services (axios instances, backend connections)
│   ├── lib/             # Helper libraries / utilities
│   ├── types/           # TS Interfaces & Types
│   ├── public/          # Static assets (logos, images)
│   └── styles/          # Styling files
├── backend/
    ├── api/             # FastAPI routers (auth, chat, documents, analytics)
    ├── auth/            # JWT validation utilities
    ├── database/        # DB connections and session configs
    ├── models/          # SQLAlchemy Database Models
    ├── schemas/         # Pydantic validation schemas
    ├── services/        # Business logic services (parsing, analytics helper)
    ├── rag/             # LangChain + FAISS + Gemini pipeline logic
    ├── utils/           # Helper scripts (password hashing, general utilities)
    ├── storage/         # Local file system storage for RAG assets
    │   ├── uploads/     # Target folder for original files
    │   ├── vectors/     # Target folder for FAISS indexes
    │   └── temp/        # Temporary extraction location
    ├── requirements.txt # Python packages
    ├── .env             # Active environment configuration
    └── main.py          # FastAPI application entry point
```

---

## 3. Installation & Setup Instructions

### Prerequisites
- Python 3.12+
- Node.js 18+ & npm
- Docker and Docker Compose

### Step 1: Docker PostgreSQL Setup
Run the following command at the root of the project to initialize the local PostgreSQL container:
```bash
docker compose up -d
```
Verify that the database is running on port `5432` and accepting connections.

### Step 2: Backend Setup
1. Open a terminal, navigate to the `backend` directory, and create a virtual environment:
   ```bash
   cd backend
   python -m venv venv
   ```
2. Activate the virtual environment:
   - On Windows (PowerShell):
     ```powershell
     .\venv\Scripts\Activate.ps1
     ```
   - On Linux/macOS:
     ```bash
     source venv/bin/activate
     ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Copy the environment template and fill in your keys:
   ```bash
   copy .env.example .env
   # Ensure you set GEMINI_API_KEY inside .env
   ```
5. Run the FastAPI development server:
   ```bash
   uvicorn main:app --reload
   ```

### Step 3: Frontend Setup
1. Open a new terminal, navigate to the `frontend` directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy the environment template:
   ```bash
   copy .env.example .env.local
   ```
4. Run the Next.js development server:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) to view the client.

---

## 4. Environment Variables Configuration

### Backend (`backend/.env`)
- `DATABASE_URL`: Connection URL for the PostgreSQL DB (`postgresql://assistflow:assistflow@localhost:5432/assistflow`).
- `JWT_SECRET_KEY`: Secret string used for encrypting user JWT authentications.
- `GEMINI_API_KEY`: API access key for Gemini LLM.
- `UPLOAD_DIR`: Path to save uploaded documents.
- `VECTOR_DIR`: Path to save FAISS vector indexes.

### Frontend (`frontend/.env.local`)
- `NEXT_PUBLIC_API_URL`: The backend FastAPI server url (default: `http://localhost:8000`).

---

## 5. Future Phases Roadmap
- **Phase 2**: Database schema implementation & connection configs.
- **Phase 3**: Authentication flows & middleware setup.
- **Phase 4**: Document upload handlers and parsers.
- **Phase 5**: RAG Pipeline using FAISS & Gemini API.
- **Phase 6**: ChatGPT-style client workspace.
- **Phase 7**: Analytics charts & dashboard metrics.
- **Phase 8**: Support Ticket management & escalation.
- **Phase 9**: Security hardening (sanitization, headers).
- **Phase 10**: Testing & final review.
