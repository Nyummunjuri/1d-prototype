# Layout Studio (จัดวางในมือถือ)

หน้าเว็บสำหรับจัดวางชิ้นส่วนที่ตัดจาก Asset Studio ด้วยมือ ใช้บนมือถือได้ (ใช้บนคอมก็ได้) แล้วส่ง **รูปไกด์ + ตำแหน่ง** กลับให้ AI

ลิงก์: `https://nyummunjuri.github.io/1d-prototype/tools/layout-studio/`
ลองเดโม: `…/tools/layout-studio/?l=demo`

## รอบการทำงาน
1. Asset Studio → Pack → ตัดเลเยอร์ (Cut) → เติมพื้นหลัง (Clean) → Export → **📱 Send to Layout**
2. ไฟล์ขึ้น GitHub ที่ `layouts/<ชื่อ>/source.zip` แล้วจะได้ลิงก์ + QR → สแกนด้วยมือถือ
3. ในมือถือ ชิ้นส่วนเริ่มที่ตำแหน่งเดิม → ลาก / สองนิ้วย่อขยายหมุน / สลับชั้น / ใส่แสงเงาและระยะ
4. **Send → Save to GitHub** → ผลไปอยู่ที่ `layouts/<ชื่อ>/result/`
5. บอก Claude หรือ Codex: “ใช้ layout ใน `layouts/<ชื่อ>/result/`” (รายละเอียดไฟล์ใน [LAYOUT-SPEC.md](LAYOUT-SPEC.md))

ไม่ใช้ GitHub ก็ได้: Asset Studio กด *Download zip instead* → ในมือถือ ☰ → Open แล้วเลือก zip · ส่งผลกลับด้วย Send → Share หรือ Everything (.zip)

## ความสามารถ
- **Layers**: ลากวาง, สองนิ้วย่อขยาย/หมุน (ไม่มีชิ้นที่เลือก = ซูมจอ), เลือกหลายชิ้น (⊞), จัดเรียง/เว้นระยะ, กลับซ้ายขวา/บนล่าง, ล็อก, ซ่อน, ลากเรียงชั้น, undo/redo, ↺ กลับตำแหน่งเดิม, ✂ แยกชิ้นที่ติดกันในเลเยอร์เดียวออกเป็นชิ้น ๆ, ✺ ก๊อปโปรยกระจาย, + Image เพิ่มรูปจากมือถือ
- **Light**: พรีเซ็ตเวลา (เช้า/เที่ยง/เย็น/กลางคืน), พระอาทิตย์ลากได้ + ลำแสง, แสงจุดหลายดวง, เลเยอร์เงา (เลือกสี/โหมดผสม), vignette, เงาตกตามทิศพระอาทิตย์ (บนพื้น/drop), contact shadow, rim light, เงาสะท้อนน้ำ
- **Depth**: atmospheric perspective (สีอากาศ/ความหนาแน่น/สีจืด), ระยะอัตโนมัติจากลำดับชั้นหรือความสูงบนจอ หรือตั้งเองทีละชิ้น, ชัดตื้น, เส้นขอบฟ้า + จุดลับตา + ย่อขนาดอัตโนมัติ, พรีวิว parallax (ลากนิ้วหรือเอียงมือถือ)
- **Guides**: สามส่วน, golden ratio, golden spiral (4 ทิศ), เส้นทแยง, กึ่งกลาง, กรอบ 9:16/16:9/1:1/4:3/3:4, safe area, แถบ HUD, snap
- **Check**: ขาวดำ, notan 2/3 โทน, ซิลูเอท, หยีตา (เบลอ), พลิกจอ, ภาพย่อมุมจอ, ภาพต้นฉบับซ้อน
- **Colour**: พาเลตต์, ดูดสีจากภาพ, สกัดพาเลตต์อัตโนมัติ, color grade (tint / gradient map)
- **Versions**: เซฟหลายแบบ, กดค้างเพื่อเทียบ, ส่งออกทุกเวอร์ชัน

งานเซฟในเครื่องอัตโนมัติ (IndexedDB) · token GitHub เก็บเฉพาะในเบราว์เซอร์ของเครื่องนั้น

## GitHub token (ครั้งแรกครั้งเดียวต่อเครื่อง)
github.com → Settings → Developer settings → Fine-grained tokens → เลือกเฉพาะ repo `1d-prototype` → Permissions: **Contents: Read and write**
ใส่ใน Asset Studio (หน้าต่าง Send to Layout → GitHub settings) และในมือถือ (Send → GitHub settings)

ไฟล์: `index.html` (ทั้ง tool), `jszip.min.js`, `qrcode.min.js` (MIT, Kazuhiko Arase)
