# Asset Studio v3 — 3D, texture และรอบส่งกลับเกม

เพิ่ม workflow ตาม AS-06 ถึง AS-11 ที่ตัวกลาง และบันทึกทับ `asset-studio-v3.html` เดิม วันที่ 2026-12-04
เกม Alpaca Go ต้นทางยังมี runtime 340 ไฟล์เหมือนก่อนแก้ การทดสอบ import/การโหลดจริงทำใน staging แยก

## เปิดใช้

เปิด `asset-studio-v3.html` ใหม่หรือ refresh tab เดิม เก็บ `studio-workflow.js`, `jszip.min.js` และ `vendor/` อยู่ตามโครงสร้างโฟลเดอร์ ไม่ต้องติดตั้ง Node/npm สำหรับใช้งาน

| งาน | ปุ่ม/วิธีใช้ | สิ่งที่ตรวจได้ |
|---|---|---|
| AS-06: ตรวจ GLB/rig | Models → Recheck file / rig; Model contract; Download validation report | Khronos glTF Validator, renderer decode, world bounds รวม transforms, parent, skin count, material binding, rig transforms/inverse bind matrices และ node ร่วมใน LOD |
| AS-07: ดูโมเดลจริง | Models → Open live 3D preview | Orbit/zoom, turntable, clip/pause/speed, skeleton, bounds, wireframe, reference/candidate เทียบขนาดเดียวกัน |
| AS-08: ตรวจ texture | Assets → เปิด texture → Texture / UV / protected regions | tile 3×3, alpha cutoff, UV overlay, material preview, bindings และลากกรอบที่ต้องรักษาไว้จาก original ตอน export |
| AS-09: ตรวจจุดใช้/แยก ID | Assets → Usage / split ID | อ่าน declared slots, เลือก slots ไป ID ใหม่, เก็บ pending binding plan; ID เดิมยังคง bindings เดิม |
| AS-10: รับผลจากเกม | Export → Game integration / receipts | เทียบ game/exportId/hash; แสดง imported/bound/loaded/fallback/failed แยกจาก approval; loaded ต้องมีหลักฐาน path/hash/screenshot |
| AS-11: ทำรอบใหม่ | Open → Merge game ZIP; Export → Selected / Changed images | ตาราง conflict, Keep เป็น default, Update source เก็บ versions/source history และให้ review ใหม่, ไม่ลบ ID ที่ไม่ส่งมา, progress/cancel, selected versions, hash delta และ backup dedup |

ฟีเจอร์ 3D ใช้ bundle ในเครื่องประมาณ 0.96 MB โหลดเมื่อเริ่มใช้เท่านั้น ไม่มีการโหลด dependency จาก CDN ไม่มีการส่งโมเดลขึ้นบริการภายนอกเพื่อ preview/validate

## ฝั่ง Alpaca Go

ทำในโฟลเดอร์ `D3-Alpaca go`:

```powershell
# ส่งเฉพาะภาพสองชิ้น ไม่ต้องสร้างแพ็กเต็ม 183 MB
npm run studio:export -- --ids feature_carrot_1,ui_coin --no-views

# ส่งเฉพาะ source ที่เปลี่ยนเทียบ report รอบก่อน
npm run studio:export -- --ids feature_carrot_1,ui_coin --no-views --baseline art/alpaca-go-studio-selection.report.json --out art/alpaca-go-delta.zip

# ตรวจแผนก่อนเขียน (คำสั่งเดิม)
npm run studio:import -- art/exported-assets.zip

# เขียนไฟล์พร้อม backup แล้วเปิดเกมตรวจการโหลด/บันทึกภาพก่อน-หลัง
npm run studio:import -- art/exported-assets.zip --apply --verify

# หรือตรวจ runtime จาก receipt ที่ได้ภายหลัง
npm run studio:verify -- output/studio-receipts/EXPORT-ID.json
```

คำสั่ง apply/verify ด้านบนเป็น workflow ให้ผู้ใช้รันเมื่อเลือกนำงานเข้าจริง รอบพัฒนานี้ไม่ได้ apply ภาพใหม่ลงเกมต้นทาง

`assets/studio-usage.json` เพิ่ม declared slots ของ `feature_carrot_1` ที่ตรวจจาก source เช่น Treat, Feed, Farm, FTUE และเมนูอื่น ไม่ได้อ้างว่าเป็นผล static analysis ครบทุก dynamic reference; `care.treat.prop` เป็นภาพ/การเคลื่อนไหวที่วาดในเกม จึงไม่แอบนับเป็นการใช้ PNG เดียวกัน

Adapter เดิมส่ง ID ภาพที่รู้จักกลับ path จริงใน `img/` พร้อม backup/merge manifest ส่วน ID ใหม่, Pack และ GLB ถูกเก็บและรายงาน `imported` จนกว่าจะผูก runtime จริง Binding plan เป็นข้อมูลส่งต่องาน ไม่ใช่การแก้ source อัตโนมัติทุกเกม

`--verify` ใช้ browser แยก ตรวจ request ที่เกมสร้างเองและ image decode พร้อมเทียบ hash ของไฟล์ runtime หลังแปลง ไม่ prefetch ไฟล์เพื่อสร้างผลว่าเกมใช้แล้ว หากหน้าเกมที่ทดสอบยังไม่เรียกชิ้นนั้น จะคง `bound` และบอกว่ายังไม่มีหลักฐานใน view นี้

## ผลทดสอบ

```powershell
node tools/audit-studio-contract.mjs
node tests/studio-v3.mjs
node tests/studio-workflow.mjs
```

- Contract เดิม AS-01–05 ยังผ่าน รวมไฟล์ `.studio` เก่า 212 ชิ้นและ metadata round-trip
- แพ็ก Alpaca จริงเปิดครบ 212 images/textures, 3 models/12 views, 6 screenshots; export/import staging ผ่าน
- GLB fixture ที่ valid: parent ผิดถูกบล็อก, declared byte length ผิดถูกปฏิเสธ, world bounds หลัง translation ถูกต้อง
- เปิด viewport/clip จริง ตรวจว่าตำแหน่งเปลี่ยนและ pause หยุด, overlay bounds/skeleton เปิดจริง; เทียบ old/new และบันทึกภาพ
- UV/material preview, tile preview และลาก protected region ผ่าน; pixel ในกรอบยังเป็น original ส่วนภายนอกเป็นภาพใหม่
- แยก Treat slot ไป ID ใหม่โดย Farm slot ยังอยู่ที่ original; binding plan ยัง pending
- Merge Cancel/Keep/Update ผ่าน: versions และ stable key คงเดิม, Update เคลียร์ approval และเก็บ source history; ยกเลิก import ไม่แทน session
- Receipt ต่าง export/hash และ loaded ที่ไม่มี evidence ถูกปฏิเสธ; coin ใน staging ผ่าน `bound` → `loaded` จากเกมจริง; unknown ID คง `imported`
- Selective export 2 IDs และ delta ที่ไม่มี source เปลี่ยนได้ 0 ชิ้น; selected export ไม่ติด versions ของชิ้นอื่น; Changed ใช้ current version แม้ยังมี approved version เก่า
- `.studio` deduplicate blobs ที่เหมือนกัน; file:// entry point เปิด validator/renderer decoder ได้โดยไม่ใช้ server/CDN
- Runtime ต้นทาง 340 ไฟล์ไม่เปลี่ยน

หลักฐานอยู่ใน `D3-Alpaca go/output/verification/studio-workflow/`: `result.json`, `3d-comparison.png`, `texture-tiles.png`, `texture-uv-protected.png`, `runtime-receipt.json` และภาพก่อน/หลังใน `staging/output/studio-receipts/`

## สิ่งที่พบและขอบเขต

ตัวตรวจ Khronos พบ **25 errors ใน `alpaca_lite.glb` ต้นฉบับที่ทดสอบ** เช่น `NON_REQUIRED_EXTENSION` และ `MESH_PRIMITIVE_ACCESSOR_UNALIGNED` แม้ Three.js จะ decode ได้ สิ่งนี้เป็นข้อค้นพบใหม่ ไม่ได้เกิดจากการแก้ไฟล์เกม Studio เก็บเป็น reference ให้ดูได้ แต่ candidate ที่ผิดสเปกจะไม่ผ่าน approval ไม่ซ่อม/แปลงโมเดลเดิมเงียบ ๆ

- File checks/preview ไม่รับรอง code animation, procedural fur, custom shader, collision หรือความรู้สึกในเกม ต้องมี game harness/playtest ของเกมนั้น การระบุ customValidator เป็นข้อกำหนดที่ยังต้องตรวจ ไม่รัน arbitrary code จาก ZIP
- Units/up/forward/pivot ไม่สามารถเดาจาก geometry ได้ จึงตรวจ declaration ใน `asset.extras.studio` และเตือนเมื่อยังไม่ยืนยัน
- Preview ใช้ PBR renderer ของ Studio; ไม่ใช่ภาพ render จาก engine เดิม Compression extensions ที่ต้องมี decoder เพิ่มจะรายงานว่า decode ไม่ได้
- UV/protected region รักษาตำแหน่งและพื้นที่ที่ระบุ ไม่ใช่เครื่องมือสร้าง UV, sculpt หรือ skinning; bitmap export ผ่าน canvas ไม่ใช่ workflow สำหรับ HDR/16-bit/data-texture ที่ต้องคงตัวเลขทุกบิต
- Merge เปลี่ยน source โดยผู้ใช้เลือก ไม่ merge เวอร์ชันของสอง `.studio` เข้าหากัน; missing IDs ไม่ถูกลบ และ `.studio` ยังเป็น full editable backup
- Changed images ใน Studio เปรียบเทียบเนื้อหา **ภาพ**; packs/models เลือก include แยกตามเดิม ส่วน game-export CLI รองรับ source hash delta ของภาพ/โมเดลที่เลือก
- Receipt ยืนยันเฉพาะ export และ view ที่ตรวจ ไม่ได้พิสูจน์ทุกหน้าจอหรือเปลี่ยน binding ของ ID ใหม่เอง

## โครงสร้างและย้อนกลับ

- `asset-studio-v3.html`: แอปเดิมและจุดเชื่อม workflow
- `studio-workflow.js`: UI/metadata/merge/receipt/region preservation
- `src/studio-3d.js`: ตัวตรวจและ viewer source
- `vendor/studio-3d.js`: bundle ที่ build แล้ว; มีไฟล์ license/notices ข้างกัน
- `build.mjs`, `package.json`, `package-lock.json`: rebuild แบบ pin dependencies; `npm ci` → `npm run build`

สำรองก่อนรอบนี้: [backups/25691204-174731-review-workflow](backups/25691204-174731-review-workflow/)
ก่อนย้อนกลับเก็บงานเป็น `.studio` แล้วนำ HTML/spec/README จาก backup มาทับไฟล์เดิมและเปิดใหม่ ไฟล์ JS/vendor ที่เพิ่มจะไม่ถูกเรียกโดย HTML รุ่นก่อน; ไม่จำเป็นต้องลบ ค่าใหม่เป็น optional แต่ save ด้วยรุ่นเก่าอาจทิ้ง fields ที่รุ่นนั้นไม่รู้จัก

แหล่ง implementation: [Khronos glTF Validator](https://github.com/KhronosGroup/glTF-Validator), [Three.js documentation](https://threejs.org/docs/). Versions ที่ pin: Three.js 0.187.0, gltf-validator 2.0.0-dev.3.10, esbuild 0.28.2
