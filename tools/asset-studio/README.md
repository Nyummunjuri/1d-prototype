# Asset Studio V.3 (ตัวกลาง ใช้ได้ทุกเกม)

เปิดไฟล์ `asset-studio-v3.html` ด้วย **Chrome หรือ Edge** (ดับเบิลคลิกได้เลย ไม่ต้องติดตั้ง)
เก็บโฟลเดอร์นี้ทั้งชุด: `jszip.min.js`, `studio-workflow.js` และ `vendor/` ต้องอยู่ข้าง HTML ตามเดิม ไม่ต้องรัน npm เพื่อใช้งาน (3D bundle โหลดเมื่อใช้ครั้งแรกจากไฟล์ในเครื่อง)

## แท็บ
1. **Style & Refs** – รูปอ้างอิงสไตล์ / กลุ่มตัวละคร / สกรีนช็อต
2. **Assets** – ชิ้นงาน 2D ของเกม เจนใหม่ / แก้ / รีวิว
3. **Pitch cover** – ภาพปก
4. **Pack** – การ์ดแบบหลายเลเยอร์: Brief → Whole → Cut → Clean → Assemble → Export
   ขนาดการ์ดตั้งเองได้ทุกแพ็ก · นำเข้ารายการจาก `packs.json` (ดู `packs.example.json`)
5. **Models** – เช็กไฟล์ `.glb` ก่อนส่งเข้าเกม (ชื่อชิ้นส่วน / clip / จำนวน triangle)

**📱 Send to Layout** (Pack → Export) – ส่งเลเยอร์ที่ตัดแล้วไปจัดวางเองในมือถือด้วย [Layout Studio](../layout-studio/) · ต้องมี `layout-bridge.js` และ `vendor/qrcode.min.js` อยู่ข้าง HTML · ตั้ง GitHub token ครั้งแรกในปุ่ม GitHub settings ของหน้าต่างนั้น (ไม่มี token ก็ดาวน์โหลด zip ไปเปิดในมือถือได้)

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

## แก้ไข 2026-12-04 — import contract

- ZIP เก็บ canvas/pivot/9-slice, frame/part และ texture alpha/role/color space ครบ; HTML เรียก `renderTexture()` แล้ว
- ตรวจ ID ซ้ำ ไฟล์หาย path/metadata และภาพเสียก่อนแทน session; หน้า Open แสดงรายการผิดพลาดค้างให้อ่าน
- โมเดลที่มีแค่ warning กดรับทราบและอนุมัติ export ได้; error ยังถูกบล็อก
- `pack.json` เก็บ metadata ของชิ้นภาพสำหรับเปิด ZIP กลับ; `.studio` เก็บงานครบพร้อม versions เหมือนเดิม
- Runtime manifest ยังเป็น key → relative path ตามเดิม ไม่ต้องเปลี่ยนเกมเพราะ patch นี้

สำรองก่อนแก้: `backups/25691204-172937-import-contract-fix/` (HTML, spec, README)
รายงานและวิธีย้อนกลับ: `IMPORT-CONTRACT-FIX-2026-12-04.md`

## สกิล asset-ready-prototype
อยู่ในโฟลเดอร์ `skill/` วิธีติดตั้งสำหรับ AI อยู่ใน `INSTALL-SKILL.md`
แอป Claude: เพิ่มไฟล์ `asset-ready-prototype.skill` ที่ Settings → Skills

## Review workflow — 2026-12-04

- **Models → Open live 3D preview**: หมุน/ซูม, turntable, เล่น clip/pause/speed, skeleton/bounds/wireframe และเทียบ reference/candidate; **Model contract** กำหนด parent, skin/material, rig และ LOD requirements
- **Assets → เปิดชิ้น texture → Texture / UV / protected regions**: tile/alpha preview, ผูก material/model, ดู UV และลากกรอบที่ต้องรักษาจากภาพเดิมเวลา export
- **Assets → Usage / split ID**: ตรวจจุดใช้ภาพและแยกเฉพาะ slots ไป ID ใหม่; ส่ง binding plan ให้ฝั่งเกม ไม่แก้เกมเอง
- **Open → Merge game ZIP into current work**: ดู conflicts ก่อนเลือก Keep หรือ Update source; เก็บ versions และ source history; Cancel ไม่เปลี่ยนงาน
- **Export → Changed images since last export**: เลือกภาพที่เนื้อหาเปลี่ยน; selected export ส่ง versions เฉพาะชิ้นที่เลือก; backup deduplicate ภาพซ้ำตาม hash
- **Export → Game integration / receipts**: นำเข้า receipt ของ export เดียวกัน ดู imported/bound/loaded/fallback/failed แยกจาก Studio approval

วิธีใช้/ผลทดสอบ/ขอบเขต: [REVIEW-WORKFLOW-2026-12-04.md](REVIEW-WORKFLOW-2026-12-04.md)
ผู้ดูแลแก้ `src/studio-3d.js` แล้วรัน `npm ci` และ `npm run build` เพื่อสร้าง `vendor/studio-3d.js`; ไม่ต้องติดตั้ง dependency ในโปรเจกต์เกม
