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

## การตั้งค่า LINE OA Webhook (Phase 3)

1. สร้าง Messaging API Channel ใน [LINE Developers Console](https://developers.line.biz/console/)
2. คัดลอก **Channel secret** และ **Channel access token (long-lived)** มาใส่ใน `.env.local`:
   - `LINE_CHANNEL_SECRET`
   - `LINE_CHANNEL_ACCESS_TOKEN`
3. ตั้งค่า **Webhook URL** ชี้ไปที่ `https://<your-domain>/api/line/webhook` (หากทดสอบบนเครื่อง ใช้ `ngrok` หรือ `cloudflared` tunnel ชี้มาที่พอร์ต `3000`) และเปิด **Use webhook**
4. คำสั่งที่รองรับในแชท LINE OA:
   - ส่งรูปสลิปโอนเงิน → อ่านสลิปด้วย AI, แยกประเภท, บันทึกเข้า Supabase และตอบกลับเป็น Flex Message
   - พิมพ์ `สรุป` หรือ `ยอด` → ดูยอดเงินฝากคุณ / รายจ่ายเพื่อน / คงเหลือสุทธิ
   - พิมพ์ `ล่าสุด` → ดู 5 รายการล่าสุด
   - พิมพ์ `วิธีใช้` → ดูคำแนะนำการใช้งาน
