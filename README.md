# SEA-Mate (Software Engineering Automation Mate)

SEA-Mate is a capstone-level web application that implements an AI-assisted requirements engineering workflow. It transforms user input into structured requirements and UML diagrams using a controlled, multi-step pipeline with strict traceability, versioning, and formalized review gates.

## Tech Stack
- **Frontend**: React.js (Vite), Tailwind CSS, Custom beautiful UI components
- **Backend API**: Python FastAPI
- **Database**: SQLite locally via SQLModel ORM (PostgreSQL-ready schema)
- **AI Integration**: OpenAI GPT Models
- **Visualization**: PlantUML string generation & public SVG server rendering

## Core Workflow Features
1. **Idea Ingestion**: Enter your system idea into a new project workspace.
2. **AI Clarifications**: The system generates context-aware questions to extract missing constraints and actors.
3. **Structured Generation**: AI formalizes the answers into an atomic, versioned document containing explicit identifiers (`FR-1`, `NFR-2`, etc.).
4. **Interactive Traceability**: Click any requirement ID in the Editor to leave targeted comments for discussion.
5. **Formal Gates**: Approve or Reject specific *versions* of the document.
6. **Architecture Visualization**: Automatically synthesize Use Case, Class, and Sequence PlantUML diagrams strictly bound to the requirement version.

## Setup Instructions

### 1. Prerequisites
- Python 3.10+
- Node.js 18+

### 2. Backend Setup
1. Open a terminal and navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Create and activate a Virtual Environment:
   ```bash
   python -m venv venv
   # On Windows:
   .\venv\Scripts\activate
   # On macOS/Linux:
   source venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Create a `.env` file in the `backend/` directory:
   ```env
   # ADD YOUR OPENAI API KEY HERE
   OPENAI_API_KEY="your-api-key-here"
   SECRET_KEY="super-secret-local-key"
   ```
5. Start the FastAPI server (database tables will automatically be created in `seamate.db`):
   ```bash
   uvicorn app.main:app --reload
   ```
   The API will be available at `http://localhost:8000`.

### 3. Frontend Setup
1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install Node dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
4. Open the application in your browser (usually `http://localhost:5173`).

---
**Note:** The backend APIs contain defensive mocking logic. If you do not provide a valid `OPENAI_API_KEY` in the `.env` file, the system will seamlessly fallback to static mocked responses for the Clarification Questions, Requirements generation, and UML creation so you can still navigate and test the UI without paid API credits.
