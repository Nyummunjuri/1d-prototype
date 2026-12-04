# Asset Studio v3 — บันทึกการแก้ import contract

บันทึกรอบ AS-01–05 ณ เวลานั้น; รอบต่อมาเพิ่ม AS-06–AS-11 แล้ว ดู [สถานะล่าสุด](REVIEW-WORKFLOW-2026-12-04.md) สำหรับขอบเขตและวิธีใช้

แก้และ save ทับ `asset-studio-v3.html` ตัวกลางตามคำสั่งผู้ใช้ วันที่ 2026-12-04
ไม่ได้คัดลอก Studio เข้าเกม ไม่เปลี่ยน runtime/หน้าตา/กติกาของ Alpaca Go และยังไม่ทำภาพ Treat

## สิ่งที่แก้

| รายการ | ผลที่ได้ |
|---|---|
| AS-01 | รับ/เก็บ Preserve canvas, scale, anchor และ 9-slice จาก ZIP; game-export ตั้ง Preserve canvas true เมื่อไม่ได้ระบุ; explicit false และค่า backup เดิมยังคงอยู่ |
| AS-02 | รับ parentId/parent + kind + label แบบ explicit; แปลง stable ID เป็น session key; ไม่เปลี่ยน ID; คง filename inference เดิม และเพิ่ม `__part` |
| AS-03 | Texture เก็บ alpha, role, colorSpace; HTML เรียก `__MODELS.renderTexture()` รวมกรณีไม่มีโมเดล; หน้า review/prompt แจ้ง data texture และการ generate ขอรับทราบผลต่อ material |
| AS-04 | ตรวจ ID ซ้ำข้ามหมวด, ไฟล์หาย, JSON/fields/path ผิด, parent ผิด และภาพอ่านไม่ได้ก่อนแทน session; หน้า Open แสดงรายงาน error; export ปฏิเสธ manifest key ชนกัน |
| AS-05 | โมเดลที่มีเพียง warning มีปุ่ม Acknowledge warnings & approve และส่งออกได้; error ยังคงบล็อก |

`pack.json` เพิ่มข้อมูลชิ้นภาพสำหรับเปิด ZIP กลับ โดย `assets/manifest.json` ของเกมยังเป็น key → relative path แบบเดิม ส่วน `.studio` เก็บ metadata ใหม่พร้อม versions/approval ได้ใน schema v3 เดิม

ปรับ `GAME-EXPORT-SPEC.md`, prompt ในตัว Studio และเอกสาร Alpaca ให้ตรงกันแล้ว สกิลเดิมยังติดตั้งที่ `C:\Users\User\.codex\skills\asset-ready-prototype\SKILL.md`; patch นี้ไม่ต้องติดตั้งสกิลใหม่

## ตรวจจริง

รันจาก `C:\Users\User\Documents\1DPrototype\D3-Alpaca go`:

```powershell
node tools/audit-studio-contract.mjs
node tests/studio-v3.mjs
```

ทั้งสองคำสั่งผ่านบน Edge headless โปรไฟล์แยก ไม่แตะ browser/session ของ AX และไม่เรียกบริการ generate ภาพ

- Metadata/parent/label ผ่าน ZIP → export → reopen และ `.studio` → reopen
- ภาพ fixture คง canvas, padding และ alpha ตรงทุก pixel; RGB ยอมให้ต่างได้ไม่เกิน 1/255 จาก canvas premultiplied-alpha rounding ไม่ใช่การรับรอง byte-identical ของไฟล์ PNG
- ZIP ผิด 9 กรณีถูกปฏิเสธและ session เดิมยังอยู่; ตรวจ error report ผ่าน drop handler จริง
- Legacy flat pack, exported child ที่ไม่มี parent ใน ZIP และ backup Alpaca เดิม 212 ชิ้นเปิดได้
- HTML texture-only hook และ demo ที่มี 9 ชิ้นพร้อม frames/parts ผ่าน
- ใช้ GLB จริง สร้าง size warning ด้วย reference bounds เพื่อแยกทดสอบ warning; กดอนุมัติและได้ GLB ใน ZIP; missing required node ไม่มีปุ่มอนุมัติ
- Export ที่ภาพกับโมเดลมี ID เดียวกันถูกปฏิเสธ
- แพ็ก Alpaca จริงเปิดครบ 212 images/textures, 3 models/12 views, 6 screenshots; export/import coin ผ่าน staging พร้อม backup, manifest merge และ path/size checks
- Hash runtime เกม 340 ไฟล์ตรงก่อน/หลังการทดสอบ

หลักฐาน: `D3-Alpaca go/output/verification/studio-contract-audit/findings.json`, `import-errors.png`, `model-warning-approved.png` และ `output/verification/studio-v3.json`

## ขอบเขตที่ยังเหลือ

- AS-06–AS-11 ยังไม่ได้ทำ: ตรวจ GLB/rig ลึก, 3D viewer, UV/material preview, usage slots, game adapter/receipt และ selective/merge reimport
- Frame/part รองรับ root + children หนึ่งระดับ; nested/cyclic groups จะรายงาน error
- Color space เป็น metadata; ไม่มีการแปลงสีหรือรับรองว่า AI repaint ใช้กับ shader ได้
- Reopen ZIP คืน metadata ของชิ้นภาพ; งานที่ต้องคง versions/pack layers/model approval ทั้งหมดใช้ `.studio`
- Selected child ที่ไม่ส่ง parent มาด้วยจะเปิดเป็นชิ้นอิสระและเก็บ `sourceParentId`; ยังไม่ merge เข้ากลุ่มใน session อื่นอัตโนมัติ
- Default scale ของ ZIP เดิมยังเป็น 1; ไม่เปลี่ยนขนาด export เดิมโดยเดาจากภาพ 2× ต้องระบุ scale เมื่อต้องการใช้

## สำรองและย้อนกลับ

สำเนาก่อนแก้: [backups/25691204-172937-import-contract-fix](backups/25691204-172937-import-contract-fix/) มี HTML, GAME-EXPORT-SPEC.md, README.md

ก่อนย้อนกลับให้ดาวน์โหลด `.studio` ของงานที่กำลังเปิด แล้วนำสามไฟล์จาก backup นี้มาทับชื่อเดิมในโฟลเดอร์ตัวกลาง และเปิด Studio ใหม่ ค่า metadata ที่เพิ่มเป็น optional จึงยังเปิด backup ในแอปรุ่นเก่าได้ แต่ถ้า save ด้วยรุ่นเก่าจะไม่รักษา fields ที่รุ่นนั้นไม่รู้จัก

- HTML ก่อนแก้ SHA-256: `fef1ec900f88650d0287a666e3bf978c02629d513c87c1d4a1580267fa776e4e`
- HTML หลังแก้ SHA-256: `f23c3c63e04f52497d395e1389edab812c596564bd2cfc4027efd911d7f5e44a`
- ไฟล์หลังแก้ 261,335 bytes; ไม่มี dependency เพิ่ม
