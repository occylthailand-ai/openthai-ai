import React from 'react';

// รวม growth hooks ทั้งหมดไว้ที่เดียว — mount ในหน้าที่ traffic สูง
//   • WelcomeSpinWheel : หยุดเปิดอัตโนมัติบน / — ป๊อปอัปเต็มจอหลัง 1.5 วิ ทับปุ่ม
//     "เพิ่มเพื่อน LINE แล้วพิมพ์ 1212" ของผู้เข้าชมใหม่ (ประธาน 9 ธ.ค. ความสำคัญ 2)
//     ไฟล์ frontend/src/growth/WelcomeSpinWheel.jsx ยังอยู่ เปิดกลับได้โดย mount ที่นี่
//   • ExitIntentModal  : หยุดเปิดบน / — ตัวจับเวลา 60 วิ (ทุกอุปกรณ์) และ mouse-leave
//     ทางบนบนเดสก์ท็อป เปิด overlay เต็มจอ z-index 9500 "เดี๋ยวก่อน! 🎁" ทับปุ่ม
//     "เพิ่มเพื่อน LINE แล้วพิมพ์ 1212" (แบบเดียวกับ WelcomeSpinWheel ใน #139)
//     ไฟล์ frontend/src/growth/ExitIntentModal.jsx ยังอยู่ เปิดกลับได้โดย mount ที่นี่
//   • StreakToast      : หยุดเปิดบน / — toast fixed มุมบนทับ header/เมนู (ประธาน 12 ธ.ค. item 19)
//     ไฟล์ frontend/src/growth/StreakToast.jsx ยังอยู่ เปิดกลับได้โดย mount ที่นี่
//   • LiveSocialProof  : หยุดเปิดบน / — toast มุมล่างซ้ายหลังโหลด 4 วิ แสดงชื่อ/เมือง
//     ที่แต่งขึ้น "{name} จาก {city} เพิ่งสร้างคอนเทนต์ …" + "กำลังใช้งานสด"
//     (social proof ที่ไม่ใช่ข้อมูลจริง) ไฟล์ frontend/src/growth/LiveSocialProof.jsx
//     ยังอยู่ เปิดกลับได้โดย mount ที่นี่
export default function GrowthHooks() {
  return (
    null
  );
}
