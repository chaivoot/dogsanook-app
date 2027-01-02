// LINE OA auto-reply admin UI strings. Keys namespaced chat.*
export const th: Record<string, string> = {
  'chat.tab': 'แชท LINE',
  'chat.notConfigured':
    'ยังไม่ได้ตั้งค่า LINE Messaging API / Anthropic key — ดูวิธีตั้งใน docs/line-ai-autoreply.md',
  'chat.settings': 'ตั้งค่า AI ตอบแชท',
  'chat.activeNow': 'AI ทำงานอยู่ตอนนี้',
  'chat.idleNow': 'AI พักอยู่ตอนนี้',
  'chat.masterSwitch': 'เปิดใช้ AI ตอบแชทอัตโนมัติ',
  'chat.startHour': 'เริ่มทำงาน (เวลาไทย)',
  'chat.endHour': 'หยุดทำงาน (เวลาไทย)',
  'chat.windowHint':
    'AI จะตอบเฉพาะในช่วงเวลานี้ (เช่น 00:00–10:00 ช่วงที่ไม่มีครูเฝ้า) นอกเวลานี้ครูตอบเองใน LINE OA ตามปกติ',
  'chat.delay': 'รอกี่นาทีก่อน AI ตอบ (นับจากลูกค้าพิมพ์)',
  'chat.persona': 'คำสั่ง/บุคลิก AI (ไม่บังคับ)',
  'chat.persona.ph':
    'เว้นว่าง = ใช้ข้อมูลร้านที่ตั้งไว้แล้ว (บริการ/ราคา/สไตล์) · พิมพ์เพิ่มเพื่อเสริมหรือแก้เฉพาะจุด',
  'chat.saving': 'กำลังบันทึก…',
  'chat.save': 'บันทึกการตั้งค่า',
  'chat.conversations': 'บทสนทนา',
  'chat.noneYet': 'ยังไม่มีข้อความเข้ามา',
  'chat.aiOff': 'ปิด AI',
  'chat.waiting': 'รอตอบ',
  'chat.turnAiOff': 'ปิด AI สำหรับคนนี้',
  'chat.turnAiOn': 'เปิด AI สำหรับคนนี้',
  'chat.handled': 'ฉันดูแลเอง (พัก AI)',
};

export const en: Record<string, string> = {
  'chat.tab': 'LINE chat',
  'chat.notConfigured':
    'LINE Messaging API / Anthropic key not set up yet — see docs/line-ai-autoreply.md',
  'chat.settings': 'AI auto-reply settings',
  'chat.activeNow': 'AI active now',
  'chat.idleNow': 'AI idle now',
  'chat.masterSwitch': 'Enable AI auto-reply',
  'chat.startHour': 'Active from (Bangkok time)',
  'chat.endHour': 'Active until (Bangkok time)',
  'chat.windowHint':
    'The AI only replies within this window (e.g. 00:00–10:00, when no staff are watching). Outside it, staff reply in the LINE OA app as usual.',
  'chat.delay': 'Wait this many minutes before the AI replies',
  'chat.persona': 'AI instructions / persona (optional)',
  'chat.persona.ph':
    'Blank = use the built-in shop info (services/prices/style) · add text here to extend or tweak it',
  'chat.saving': 'Saving…',
  'chat.save': 'Save settings',
  'chat.conversations': 'Conversations',
  'chat.noneYet': 'No messages yet',
  'chat.aiOff': 'AI off',
  'chat.waiting': 'waiting',
  'chat.turnAiOff': 'Turn AI off for this person',
  'chat.turnAiOn': 'Turn AI on for this person',
  'chat.handled': "I've got this (pause AI)",
};
