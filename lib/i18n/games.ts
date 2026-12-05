// Training / games UI strings. Keys are namespaced game.*
// Game names, guide markdown and other DB content stay Thai (data, not UI chrome).
export const th: Record<string, string> = {
  // guide links
  'game.guide.viewGame': 'ดูคู่มือเกม →',
  'game.guide.view': 'ดูคู่มือ →',

  // status labels
  'game.status.locked': 'ยังไม่ถึง · รอเรียน',
  'game.status.taught': 'สอนแล้ว',
  'game.status.canDo': 'น้องทำได้แล้ว',
  'game.status.ownerPracticed': 'เจ้าของฝึกเอง · {n} ครั้ง',

  // check-in controls
  'game.checkin.add': '+ เช็คอิน',
  'game.checkin.undo.aria': 'ลบเช็คอินล่าสุด',
  'game.addMedia': '📷 เพิ่มรูป/วิดีโอการฝึกของฉัน',

  // media / photos
  'game.photo.alt': 'รูปการฝึก',
  'game.delete': 'ลบ',
  'game.delete.photo.aria': 'ลบรูป',
  'game.gallery.empty':
    'ยังไม่มีรูปการฝึก · ครูจะอัปโหลดรูปให้ และคุณเพิ่มรูปของตัวเองในแต่ละเกมได้',
  'game.caption.fallback': 'การฝึก',
  'game.gallery.yours': '· ของคุณ',

  // legend
  'game.legend.taught': 'สอนแล้ว = ครูสอน',
  'game.legend.canDo': 'น้องทำได้แล้ว',
  'game.legend.ownerPracticed': 'เจ้าของฝึกเอง',

  // progress summary
  'game.progress.overall': 'ความคืบหน้าภาพรวม',
  'game.progress.caption': 'เกมที่น้องทำได้แล้ว {done} จาก {total} เกม',

  // game guide page
  'game.page.login': 'เข้าสู่ระบบ',
  'game.page.back': '← กลับ',
  'game.page.guideEmpty': 'ยังไม่มีเนื้อหาคู่มือสำหรับเกมนี้',
  'game.page.guideEmpty.staff': ' · เพิ่มได้ที่แผงครู → แท็บคู่มือ',
  'game.page.cta.title': 'อยากให้น้องเรียนกับครูหมาสนุกไหม? 🐕',
  'game.page.cta.sub': 'หัวใจอยู่ที่การสอนหน้างาน — เข้าสู่ระบบเพื่อติดตามพัฒนาการน้อง',
  'game.page.cta.login': 'เข้าสู่ระบบด้วย LINE',
};

export const en: Record<string, string> = {
  'game.guide.viewGame': 'View game guide →',
  'game.guide.view': 'View guide →',

  'game.status.locked': 'Not yet · waiting to learn',
  'game.status.taught': 'Taught',
  'game.status.canDo': 'Can do it',
  'game.status.ownerPracticed': 'Practiced by owner · {n} times',

  'game.checkin.add': '+ Check in',
  'game.checkin.undo.aria': 'Remove last check-in',
  'game.addMedia': '📷 Add my training photo/video',

  'game.photo.alt': 'Training photo',
  'game.delete': 'Delete',
  'game.delete.photo.aria': 'Delete photo',
  'game.gallery.empty':
    'No training photos yet · the teacher will upload photos, and you can add your own for each game',
  'game.caption.fallback': 'Training',
  'game.gallery.yours': '· yours',

  'game.legend.taught': 'Taught = by teacher',
  'game.legend.canDo': 'Can do it',
  'game.legend.ownerPracticed': 'Practiced by owner',

  'game.progress.overall': 'Overall progress',
  'game.progress.caption': 'Your dog can do {done} of {total} games',

  'game.page.login': 'Sign in',
  'game.page.back': '← Back',
  'game.page.guideEmpty': 'No guide content for this game yet',
  'game.page.guideEmpty.staff': ' · add it in the teacher panel → Guide tab',
  'game.page.cta.title': 'Want your dog to train with a Dogsanook teacher? 🐕',
  'game.page.cta.sub':
    "The heart of it is hands-on teaching — sign in to follow your dog's progress",
  'game.page.cta.login': 'Sign in with LINE',
};
