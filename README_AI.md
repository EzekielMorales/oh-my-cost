# README_AI.md — Agent & Developer Reference for `oh-my-cost`

This file provides a concise technical map for AI coding agents and developers working on `oh-my-cost`.

## 1. Runtime & Framework Constraints
- **Framework:** Next.js `16.5.1` (App Router, Turbopack) with **Cache Components** enabled, React `19.3.1`, TypeScript `5`, Tailwind CSS `4.3.3`.
- **Important Next.js 16 / React 19 Rules:**
  - Follow `AGENTS.md`: check `node_modules/next/dist/docs/` before changing Next.js framework patterns.
  - **Cache Components (`cookies()`):** Any Server Component calling `cookies()` (e.g. `src/app/page.tsx`) must be wrapped in `<Suspense>` so prerendering does not fail.
  - **No `new Date()` in Client Render:** Do not call `new Date()` directly inside render/top-level `useMemo` in Client Components (triggers Next.js 16 prerender error). Call it only inside event handlers or `useEffect`.
  - **React 19 ESLint (`react-hooks/set-state-in-effect`):** Do not call a function that synchronously sets state directly inside `useEffect`; define an async `loadInitial()` inside `useEffect` and set state after `await`.
- **OS / Shell:** Developed on Windows PowerShell (`;` separator instead of `&&`), package manager `pnpm`.

---

## 2. Project File Map

### App Routes (`src/app/`)
- `src/app/page.tsx` — Server Component wrapping `DashboardAuthGate` in `<Suspense>`; redirects to `/login` if `DASHBOARD_PASSWORD` is set and session cookie is missing/invalid.
- `src/app/login/page.tsx` — Passcode login UI (`POST /api/auth/login`) with `FloatingBackground` and taped notebook card.
- `src/app/layout.tsx` & `src/app/globals.css` — Light theme (`#F8FAFC`), `IBM_Plex_Sans_Thai` + `Geist` fonts, `.notebook-paper*`, `.scotch-tape`, and `.animate-float-slow*` utilities.
- `src/app/favicon.ico`, `src/app/icon.png`, `src/app/apple-icon.png` — Mascot app icons.

### API Routes (`src/app/api/`)
- `src/app/api/auth/login/route.ts` — `POST`: verifies `DASHBOARD_PASSWORD`, sets `HttpOnly` `omc_session` cookie (30 days).
- `src/app/api/auth/logout/route.ts` — `POST`: clears `omc_session` cookie.
- `src/app/api/transactions/route.ts` — `GET` (list + summary) and `POST` (web slip upload via `processAndSaveSlip`). Protected by `requireDashboardAuth()`.
- `src/app/api/transactions/[id]/route.ts` — `PATCH` (`category`, `transaction_type`, `memo`) and `DELETE` (deletes DB row + Supabase Storage image). Protected by `requireDashboardAuth()`.
- `src/app/api/accounts/route.ts` — `GET`, `POST`, `DELETE` for `my_accounts`. Protected by `requireDashboardAuth()`.
- `src/app/api/parse-slip/route.ts` — Standalone slip parsing test endpoint.
- `src/app/api/line/webhook/route.ts` — `GET` health check & `POST` LINE Messaging API webhook (HMAC `x-line-signature` verified; **never** gated by dashboard cookie auth).

### UI Components (`src/components/`)
- `Dashboard.tsx` — Main client dashboard (summary bento cards, `DateFilterBar`, search/category/type filters, `Export CSV`, transaction list, mobile FAB & upload bottom sheet).
- `DateFilterBar.tsx` — Custom rounded popover dropdowns for Year / Month / Day + `วันนี้` + `ล้าง`.
- `SlipUploadPanel.tsx` — Drag-and-drop / Ctrl+V / file picker upload form.
- `TransactionDetailModal.tsx` — Mobile bottom sheet / desktop modal for slip image preview, category/type/memo edits, and delete.
- `AccountsModal.tsx` — Manage `my_accounts` (`label`, `account_name`, `account_suffix`).
- `PaypersMascot.tsx` — Renders `/images/mascot.png` and `SketchReceiptIllustration`.
- `DoodleIcons.tsx` — Hand-drawn monoline SVG icons (`DoodleMoneyStackIcon`, `DoodleReceiptIcon`, `DoodleDrawerIcon`, `DoodleBankBuildingIcon`, `DoodleFlyingPapersIcon`, `DoodleClockIcon`).
- `FloatingBackground.tsx` — Background layer for `/login` (`/images/receipt-left.png`, `/images/receipt-right.png`, `/images/thai-banknote.png`, SVG banknotes/coins).

### Core Libraries (`src/lib/`)
- `types.ts` — Shared TypeScript types (`TransactionRow`, `ParsedSlip`, `MyAccountRow`, `DashboardSummary`, `SLIP_CATEGORIES`).
- `auth.ts` — `DASHBOARD_PASSWORD` verification, HMAC-SHA256 session token (`omc_session`), `isAuthenticatedSession()`, `requireDashboardAuth()`.
- `slip-parser.ts` — Gemini API (`@google/genai` `interactions.create`) structured JSON slip parser (`SLIP_PARSER_MODELS = ["gemini-3.5-flash-lite", "gemini-4-hydrogen"]`) with strict `is_slip` boolean validation.
- `slip-processor.ts` — `isValidParsedSlip()`, `findDuplicateTransaction()`, `processAndSaveSlip()` (web), `processLineSlip()` (LINE), `computeTransactionSummary()`.
- `account-matcher.ts` — Classifies `deposit_to_me` vs `friend_expense` against `my_accounts` / env fallbacks.
- `supabase-admin.ts` — Server-side Supabase service-role client, account profile loader, Storage upload/delete (`slips` bucket).
- `line.ts` — LINE signature verification, image download, Reply API sender, `buildSlipFlexMessage()` (pastel header + deposit/expense mascot), text summary/recent/help builders.

### Database (`supabase/schema.sql`)
- `public.my_accounts` (`id`, `label`, `account_name`, `account_suffix`, `created_at`)
- `public.transactions` (`id`, `created_at`, `tx_date`, `tx_time`, `amount`, `transaction_type`, `category`, `sender_name`, `sender_bank`, `receiver_name`, `receiver_account`, `receiver_bank`, `memo`, `caption`, `confidence_note`, `matched_by`, `slip_image_path`, `slip_image_url`, `source`)

---

## 3. Verification Commands
```powershell
pnpm exec tsc --noEmit
pnpm lint
pnpm build
```
