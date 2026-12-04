# Asset Studio V.3 (ตัวกลาง ใช้ได้ทุกเกม)

เปิดไฟล์ `asset-studio-v3.html` ด้วย **Chrome หรือ Edge** (ดับเบิลคลิกได้เลย ไม่ต้องติดตั้ง)
ต้องมี `jszip.min.js` อยู่ข้างกัน

## แท็บ
1. **Style & Refs** – รูปอ้างอิงสไตล์ / กลุ่มตัวละคร / สกรีนช็อต
2. **Assets** – ชิ้นงาน 2D ของเกม เจนใหม่ / แก้ / รีวิว
3. **Pitch cover** – ภาพปก
4. **Pack** – การ์ดแบบหลายเลเยอร์: Brief → Whole → Cut → Clean → Assemble → Export
   ขนาดการ์ดตั้งเองได้ทุกแพ็ก · นำเข้ารายการจาก `packs.json` (ดู `packs.example.json`)
5. **Models** – เช็กไฟล์ `.glb` ก่อนส่งเข้าเกม (ชื่อชิ้นส่วน / clip / จำนวน triangle)

## เปิดเกมยังไง
- เกมไฟล์เดียว (.html ที่ทำตามกฎ asset-ready) → ลากไฟล์ใส่หน้า Open
- เกมหลายไฟล์ / 3D (เช่น Zoo Tram v2) → ให้ AI ฝั่งเกมทำ "export zip" ตาม prompt
  ในปุ่ม **Rules / Prompts → Export for Studio** แล้วลาก zip ใส่หน้า Open
- ทำแค่การ์ด IAP → เข้าแท็บ Pack ได้เลย ไม่ต้องเปิดเกม

## Prompt สำหรับสั่ง AI (ปุ่ม Rules / Prompts ในตัว tool)
- **New game** – เริ่มเกมใหม่ (2D / การ์ดหลายเลเยอร์ / 3D)
- **Existing game** – แปลงเกมที่มีอยู่ให้ Studio อ่านได้
- **Export for Studio** – ให้เกมหลายไฟล์ส่ง zip ออกมา
- **Play packs in the game** – ให้เกมเล่นการ์ดที่ export จากแท็บ Pack

## API key
- ใส่ที่ปุ่ม API key มุมขวาบน เก็บในเบราว์เซอร์เครื่องนี้เท่านั้น ไม่ถูกเขียนลงไฟล์ใด ๆ
- ไม่มี key ก็ใช้ได้ทุกขั้น: กด Copy prompt → เอาไปเจนที่อื่น → ลากรูปกลับมาใส่
- โมเดลรูปต้องรองรับพื้นหลังโปร่งใส (ค่าเริ่มต้น `gpt-image-2.6-sunburst`)

## ส่งกลับเข้าเกม
Export ได้ zip ที่มีโฟลเดอร์ `assets/` → ก๊อปทับ `assets/` ของเกม แล้วรวม key ใน `manifest.json`
รายละเอียดสำหรับ AI ฝั่งเกมอยู่ใน `GAME-EXPORT-SPEC.md`

ไฟล์งานสำรอง: Export → Download backup (.studio) เปิดกลับได้จากหน้า Open

## สกิล asset-ready-prototype
อยู่ในโฟลเดอร์ `skill/` วิธีติดตั้งสำหรับ AI อยู่ใน `INSTALL-SKILL.md`
แอป Claude: เพิ่มไฟล์ `asset-ready-prototype.skill` ที่ Settings → Skills
