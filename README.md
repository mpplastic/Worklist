# MP Factory Checklist — คู่มือติดตั้ง

## ไฟล์ในโฟลเดอร์นี้
- `index.html` → เว็บแอป (GitHub Pages)
- `Code.gs`    → Backend (Google Apps Script)

---

## ขั้นตอนที่ 1 — ตั้ง Google Apps Script

1. เปิด Google Sheet ใหม่ → ตั้งชื่อว่า "MP Factory Checklist"
2. เมนู Extensions → Apps Script
3. ลบโค้ดเดิมทั้งหมด วางโค้ดจาก `Code.gs` แทน
4. กด Save (Ctrl+S)
5. กด Deploy → New deployment
   - Type: **Web app**
   - Execute as: **Me**
   - Who has access: **Anyone**
6. กด Deploy → Copy URL ที่ได้

---

## ขั้นตอนที่ 2 — ใส่ URL ลงใน index.html

เปิด `index.html` หาบรรทัด:
```
const API_URL = "https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec";
```
เปลี่ยน `YOUR_SCRIPT_ID` เป็น URL จริงที่ได้จากขั้นตอนที่ 1

---

## ขั้นตอนที่ 3 — อัปขึ้น GitHub Pages

1. สร้าง GitHub repository ใหม่ (public) ชื่อ เช่น `mp-checklist`
2. อัป `index.html` เข้าไป
3. ไปที่ Settings → Pages → Branch: main → Save
4. รอ 2-3 นาที เว็บจะขึ้นที่:
   `https://YOUR_USERNAME.github.io/mp-checklist/`

---

## รหัสผ่านเริ่มต้น (เปลี่ยนได้ใน Code.gs)

| ชื่อผู้ใช้ | รหัสผ่าน   | Role              |
|------------|------------|-------------------|
| raan       | raan1234   | น้ารัญ + Pekey    |
| oy         | oy1234     | อ้อย              |
| joy        | joy1234    | จอย               |
| cut        | cut1234    | หัวหน้าทีมตัด     |
| admin      | admin9999  | Admin (ดูทุกคน)  |

---

## Google Sheet จะมี 2 sheet อัตโนมัติ

| Sheet          | เก็บอะไร                                              |
|----------------|-------------------------------------------------------|
| `TodayState`   | สถานะ tick ของวันนี้ (reset ได้โดย Admin)            |
| `ChecklistLog` | History ทุก tick พร้อม วันที่ เวลา ชื่อคน รายการ   |
