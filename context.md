# Project Context — Oh My Cost

## 1. Purpose & Domain
**Oh My Cost** is a personal Thai slip-tracking and shared-expense assistant.
- **Core use case:** A user and their friend send bank/PromptPay transfer slips via **LINE OA** (1-on-1 or group chat) or the **Web Dashboard**.
- **Classification logic:**
  - If the slip's receiver matches one of the owner's registered bank accounts (`my_accounts` name or 4-digit suffix), it is classified as **`deposit_to_me` (เงินฝากคุณ)**.
  - Otherwise, it is classified as **`friend_expense` (รายจ่ายเพื่อน)**.
  - Net balance = `totalDeposit - totalExpense`.

---

## 2. Design & UX Decisions
- **Aesthetic:** Bright, high-contrast, playful fintech style inspired by Paypers (`#F8FAFC` background, `#FFFFFF` cards, `#09090B` primary ink, sky-blue mascot wallet, lime-green & amber accents).
- **Taped Notebook Paper Cards:** Summary cards use ruled notebook lines, subtle diagonal paper-crease gradients, a pink margin line, folded bottom-right corners, and hand-torn translucent scotch tape (`.notebook-paper*`, `.scotch-tape`).
- **Hand-Drawn Doodle Icons:** Section and summary icons use custom monoline sketchy SVGs (`DoodleIcons.tsx`) in green, cobalt blue, and orange.
- **Mobile-First:**
  - Summary shows Net Balance full-width on top and Deposit/Expense side-by-side below.
  - Primary upload on mobile uses a bottom-right Floating Action Button opening a bottom sheet; tapping any transaction opens a thumb-friendly detail bottom sheet.
- **Background Separation:**
  - Dashboard (`/`) uses a clean 2-receipt floating background (`receipt-left.png`, `receipt-right.png`) so text stays uncluttered.
  - Login (`/login`) uses the richer `FloatingBackground` (larger receipts + sketchy Thai 1,000 THB banknotes & coins) plus `login-backdrop.png` behind the card.

---

## 3. AI, Validation & Anti-Spam Rules
- **Gemini Models:** `gemini-3.5-flash-lite` primary, `gemini-4-hydrogen` fallback via `@google/genai` (`ai.interactions.create` with strict JSON schema).
- **Non-Slip Guard (`is_slip`):** Gemini must set `is_slip = false` for non-slip photos, memes, chat screenshots, and dashboard screenshots (even if they show amounts/names), preventing accidental entries.
- **Duplicate Slip Guard (`findDuplicateTransaction`):** Checks `tx_date` + `amount` + `tx_time` + normalized `receiver_name` / `sender_name` before inserting.
  - On LINE, duplicates are rejected **before** uploading to Supabase Storage so Storage quota is not wasted.

---

## 4. LINE OA & Cost Optimization
- **Reply API Only:** All LINE responses (`buildSlipFlexMessage`, `สรุป`, `ล่าสุด`, `วิธีใช้`, duplicate/non-slip notices) use LINE **Reply API** (`replyToken`), which is **free and unlimited** and does not consume the 300/month Push Message free tier.
- **LINE Flex Card Design:** Pastel green header (`#E9FBE5`), `✅ บันทึกสำเร็จ`, pill badge (`↑ เงินฝากคุณ` / `↓ รายจ่ายเพื่อน`), and dynamic mascot image (`line-mascot-deposit.png` vs `line-mascot-expense.png`) when a public `https://` URL is available.

---

## 5. Security & Deployment
- **Dashboard Auth:** Protected by `DASHBOARD_PASSWORD` (set in `.env.local` or Vercel Production Environment Variables). Issues an HMAC-SHA256 signed `HttpOnly` cookie (`omc_session`, 30-day expiry).
- **API Protection:** `/api/transactions`, `/api/transactions/[id]`, and `/api/accounts` require a valid session cookie when `DASHBOARD_PASSWORD` is configured. `/api/line/webhook` remains open to LINE servers and is verified via `x-line-signature`.
- **Hosting:** Deployed on **Vercel** from `https://github.com/EzekielMorales/oh-my-cost.git` (`main` branch auto-deploy).
- **Database & Storage:** Supabase Free Plan (PostgreSQL `transactions` & `my_accounts`, Storage bucket `slips` organized by `YYYY-MM/`).
