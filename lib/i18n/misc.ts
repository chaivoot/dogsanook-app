// Misc pages + shared client components (claim, invite, pending, blocked,
// dashboard manage/consent sections, uploaders, buttons).
// Keys: dash.* (new) claim.* invite.* pending.* blocked.* misc.*
export const th: Record<string, string> = {
  // dashboard — training tab
  'dash.consult.title': 'ยังไม่เริ่มเรียนกับหมาสนุก? 🐕',
  'dash.consult.sub':
    'ระบบฝึก 10 เกม เล่นไปฝึกไป ไม่ดุ ไม่บังคับ — โทรปรึกษาการฝึกกับเราได้เลย',
  'dash.consult.label': 'โทรปรึกษาการฝึกน้องหมา',
  'dash.trackHeading': 'ระบบติดตามการเรียนสุนัข 10 เกม',
  'dash.otherMedia': 'รูป/วิดีโออื่นๆ',

  // dashboard — manage tab: referral
  'dash.ref.title': 'แนะนำเพื่อน · รับส่วนแบ่ง',
  'dash.ref.sub': 'เพื่อนสมัครผ่านลิงก์ของคุณแล้วซื้อบริการ — คุณได้ส่วนแบ่งรายได้',
  'dash.ref.create': 'สร้างลิงก์แนะนำเพื่อน',
  'dash.ref.terms': 'อ่านเงื่อนไข',
  'dash.ref.t1': 'ค่าเรียนฝึกหมา — ส่วนแบ่ง ',
  'dash.ref.t2': 'Pet Nutrition Coach — ส่วนแบ่ง ',
  'dash.ref.t3': 'เป็น flat rate ไม่มีขั้นบันได',
  'dash.ref.t4a': 'โอนส่วนแบ่งเมื่อ ',
  'dash.ref.t4b': 'การซื้อขายเสร็จสมบูรณ์',
  'dash.ref.t4c': ' (ชำระครบ ไม่มีการคืนเงิน)',
  'dash.ref.t5': 'ทางหมาสนุกขอสงวนสิทธิ์ในการเปลี่ยนแปลงเงื่อนไข',

  // dashboard — manage tab: owners + invites
  'dash.owners': 'เจ้าของน้อง',
  'dash.userFallback': 'ผู้ใช้',
  'dash.inviteCo': 'เชิญเจ้าของร่วม',
  'dash.inv.used': 'ใช้แล้ว',
  'dash.inv.times': 'ครั้ง',
  'dash.inv.expires': 'หมดอายุ',
  'dash.inv.revoke': 'ยกเลิกลิงก์',
  'dash.inv.none': 'ยังไม่มีลิงก์เชิญ — สร้างเพื่อให้คนอื่นสแกน/กดเข้าร่วมเป็นเจ้าของร่วม',
  'dash.inv.create': '+ สร้างลิงก์เชิญ (14 วัน)',

  // dashboard — manage tab: edit form
  'dash.field.breed': 'พันธุ์',
  'dash.field.notes': 'โน้ต',
  'dash.field.save': 'บันทึก',
  'dash.field.photo': 'รูปน้อง',
  'dash.dangerZone': 'โซนอันตราย',

  // dashboard — media consent
  'dash.mc.title': '📸 อนุญาตให้ครูบันทึกภาพ/วิดีโอ',
  'dash.mc.body1': 'ระหว่างฝึก ครูอยากถ่ายรูป/คลิปของ',
  'dash.mc.body2':
    'เพื่อบันทึกความคืบหน้าและส่งให้คุณดู กดยินยอมเพื่อให้ครูถ่ายและแชร์ให้คุณได้',
  'dash.mc.allow': 'ยินยอม ✓',

  // claim campaign page
  'claim.partner': 'ร่วมกับ',
  'claim.closed.title': 'แคมเปญนี้ปิดรับแล้ว',
  'claim.closed.body': 'ขอบคุณที่สนใจ ติดตามกิจกรรมหน้าได้ทาง LINE หมาสนุก',
  'claim.full.title': 'สิทธิ์เต็มแล้ว',
  'claim.full.body': 'แคมเปญนี้มีผู้รับสิทธิ์ครบแล้ว ติดตามรอบหน้าได้ทาง LINE หมาสนุก',
  'claim.login.body': 'เข้าสู่ระบบด้วย LINE เพื่อรับสิทธิ์ทดลองเรียนฟรี',
  'claim.login.sub': 'ใช้เวลาไม่ถึงนาที — หลังรับสิทธิ์ ครูจะติดต่อกลับเพื่อนัดวันเรียน',
  'claim.login.cta': 'รับสิทธิ์ด้วย LINE',
  'claim.form.intro': 'กรอกรายละเอียดน้องหมาเพื่อรับสิทธิ์ 🐶',
  'claim.form.name': 'ชื่อน้อง *',
  'claim.form.breed': 'พันธุ์',
  'claim.form.phone': 'เบอร์โทร',
  'claim.form.phone.ph': 'เบอร์โทรที่ครูติดต่อกลับได้',
  'claim.form.phone.hint': 'เราได้ชื่อ LINE ของคุณจากการเข้าสู่ระบบแล้ว · ขอเบอร์ไว้ติดต่อกลับ',
  'claim.form.love': 'อะไรที่คุณรักในตัวน้องที่สุด? 🥰 (ไม่บังคับ)',
  'claim.form.love.ph': 'เช่น ตอนวิ่งมาหา · ยิ้มทักทายทุกเช้า · ขี้อ้อนสุด ๆ',
  'claim.form.submit': 'ยืนยันรับสิทธิ์',
  'claim.success.title': 'รับสิทธิ์เรียบร้อย!',
  'claim.success.body': 'แสดงรหัสนี้กับครูตอนมาเรียน · ครูจะติดต่อกลับเพื่อนัดวัน',
  'claim.success.ref': 'รหัสอ้างอิง',
  'claim.success.pending':
    'บัญชีของคุณกำลังรอครูอนุมัติ เมื่ออนุมัติแล้วจะเข้าดูความคืบหน้าของน้องได้',

  // invite (co-owner) page
  'invite.invalid.title': 'ลิงก์คำเชิญนี้ใช้ไม่ได้แล้ว',
  'invite.invalid.body': 'อาจหมดอายุหรือถูกยกเลิก — ขอลิงก์ใหม่จากเจ้าของน้องได้เลย',
  'invite.guest.title.pre': 'คุณได้รับเชิญให้ดูแล ',
  'invite.guest.body': 'เข้าสู่ระบบด้วย LINE เพื่อรับคำเชิญเป็นเจ้าของร่วม',
  'invite.suspended.title': 'บัญชียังใช้งานไม่ได้',
  'invite.suspended.body': 'บัญชีของคุณถูกระงับ — ติดต่อแอดมินเพื่อขอความช่วยเหลือ',
  'invite.join.title.pre': 'เข้าร่วมดูแล ',
  'invite.join.body':
    'รับคำเชิญเพื่อเป็นเจ้าของร่วม — จะเห็นข้อมูลสุขภาพ โภชนาการ และการฝึกของน้องได้เต็มที่',
  'invite.invalidShort': 'ลิงก์นี้ใช้ไม่ได้แล้ว',
  'invite.accept.pending': 'กำลังเข้าร่วม…',
  'invite.accept.cta': 'รับคำเชิญ · เข้าร่วมเป็นเจ้าของร่วม',

  // pending-approval page
  'pending.title': 'รออนุมัติ',
  'pending.hi': 'สวัสดี',
  'pending.hiName.pre': ' คุณ',
  'pending.body':
    'บัญชีของคุณกำลังรอครูอนุมัติ เมื่ออนุมัติแล้วจะเข้าดูความคืบหน้าของน้องได้ทันที',
  'pending.whileTitle': 'ระหว่างรอ ทักครูได้เลย',
  'pending.whileBody':
    'แจ้งชื่อของคุณและชื่อน้องหมาให้ครูทาง LINE เพื่อให้ครูผูกน้องเข้ากับบัญชีของคุณได้ถูกต้อง',

  // blocked page
  'blocked.title': 'บัญชีถูกระงับการใช้งาน',
  'blocked.body': 'หากคิดว่าเป็นความผิดพลาด กรุณาติดต่อครูทาง LINE',

  // shared client components
  'misc.saving': 'กำลังบันทึก…',
  'misc.creating': 'กำลังสร้าง…',
  'misc.upload.label': '📷 อัปโหลดรูป/วิดีโอ',
  'misc.upload.tooBigPre': 'ไฟล์ใหญ่เกินไป',
  'misc.upload.max': 'สูงสุด',
  'misc.upload.tooBigTip': 'ลองถ่ายสั้นลง หรือถ่ายที่ 1080p',
  'misc.upload.failBig': 'อัปโหลดไม่สำเร็จ ลองใหม่ (ไฟล์อาจใหญ่เกินไป)',
  'misc.upload.noGame': '— ไม่ระบุเกม —',
  'misc.upload.caption.ph': 'คำบรรยาย (ไม่บังคับ) เช่น ครั้งที่ 3',
  'misc.upload.busy': 'กำลังอัปโหลด… อย่าปิดหน้านี้',
  'misc.upload.supportsVideo': 'รองรับคลิปวิดีโอด้วย',
  'misc.photo.imgOnly': 'เลือกไฟล์รูปภาพเท่านั้น',
  'misc.photo.tooBigPre': 'รูปใหญ่เกินไป',
  'misc.photo.fail': 'อัปโหลดไม่สำเร็จ ลองใหม่',
  'misc.photo.busy': 'กำลังอัปโหลด…',
  'misc.photo.done': '✓ เปลี่ยนรูปแล้ว',
  'misc.qr.hide': 'ซ่อน QR',
  'misc.qr.show': 'QR code',
  'misc.qr.download': 'ดาวน์โหลด PNG',
  'misc.delDog.q1': 'ลบน้อง ',
  'misc.delDog.q2': ' ออกจากระบบ?',
  'misc.delDog.q3':
    'ข้อมูลความคืบหน้า เช็คอิน และรูปทั้งหมดจะถูกลบด้วย และกู้คืนไม่ได้',
  'misc.delDog.btn': 'ลบน้องตัวนี้',
  'misc.md.h1': 'หัวข้อใหญ่',
  'misc.md.h2': 'หัวข้อรอง',
  'misc.md.bold': 'ตัวหนา',
  'misc.md.list': 'รายการ',
  'misc.md.sampleText': 'ข้อความ',
  'misc.md.previewLabel': 'ตัวอย่างที่ลูกค้าจะเห็น:',
};

export const en: Record<string, string> = {
  'dash.consult.title': "Haven't started training with Dogsanook yet? 🐕",
  'dash.consult.sub':
    '10-game training, play-based — no scolding, no force. Call us for training advice.',
  'dash.consult.label': 'Call for training advice',
  'dash.trackHeading': '10-game training tracker',
  'dash.otherMedia': 'Other photos/videos',

  'dash.ref.title': 'Refer a friend · earn a share',
  'dash.ref.sub':
    'When a friend signs up through your link and buys a service, you earn a share of the revenue.',
  'dash.ref.create': 'Create referral link',
  'dash.ref.terms': 'Read the terms',
  'dash.ref.t1': 'Dog training fee — share ',
  'dash.ref.t2': 'Pet Nutrition Coach — share ',
  'dash.ref.t3': 'Flat rate — no tiers',
  'dash.ref.t4a': 'Share is paid out when ',
  'dash.ref.t4b': 'the sale is complete',
  'dash.ref.t4c': ' (paid in full, no refunds)',
  'dash.ref.t5': 'Dogsanook reserves the right to change these terms.',

  'dash.owners': 'Owners',
  'dash.userFallback': 'User',
  'dash.inviteCo': 'Invite a co-owner',
  'dash.inv.used': 'Used',
  'dash.inv.times': 'times',
  'dash.inv.expires': 'expires',
  'dash.inv.revoke': 'Revoke link',
  'dash.inv.none':
    'No invite links yet — create one so others can scan/tap to join as a co-owner.',
  'dash.inv.create': '+ Create invite link (14 days)',

  'dash.field.breed': 'Breed',
  'dash.field.notes': 'Notes',
  'dash.field.save': 'Save',
  'dash.field.photo': 'Dog photo',
  'dash.dangerZone': 'Danger zone',

  'dash.mc.title': '📸 Allow the teacher to take photos/videos',
  'dash.mc.body1': 'During training, the teacher would like to take photos/clips of ',
  'dash.mc.body2':
    ' to record progress and share with you. Tap allow so the teacher can take and share them with you.',
  'dash.mc.allow': 'Allow ✓',

  'claim.partner': 'In partnership with',
  'claim.closed.title': 'This campaign has closed',
  'claim.closed.body':
    'Thanks for your interest — follow Dogsanook on LINE for upcoming events.',
  'claim.full.title': 'All spots taken',
  'claim.full.body':
    'This campaign is fully claimed — follow Dogsanook on LINE for the next round.',
  'claim.login.body': 'Sign in with LINE to claim your free trial lesson',
  'claim.login.sub':
    'Takes under a minute — after you claim, the teacher will contact you to schedule.',
  'claim.login.cta': 'Claim with LINE',
  'claim.form.intro': "Fill in your dog's details to claim 🐶",
  'claim.form.name': "Dog's name *",
  'claim.form.breed': 'Breed',
  'claim.form.phone': 'Phone',
  'claim.form.phone.ph': 'A phone number the teacher can reach you on',
  'claim.form.phone.hint':
    'We already have your LINE name from sign-in · we just need a number to call back.',
  'claim.form.love': 'What do you love most about your dog? 🥰 (optional)',
  'claim.form.love.ph': 'e.g. when they run to greet me · morning smiles · super cuddly',
  'claim.form.submit': 'Confirm claim',
  'claim.success.title': 'Claimed successfully!',
  'claim.success.body':
    'Show this code to the teacher at your lesson · they will contact you to schedule.',
  'claim.success.ref': 'Reference code',
  'claim.success.pending':
    "Your account is awaiting the teacher's approval. Once approved, you can view your dog's progress.",

  'invite.invalid.title': 'This invite link is no longer valid',
  'invite.invalid.body':
    "It may have expired or been revoked — ask the dog's owner for a new link.",
  'invite.guest.title.pre': "You've been invited to care for ",
  'invite.guest.body': 'Sign in with LINE to accept the co-owner invite',
  'invite.suspended.title': 'Account not active yet',
  'invite.suspended.body': 'Your account is suspended — contact the admin for help',
  'invite.join.title.pre': 'Join in caring for ',
  'invite.join.body':
    "Accept to become a co-owner — you'll get full access to the dog's health, nutrition and training.",
  'invite.invalidShort': 'This link is no longer valid',
  'invite.accept.pending': 'Joining…',
  'invite.accept.cta': 'Accept · join as a co-owner',

  'pending.title': 'Awaiting approval',
  'pending.hi': 'Hi',
  'pending.hiName.pre': ' ',
  'pending.body':
    "Your account is awaiting the teacher's approval. Once approved, you can view your dog's progress right away.",
  'pending.whileTitle': 'While you wait, message the teacher',
  'pending.whileBody':
    "Send your name and your dog's name to the teacher on LINE so they can link your dog to your account correctly.",

  'blocked.title': 'Account suspended',
  'blocked.body': 'If you think this is a mistake, please contact the teacher on LINE',

  'misc.saving': 'Saving…',
  'misc.creating': 'Creating…',
  'misc.upload.label': '📷 Upload photo/video',
  'misc.upload.tooBigPre': 'File too large',
  'misc.upload.max': 'max',
  'misc.upload.tooBigTip': 'try a shorter clip or record at 1080p',
  'misc.upload.failBig': 'Upload failed, try again (the file may be too large)',
  'misc.upload.noGame': '— no game —',
  'misc.upload.caption.ph': 'Caption (optional) e.g. attempt 3',
  'misc.upload.busy': "Uploading… don't close this page",
  'misc.upload.supportsVideo': 'video clips supported too',
  'misc.photo.imgOnly': 'Please choose an image file only',
  'misc.photo.tooBigPre': 'Image too large',
  'misc.photo.fail': 'Upload failed, try again',
  'misc.photo.busy': 'Uploading…',
  'misc.photo.done': '✓ Photo updated',
  'misc.qr.hide': 'Hide QR',
  'misc.qr.show': 'QR code',
  'misc.qr.download': 'Download PNG',
  'misc.delDog.q1': 'Remove ',
  'misc.delDog.q2': ' from the system?',
  'misc.delDog.q3':
    'All progress, check-ins and photos will be deleted too, and cannot be recovered.',
  'misc.delDog.btn': 'Delete this dog',
  'misc.md.h1': 'Heading',
  'misc.md.h2': 'Subheading',
  'misc.md.bold': 'Bold',
  'misc.md.list': 'List',
  'misc.md.sampleText': 'text',
  'misc.md.previewLabel': 'Preview (what the customer sees):',
};
