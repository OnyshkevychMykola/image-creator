# Image Creator

Generates marketing banners using the Google Gemini API (gemini-2.5-flash).

## Setup

### Backend

```bash
cd backend
cp .env.example .env
# Add your GEMINI_API_KEY to .env
npm install
npm run dev
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on http://localhost:5173 and proxies `/api` to `http://localhost:3001`.

## Usage

1. Upload a logo (PNG or SVG)
2. Enter one headline per line — each line produces a separate banner
3. Select the output language
4. Click **Generate**

Each banner is 1280×900px. You can download them individually.
