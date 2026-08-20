# Resume AI Chatbot

I'm creating an AI-powered assistant that can answer recruiter questions about my skills, projects, internship experience, and technical background in real time.

## Demo

![Architecture and demo flow](flow.png)

## Run locally

1. Enter the backend and activate the Python virtual environment (PowerShell):
   ```powershell
   cd backend
   .\venv\Scripts\Activate.ps1
   ```
2. Install dependencies:
   ```powershell
   python -m pip install -r requirements.txt
   ```
3. Start the API:
   ```powershell
   python -m uvicorn app.main:app --reload
   ```
4. In another terminal, start the React frontend:
   ```powershell
   cd ../frontend
   npm.cmd install
   npm.cmd run dev
   ```
5. Open `http://127.0.0.1:5173/`.

## API

- `POST /api/auth/sign-up/email` and `/sign-in/email` - Neon Auth
- `GET/POST /api/sessions` - persistent conversations
- `GET /api/sessions/{id}/messages` - stored chat history
- `POST /api/chat` - authenticated chat endpoint
- `GET /health/` - health check endpoint

## Notes

The React frontend lives in `frontend/`. `DB_URL` and `NEON_AUTH_URL` are loaded from `backend/.env`.
