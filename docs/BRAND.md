# Brand — ทำแทน (Thamthaen)

> แหล่งอ้างอิงหลักเรื่องชื่อและการวางตำแหน่ง (อัปเดต 6 ธ.ค. 2569 / 2026-12-06)

| หัวข้อ | ค่า |
|---|---|
| ชื่อ (ไทย) | **ทำแทน** |
| ชื่อ (Latin) | **Thamthaen** |
| Tagline | ทำแทน — ผู้ช่วยใน LINE ที่คิด เลือก และจัดให้คุณ |
| กลุ่มเป้าหมาย | คนไทยทั่วไปที่ใช้ LINE และต้องการตัวช่วยเลือกของขวัญ |
| น้ำเสียงผู้ช่วย | สุภาพ ลงท้าย "ครับ" |
| ชื่อเดิม | OpenThaiAi / OpenThai AI / Openthai.ai (เลิกใช้ใน UI แล้ว) |

## ใช้ชื่อไหนที่ไหน
- ข้อความภาษาไทยใน UI → **ทำแทน**
- ข้อความภาษาอังกฤษ, meta tags, `<title>`, manifest, OpenAPI title, README → **Thamthaen**
  (ใส่ "ทำแทน" คู่กันได้)

## สิ่งที่ตั้งใจ "ไม่" เปลี่ยน (เพื่อไม่ให้ระบบพัง)
- ชื่อ repo `openthai-ai`, ชื่อโปรเจกต์ Vercel, production URL `openthai-ai.vercel.app`
- ชื่อ env var, ชื่อตาราง/คอลัมน์ใน DB, package name / import path, API routes
- LINE OA `@117rouni`
- HTTP header ภายใน เช่น `X-OpenThai-Signature`, User-Agent ของ webhook, class `OpenThaiClient`

## งานค้าง (follow-up)
- ยังไม่มีโดเมนใหม่ — สตริงโดเมนเดิม (`openthai-ai.com`, `www.openthai-ai.com`, `api.openthai-ai.com`,
  อีเมล `*@openthai-ai.com`, `*@Openthai.ai.com`, `DOMAIN_URL` default ใน `backend/server.js`,
  canonical/og:url ใน `frontend/index.html`, `landing/index.html`) ยังคงเดิม จนกว่าจะจดโดเมนใหม่
- แฮนเดิลโซเชียล (`twitter:site` = `@Openthai.ai`, TikTok `@Openthai.ai` ใน backlog) ยังไม่เปลี่ยน เพราะยังไม่ได้จดแฮนเดิลใหม่
- ตรวจเครื่องหมายการค้ากับกรมทรัพย์สินทางปัญญา (DIP) ก่อนประกาศชื่อสาธารณะ

## หลักการเนื้อหา
- ไม่อ้างตัวเลขผู้ใช้/รีวิว/คะแนน/ส่วนแบ่งตลาดที่ยืนยันไม่ได้
- ไม่อ้างสรรพคุณทางการแพทย์ ไม่สัญญาผลลัพธ์หรือกำไร
- ระบุว่าเนื้อหาสร้างด้วย AI เมื่อเผยแพร่
