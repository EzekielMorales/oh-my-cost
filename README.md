# Oh My Cost

เลขาส่วนตัวอ่านสลิปโอนเงินด้วย Gemini AI พร้อมแยก **เงินฝากคุณ (`deposit_to_me`)** และ **รายจ่ายเพื่อน (`friend_expense`)** อัตโนมัติ

## Phase 1: ทดสอบตัวอ่านสลิป (Next.js + Gemini)

1. คัดลอกไฟล์ตัวอย่าง environment:
   ```bash
   cp .env.example .env.local
   ```
2. ใส่ `GEMINI_API_KEY` (คีย์ `AIza...` จาก Google AI Studio) และชื่อ/เลขท้ายบัญชีของคุณใน `.env.local`
3. รันเซิร์ฟเวอร์พัฒนา:
   ```bash
   pnpm dev
   ```
4. เปิด [http://localhost:3000](http://localhost:3000) แล้วลองอัปโหลดหรือ `Ctrl+V` วางรูปสลิปเพื่อทดสอบได้เลย
