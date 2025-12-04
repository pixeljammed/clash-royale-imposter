# Imposter Game

## Setup

### Backend (Flask)

1. Open a terminal.
2. Navigate to the `backend` folder:
   ```bash
   cd backend
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Run the server:
   ```bash
   python app.py
   ```
   The server will start on `http://localhost:5000`.

### Frontend (React)

1. Open a new terminal.
2. Navigate to the `frontend` folder:
   ```bash
   cd frontend
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```
   The app will be available at `http://localhost:5173` (or similar).

## How to Play

1. Open the frontend URL.
2. Click "Create Room".
3. Copy the invite link and share it with friends (or open it in a new tab/incognito window to test).
4. Once everyone has joined, click "Start Game".
5. One person will see "IMPOSTER", everyone else sees "NOT IMPOSTER".
6. Click "End Game" to return to the lobby.