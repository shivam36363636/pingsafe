# PingSafe V1

Privacy-first real-world communication layer powered by QR identities.

## Project Structure
- `/backend`: Node.js, Express, TypeScript, Supabase
- `/frontend`: Next.js 14, Tailwind, shadcn/ui

## Getting Started

1. **Database Setup**
   - Create a Supabase project.
   - Run the SQL migration found in `backend/src/db/migrations/001_initial.sql` in your Supabase SQL Editor.
   - Get your Supabase Project URL and Service Role Key.

2. **Backend Setup**
   ```bash
   cd backend
   npm install
   ```
   - Copy `.env.example` to `.env` and fill in your Supabase credentials and JWT secret.
   - Start the backend:
   ```bash
   npm run dev
   ```

3. **Frontend Setup**
   ```bash
   cd frontend
   npm install
   ```
   - Copy `.env.example` to `.env.local` (default API URL is `http://localhost:4000`).
   - Start the frontend:
   ```bash
   npm run dev
   ```

4. Open `http://localhost:3000` to see the landing page.
