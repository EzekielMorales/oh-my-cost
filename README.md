<h1>
  <img src="public/images/mascot.png" width="40" align="absmiddle" alt="Oh My Cost" />
  Oh My Cost
</h1>

เลขาส่วนตัวอ่านสลิปโอนเงินด้วย **Gemini AI** พร้อมแยก **เงินฝากคุณ (`deposit_to_me`)** และ **รายจ่ายเพื่อน (`friend_expense`)** อัตโนมัติ เชื่อมต่อ **LINE OA** และจัดการรายการผ่าน **Dashboard** ที่ออกแบบให้ใช้งานง่ายทั้งบนมือถือและเดสก์ท็อป

---

## ฟีเจอร์หลัก

- **AI Slip Parser & Guard:** อ่านยอดเงิน, วันเวลา, ชื่อผู้โอน-ผู้รับ, ธนาคาร และจัดหมวดหมู่ด้วย Gemini (`gemini-3.5-flash-lite` พร้อม fallback `gemini-4-hydrogen`) พร้อมตัวคัดกรองรูปที่ไม่ใช่สลิป (`is_slip`)
- **แยกประเภทบัญชีอัตโนมัติ:** จับคู่ชื่อบัญชีและเลขท้าย 4 หลักจากตาราง `my_accounts` ใน Supabase เพื่อแยกระหว่าง **เงินฝากคุณ** กับ **รายจ่ายเพื่อน**
- **กันส่งสลิปซ้ำ (Duplicate Check):** ตรวจสอบ `วันที่ + เวลา + ยอดเงิน + ชื่อผู้รับ/ผู้โอน` ก่อนบันทึก ทั้งทางเว็บและ LINE ไม่บวกยอดเบิ้ลและไม่อัปโหลดรูปซ้ำลง Storage
- **Dashboard แบบ Mobile-First:**
  - การ์ดสรุปยอดสไตล์กระดาษสมุดติดเทป พร้อมแถบสัดส่วน `ฝาก vs จ่าย`
  - ตัวกรองวันที่แยก **ปี / เดือน / วัน** พร้อมปุ่มลัด **`วันนี้`** และ **`ล้าง`**
  - ค้นหาจากชื่อ, ธนาคาร, แคปชั่น, โน้ต และกรองตามหมวดหมู่
  - แตะเพื่อดูรูปสลิป, แก้ไขหมวดหมู่, สลับประเภท, เพิ่มบันทึกช่วยจำ (`memo`) หรือลบรายการ (ลบทั้ง DB และไฟล์รูปใน Storage)
  - ปุ่มลอย **สแกน / เพิ่มสลิป** สำหรับใช้งานมือเดียวบนมือถือ
- **Export CSV (Excel-Ready):** ส่งออกรายการที่กำลังกรองอยู่เป็นไฟล์ `.csv` พร้อม UTF-8 BOM (ภาษาไทยไม่เพี้ยน) และคงรูปแบบเลขบัญชีไม่ให้กลายเป็นเลขยกกำลัง
- **LINE OA Flex Message:** ตอบกลับสลิปด้วยการ์ดแจ้งเตือนพร้อม Mascot แยกตามประเภท และปุ่มเปิดดูรูปสลิป (ใช้ Reply API ฟรี ไม่หักโควตาข้อความรายเดือน)
- **Passcode Login (`/login`):** ป้องกันหน้าเว็บและ API หลังบ้านด้วยรหัสผ่าน `DASHBOARD_PASSWORD` และ `HttpOnly Cookie` (จดจำ 30 วัน) โดยไม่กระทบ LINE Webhook

---

## Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack), React 19, TypeScript
- **Styling:** Tailwind CSS v4, `lucide-react`, `IBM Plex Sans Thai`
- **AI:** `@google/genai` (Gemini API)
- **Database & Storage:** Supabase (PostgreSQL + Storage Bucket)
- **Messaging:** LINE Messaging API (Webhook + Reply Flex Message)

---

## การติดตั้งและเริ่มต้นใช้งาน

### 1. ติดตั้ง Dependencies และตั้งค่า Environment
```bash
pnpm install
cp .env.example .env.local
```

กำหนดค่าใน `.env.local` (และใน Vercel Environment Variables สำหรับ Production):

| ตัวแปร | คำอธิบาย | จำเป็น |
| --- | --- | --- |
| `GEMINI_API_KEY` | API Key จาก Google AI Studio | ใช่ |
| `SUPABASE_URL` | Project URL จาก Supabase | ใช่ |
| `SUPABASE_SERVICE_ROLE_KEY` | Service Role Key จาก Supabase | ใช่ |
| `SUPABASE_SLIPS_BUCKET` | ชื่อ Storage Bucket (ค่าเริ่มต้น `slips`) | แนะนำ |
| `LINE_CHANNEL_SECRET` | Channel Secret จาก LINE Developers | สำหรับ LINE |
| `LINE_CHANNEL_ACCESS_TOKEN` | Channel Access Token (long-lived) | สำหรับ LINE |
| `DASHBOARD_PASSWORD` | รหัสผ่านสำหรับหน้า `/login` (ไม่ใส่ = เปิดเข้าได้โดยตรง) | แนะนำ |
| `NEXT_PUBLIC_APP_URL` | URL เว็บแบบ `https://...` (ใช้แสดงรูป Mascot ในการ์ด LINE) | ตัวเลือก |

### 2. ตั้งค่า Supabase
1. สร้าง Storage Bucket ชื่อ **`slips`** (ตั้งเป็น Public)
2. เปิด **SQL Editor** แล้วนำโค้ดจาก [supabase/schema.sql](supabase/schema.sql) ไปวางและกด Run 1 ครั้ง

### 3. ตั้งค่า LINE OA Webhook
1. สร้าง Messaging API Channel ใน [LINE Developers Console](https://developers.line.biz/console/)
2. ตั้งค่า **Webhook URL** เป็น `https://<your-domain>/api/line/webhook` แล้วเปิด **Use webhook**
   - *(หากทดสอบบนเครื่อง ใช้ `ngrok` หรือ `cloudflared` tunnel ชี้มาที่พอร์ต `3000`)*
3. หากต้องการใช้ในกลุ่มแชทกับเพื่อน ให้เปิด **Allow account to join groups and multi-person chats** ใน [LINE Official Account Manager](https://manager.line.biz/)

### 4. รันเซิร์ฟเวอร์พัฒนา
```bash
pnpm dev
```
เปิด [http://localhost:3000](http://localhost:3000) (หากต้องการเปิดจากมือถือใน Wi-Fi เดียวกัน ใช้ `pnpm dev --hostname 0.0.0.0`)

---

## คำสั่งในแชท LINE OA

- **ส่งรูปสลิปโอนเงิน:** อ่านสลิปด้วย AI, ตรวจสลิปซ้ำ, แยกประเภท, บันทึก และตอบกลับเป็น Flex Card
- พิมพ์ **`สรุป`** หรือ **`ยอด`**: ดูยอดเงินฝากคุณ / รายจ่ายเพื่อน / คงเหลือสุทธิ
- พิมพ์ **`ล่าสุด`**: ดู 5 รายการล่าสุด
- พิมพ์ **`วิธีใช้`**: ดูคำแนะนำการใช้งาน

---

## Scripts

```bash
pnpm dev      # รันเซิร์ฟเวอร์พัฒนา
pnpm lint     # ตรวจสอบ ESLint
pnpm build    # สร้าง Production Build
```
