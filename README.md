# Oh My Cost

เลขาส่วนตัวอ่านสลิปโอนเงินด้วย Gemini AI พร้อมแยก **เงินฝากคุณ (`deposit_to_me`)** และ **รายจ่ายเพื่อน (`friend_expense`)** อัตโนมัติ เก็บข้อมูลและรูปสลิปลง Supabase

## การตั้งค่า (Phase 1 + Phase 2)

1. คัดลอกไฟล์ตัวอย่าง environment:
   ```bash
   cp .env.example .env.local
   ```
2. ใส่คีย์ใน `.env.local`:
   - `GEMINI_API_KEY` จาก Google AI Studio
   - `SUPABASE_URL` และ `SUPABASE_SERVICE_ROLE_KEY` จาก Supabase Project Settings → API Keys
3. สร้าง Bucket ชื่อ `slips` (Public) ใน Supabase Storage
4. นำ SQL ใน [supabase/schema.sql](supabase/schema.sql) ไปรันใน Supabase SQL Editor
5. รันเซิร์ฟเวอร์พัฒนา:
   ```bash
   pnpm dev
   ```
6. เปิด [http://localhost:3000](http://localhost:3000)
