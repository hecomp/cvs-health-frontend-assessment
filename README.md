# CVS Health — Frontend (Vite + React Router)

A single‑page application that visualizes **Top Drugs** analytics. Built with **React Router (Framework Mode)**, **TypeScript**, **Tailwind CSS**, and **Recharts**. A simple **fake login** lets reviewers switch roles and scopes to see how the UI adapts and how requests are authorized by the API.

---

## Features

- 🔐 **Fake auth** (role: `admin` / `patient` / `physician`) persisted in `localStorage`
- 🧭 **TopNav** hidden on the Login page; when logged in, shows only **Analytics**
- 📊 **Analytics** page with filters (date range, limit), table, and bar chart
- ⚡ **Vite** dev server with **proxy to Go API** (zero CORS configuration)
- ♿ Clear **loading / error / empty** states
- 🧩 Type‑safe code with **TypeScript**

---

## Quick Start (Local Dev)

### 1) Start the Go API (Docker)
From the project root (where `docker-compose.yml` lives):
```bash
docker compose up --build
# optional: seed data
docker exec -i $(docker ps -qf name=_db_) psql -U app -d appdb < api/seed/seed.sql
# sanity check
curl -i http://localhost:8080/healthz
```

### 2) Run the frontend
From the **frontend** directory:
```bash
npm install
npm run dev
```
Open: **http://localhost:5173**

> The dev server proxies `/api/*` → `http://localhost:8080` so you can call the API with relative URLs (no CORS).

---

## Configuration

### Vite proxy (recommended)
`vite.config.ts`
```ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: "http://localhost:8080",   // Go API exposed from Docker
        changeOrigin: true,
        rewrite: (p) => p.replace(/^\/api/, ""),
      },
    },
  },
});
```

- Restart `npm run dev` after editing this file.
- The backend route remains `/analytics/top-drugs`; the proxy strips the `/api` prefix.

### Calling the API from React
```ts
// Example: GET /analytics/top-drugs
await fetch(`/api/analytics/top-drugs?from=2025-01-01&to=2025-12-31&limit=5`, {
  headers: {
    "X-Role": "admin",          // or "patient"/"physician"
    // "X-Patient-ID": "1",      // if role = patient
    // "X-Physician-ID": "1",    // if role = physician
  },
});
```

### No‑proxy alternative (requires CORS in Go)
If you’d rather call `http://localhost:8080` directly, enable CORS in the Go API and change the fetch URL to the absolute origin. The proxy approach above is simpler for dev.

---

## Routes & Auth

- `/` → **Login** (fake auth)
  - **admin** → full dataset
  - **patient** → requires Patient ID
  - **physician** → requires Physician ID
- `/analytics` → filters, table, bar chart (Recharts)

TopNav behavior:
- Hidden on **Login** (`/` or `/login`)
- When logged in, shows only **Analytics**, never **Login**

Auth state is persisted under key `auth:v1` in `localStorage`.

---

## Production

### Static build
```bash
npm run build
npm run preview   # optional local preview of /dist
```
Serve the `dist/` directory with any static host (S3+CloudFront, Netlify, Vercel, Nginx, etc.).

### Dockerized frontend (optional)
Two‑stage Dockerfile if you want a container image:

```dockerfile
# frontend/Dockerfile
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build  # outputs /app/dist

FROM nginx:1.27-alpine
COPY --from=build /app/dist /usr/share/nginx/html
# Optional: proxy /api to the Go service if both are in the same network
# COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
```

Example Nginx proxy (optional):
```nginx
server {
  listen 80;
  root /usr/share/nginx/html;
  index index.html;

  location /api/ {
    proxy_pass http://api:8080/;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $remote_addr;
  }

  location / {
    try_files $uri /index.html;
  }
}
```

---

## Troubleshooting

- **`GET http://localhost:5173/api/... 404`** → Vite proxy not applied. Ensure `vite.config.ts` matches above and **restart** `npm run dev`. Confirm the API is on `http://localhost:8080/healthz`.
- **CORS errors** → You called the API with an absolute URL without enabling CORS. Use the proxy or enable CORS in Go.
- **Empty chart** → The API returned `[]` (no data for filters/scope). The UI shows a “No data” empty state by design.
- **TopNav shows on Login** → Ensure the nav checks the route (`/` or `/login`) and hides when not logged in.

---

## Scripts

- `npm run dev` — Vite dev server (HMR) at `http://localhost:5173`
- `npm run build` — production build → `dist/`
- `npm run preview` — preview `dist/` locally

---

*Built for the CVS Health assessment using React Router, Vite, TypeScript, Tailwind, and Recharts.*

## Login Page
<img width="978" height="348" alt="Screenshot 2025-10-10 at 3 43 45 PM" src="https://github.com/user-attachments/assets/730d29ee-475b-45e8-bd2b-64642ae20bbf" />

<img width="1043" height="375" alt="Screenshot 2025-10-10 at 3 45 14 PM" src="https://github.com/user-attachments/assets/2dac3ede-60d1-4cc6-b73a-eec6230e1e04" />

## Top Drugs Analytics Page 
<img width="1046" height="874" alt="Screenshot 2025-10-10 at 3 46 04 PM" src="https://github.com/user-attachments/assets/ade92ec0-219b-4547-adec-d87d05af434e" />

<img width="1045" height="812" alt="Screenshot 2025-10-10 at 3 46 59 PM" src="https://github.com/user-attachments/assets/e0386eb5-2f8f-4ad8-b341-85ff5ee1129f" />

