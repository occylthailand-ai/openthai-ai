# Brand — ทำแทน (Thamthaen)

> แหล่งอ้างอิงหลักเรื่องชื่อและการวางตำแหน่ง (อัปเดต 7 ธ.ค. 2569 / 2026-12-07)

| หัวข้อ | ค่า |
|---|---|
| ชื่อ (ไทย) | **ทำแทน** |
| ชื่อ (Latin) | **Thamthaen** |
| ตัวย่อ | **TT** (ห้ามใช้ OTA / OTAI) |
| Tagline | ทำแทน — ผู้ช่วยใน LINE ที่คิด เลือก และจัดให้คุณ |
| กลุ่มเป้าหมาย | คนไทยทั่วไปที่ใช้ LINE และต้องการตัวช่วยเลือกของขวัญ |
| น้ำเสียงผู้ช่วย | สุภาพ ลงท้าย "ครับ" |
| ชื่อเดิม | OpenThaiAi (เดิม — เลิกใช้แล้วทั้งใน UI, เอกสาร และโค้ดคอมเมนต์) |

## ใช้ชื่อไหนที่ไหน
- ข้อความภาษาไทยใน UI → **ทำแทน**
- ข้อความภาษาอังกฤษ, meta tags, `<title>`, manifest, OpenAPI title, README → **Thamthaen**
  (ใส่ "ทำแทน" คู่กันได้)

## สิ่งที่ตั้งใจ "ไม่" เปลี่ยน (เพื่อไม่ให้ระบบพัง)
- ชื่อ repo `openthai-ai`, ชื่อโปรเจกต์ Vercel, production URL `openthai-ai.vercel.app` และโดเมนจริง (`openthai-ai.com` ฯลฯ)
- ชื่อ env var, ชื่อตาราง/คอลัมน์ใน DB, package name / import path, API routes (เช่น `/openthaiai`), logger names ใน Python
- LINE OA `@117rouni`
- ชื่อไฟล์/โฟลเดอร์เดิม (เช่น `OpenThaiAi-Website-index.html`, `from android mobile/openthai-*`, `ปรากฏการณ์-OpenThaiAi.md`, `docs/OpenThaiAi_Blueprint_P3.md`) เพราะมีลิงก์อ้างถึง
- ชื่อ Windows scheduled task `OpenThaiAI-AutoSync` ใน `openthai-sync/install-autosync.ps1` (เครื่องที่ติดตั้งแล้วอ้างชื่อนี้อยู่)
- รหัสเอกสาร `openthaiai-core-philosophy-v1` ใน `docs/ai-memory/` และ `n8n-workflows/load-core-philosophy.json` (n8n / memory id)
- สตริงโดเมน `openthaiai.com` ใน `.github/workflows/daily-healthcheck.yml` (ยังไม่ได้เป็นเจ้าของหรือเปลี่ยนโดเมน; ไซต์จริงคือ `openthai-ai.vercel.app`)
- ชื่อ CN ของใบรับรองใน `scripts/gen-certs.sh` และ fixture ของ xades-engine
- `OpenThaiGPT` / OpenThai (NECTEC) คือผลิตภัณฑ์ของผู้อื่น ไม่ใช่ของเรา

## Backward compatibility
- Webhook ส่ง header ใหม่ `X-Thamthaen-Signature` / `X-Thamthaen-Event` คู่กับ `X-OpenThai-*` เดิม (User-Agent ระบุทั้งสองชื่อ)
- SDK export `ThamthaenClient` และ alias `OpenThaiClient` (deprecated)

## งานค้าง (follow-up)
- ยังไม่มีโดเมนใหม่ — สตริงโดเมนเดิมคงไว้จนกว่าจะจดโดเมนใหม่
- ยังไม่ได้จดแฮนเดิลโซเชียลใหม่ (เอา `twitter:site` ปลอมออกแล้ว)
- ตรวจเครื่องหมายการค้ากับกรมทรัพย์สินทางปัญญา (DIP) ก่อนประกาศชื่อสาธารณะ

## หลักการเนื้อหา
- ไม่อ้างตัวเลขผู้ใช้/รีวิว/คะแนน/ส่วนแบ่งตลาดที่ยืนยันไม่ได้
- ไม่อ้างสรรพคุณทางการแพทย์ ไม่สัญญาผลลัพธ์หรือกำไร
- ระบุว่าเนื้อหาสร้างด้วย AI เมื่อเผยแพร่
