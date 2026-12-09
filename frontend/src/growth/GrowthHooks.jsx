import React from 'react';
import LiveSocialProof from './LiveSocialProof';
import StreakToast from './StreakToast';
import ExitIntentModal from './ExitIntentModal';

// รวม growth hooks ทั้งหมดไว้ที่เดียว — mount ในหน้าที่ traffic สูง
//   • WelcomeSpinWheel : หยุดเปิดอัตโนมัติบน / — ป๊อปอัปเต็มจอหลัง 1.5 วิ ทับปุ่ม
//     "เพิ่มเพื่อน LINE แล้วพิมพ์ 1212" ของผู้เข้าชมใหม่ (ประธาน 9 ธ.ค. ความสำคัญ 2)
//     ไฟล์ frontend/src/growth/WelcomeSpinWheel.jsx ยังอยู่ เปิดกลับได้โดย mount ที่นี่
//   • ExitIntentModal  : ตอนกำลังจะออก (1 ครั้ง/เซสชัน)
//   • StreakToast      : นับวันกลับมาใช้ + เครดิตโบนัส
//   • LiveSocialProof  : FOMO ป๊อปอัปสด
export default function GrowthHooks() {
  return (
    <>
      <ExitIntentModal />
      <StreakToast />
      <LiveSocialProof />
    </>
  );
}
