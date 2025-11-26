# ATM UI (React + TypeScript + Vite + Chakra UI)

A small ATM-style front end with login, dashboard, withdraw/deposit flows, and a result screen. State is managed with Zustand (persisted auth), Chakra UI handles layout, and Vite powers dev/build.

## Stack
- React 18 + TypeScript, Vite
- Chakra UI for components/theme
- Zustand (with persist) for app state
- React Router v6 for navigation
- Vitest + Testing Library for tests
- Docker: multi-stage build (Node 20 → nginx) for a single runnable image

## Getting started
```bash
# one-command bring-up (run from project root):
docker compose up --build
```

## Environment
- `VITE_API_URL` (optional): base URL for the backend API. Defaults to `http://localhost:8080/api/v1`.

## Backend wiring
The UI expects a JSON API with bearer-token auth:
- `POST /auth/login` body: `{ cardNumber, pin }` → `{ accessToken, tokenType, expiresInSeconds, customerId, customerName }`
- `GET /account` (Authorization: `Bearer <token>`) → `AccountSnapshot`
- `POST /account/deposit` body: `{ amount }` → updated `AccountSnapshot`
- `POST /account/withdraw` body: `{ amount }` → updated `AccountSnapshot`

`AccountSnapshot` fields used by the UI:
```ts
{
  customerId: string;
  customerName: string;
  balance: number;
  dailyLimit: number;
  withdrawnToday: number;
  remainingDailyLimit: number; // UI falls back to dailyLimit - withdrawnToday if missing
}
```
Errors: the HTTP layer throws with `status` and optional `code`; the store maps these to user-friendly messages (handles 401/403 session expiry, 423/LOCKED, 409 conflicts, and network failures).

## App flow
- `/login`: enter card + PIN. On success, token is stored and account is fetched.
- Login also handles locked accounts: a 423/`LOCKED` response sets an `auth.locked` flag and shows “Account locked”.
- Protected routes (`/`, `/withdraw`, `/deposit`, `/result`) redirect to `/login` when unauthenticated.
- Dashboard shows balance, daily limit used/remaining, and actions.
- Withdraw/Deposit validate input and call store actions; on success they set `lastResult` and route to `/result`.
- Result shows the last operation summary; “Back to Home” clears it.

## State
- `src/store/useStore.ts` holds `auth`, `account`, and `lastResult` plus actions (`login`, `loadAccount`, `deposit`, `withdraw`, `logout`, `clearResult`). Auth is persisted to localStorage (key `atm-ui-store`) without persisting transient errors.

## Tests
- `src/store/useStore.test.ts` mocks services to cover login success/failure, deposit/withdraw updates, loadAccount success/unauthorized, logout, and clearResult. Run with `npx vitest run`.

## Docker
- Build: `docker build -t atm-ui .` (override API host if needed: `--build-arg VITE_API_URL=http://localhost:8080/api/v1`)
- Run: `docker run -p 3000:80 atm-ui` (map container port 80 to a free host port; avoid 8080 if your backend uses it)
