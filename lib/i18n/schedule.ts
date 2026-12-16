// Trainer schedule / booking UI strings. Keys namespaced sched.*
export const th: Record<string, string> = {
  'sched.tab': 'ตารางฝึก',
  'sched.heading': 'ตารางการฝึก',
  'sched.trainer': 'ครูฝึก',
  'sched.selectTrainer': '— เลือกครูฝึก —',
  'sched.switchTrainer': 'เปลี่ยนครู',
  'sched.noTrainers': 'ยังไม่มีครูฝึก — ตั้งบทบาทผู้ใช้เป็น “ครู” ในแท็บผู้ใช้ก่อน',

  // Google connection
  'sched.google.connected': 'เชื่อม Google Calendar แล้ว',
  'sched.google.notConnected': 'ยังไม่ได้เชื่อม Google Calendar',
  'sched.google.connect': 'เชื่อม Google Calendar',
  'sched.google.reconnect': 'เชื่อมใหม่',
  'sched.google.disconnect': 'ยกเลิกการเชื่อม',
  'sched.google.connectedAs': 'เชื่อมด้วย',
  'sched.google.syncNote':
    'จองที่นี่แล้วจะไปโผล่ใน Google Calendar อัตโนมัติ และดึงนัดที่มีอยู่มากันชนเวลา',
  'sched.google.onlySelf':
    'ครูแต่ละคนต้องเชื่อมบัญชี Google ของตัวเอง (ล็อกอินด้วยบัญชีครูคนนั้นแล้วกดเชื่อม)',
  'sched.google.notConfigured':
    'ระบบยังไม่ได้ตั้งค่า Google (ต้องใส่ GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET)',

  // gc status banners
  'sched.gc.disconnected': 'ยกเลิกการเชื่อม Google แล้ว',
  'sched.gc.error': 'เชื่อม Google ไม่สำเร็จ ลองใหม่อีกครั้ง',
  'sched.gc.no_refresh':
    'ไม่ได้รับสิทธิ์แบบออฟไลน์ — กด “เชื่อมใหม่” แล้วกดอนุญาตทุกช่อง',
  'sched.gc.bad_state': 'เซสชันหมดอายุ ลองเชื่อมใหม่อีกครั้ง',

  // new booking form
  'sched.new': 'ลงนัดใหม่',
  'sched.dog': 'น้องหมา',
  'sched.noDog': '— ไม่ระบุน้อง —',
  'sched.date': 'วันที่',
  'sched.time': 'เวลา',
  'sched.duration': 'ระยะเวลา (นาที)',
  'sched.location': 'สถานที่ (ไม่บังคับ)',
  'sched.location.ph': 'เช่น สวนลุมฯ / ที่บ้านลูกค้า',
  'sched.note': 'โน้ต (ไม่บังคับ)',
  'sched.title': 'ชื่อรายการ (ไม่บังคับ)',
  'sched.title.ph': 'เว้นว่าง = ใช้ชื่อน้อง',
  'sched.create': 'ลงนัด',
  'sched.creating': 'กำลังลงนัด…',
  'sched.booked': 'ลงนัดเรียบร้อย',
  'sched.bookErr': 'ลงนัดไม่สำเร็จ — ลองใหม่ หรือเช็กว่ารัน migration ตารางฝึกแล้ว',

  // lists
  'sched.upcoming': 'นัดที่จะถึง',
  'sched.none': 'ยังไม่มีนัดในช่วงนี้',
  'sched.noneDay': 'วันนี้ยังไม่มีนัด',
  'sched.today': 'วันนี้',
  'sched.googleBusy': 'นัดอื่นใน Google (กันชนเวลา)',
  'sched.allDay': 'ทั้งวัน',
  'sched.syncedBadge': 'ซิงก์ Google ✓',

  // actions
  'sched.edit': 'แก้ไขนัด',
  'sched.complete': 'เสร็จแล้ว',
  'sched.noShow': 'ไม่มา',
  'sched.cancel': 'ยกเลิกนัด',
  'sched.delete': 'ลบ',
  'sched.reopen': 'กลับเป็นนัดปกติ',

  // status labels
  'sched.status.scheduled': 'นัดไว้',
  'sched.status.completed': 'เสร็จแล้ว',
  'sched.status.cancelled': 'ยกเลิกแล้ว',
  'sched.status.no_show': 'ไม่มา',

  // trainer settings
  'sched.settings': 'ตั้งค่าครูฝึก',
  'sched.bookable': 'เปิดรับจอง',
  'sched.slotMinutes': 'ความยาวคาบเริ่มต้น (นาที)',
  'sched.calendarId': 'Google Calendar ID (เว้นว่าง = primary)',
  'sched.save': 'บันทึก',
  'sched.saving': 'กำลังบันทึก…',

  // owner dashboard
  'sched.ownerUpcoming': 'นัดฝึกที่จะถึง',
  'sched.withTrainer': 'กับครู',
};

export const en: Record<string, string> = {
  'sched.tab': 'Schedule',
  'sched.heading': 'Training schedule',
  'sched.trainer': 'Trainer',
  'sched.selectTrainer': '— select a trainer —',
  'sched.switchTrainer': 'Switch trainer',
  'sched.noTrainers':
    'No trainers yet — set a user’s role to “Teacher” in the Users tab first',

  'sched.google.connected': 'Google Calendar connected',
  'sched.google.notConnected': 'Google Calendar not connected',
  'sched.google.connect': 'Connect Google Calendar',
  'sched.google.reconnect': 'Reconnect',
  'sched.google.disconnect': 'Disconnect',
  'sched.google.connectedAs': 'Connected as',
  'sched.google.syncNote':
    'Bookings made here appear in Google Calendar automatically, and existing events are pulled in to avoid clashes.',
  'sched.google.onlySelf':
    'Each trainer connects their own Google account (sign in as that trainer, then connect)',
  'sched.google.notConfigured':
    'Google is not set up yet (needs GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET)',

  'sched.gc.disconnected': 'Disconnected from Google',
  'sched.gc.error': 'Google connection failed, please try again',
  'sched.gc.no_refresh':
    'Didn’t get offline access — tap “Reconnect” and approve every prompt',
  'sched.gc.bad_state': 'Session expired, please connect again',

  'sched.new': 'New booking',
  'sched.dog': 'Dog',
  'sched.noDog': '— no dog —',
  'sched.date': 'Date',
  'sched.time': 'Time',
  'sched.duration': 'Duration (minutes)',
  'sched.location': 'Location (optional)',
  'sched.location.ph': 'e.g. Lumpini Park / client’s home',
  'sched.note': 'Note (optional)',
  'sched.title': 'Title (optional)',
  'sched.title.ph': 'Leave blank = use dog name',
  'sched.create': 'Book',
  'sched.creating': 'Booking…',
  'sched.booked': 'Booking created',
  'sched.bookErr': 'Booking failed — try again, or check the schedule migration has been run',

  'sched.upcoming': 'Upcoming sessions',
  'sched.none': 'No sessions in this range',
  'sched.noneDay': 'No sessions this day',
  'sched.today': 'Today',
  'sched.googleBusy': 'Other Google events (to avoid clashes)',
  'sched.allDay': 'All day',
  'sched.syncedBadge': 'Synced ✓',

  'sched.edit': 'Edit',
  'sched.complete': 'Done',
  'sched.noShow': 'No-show',
  'sched.cancel': 'Cancel booking',
  'sched.delete': 'Delete',
  'sched.reopen': 'Reset to scheduled',

  'sched.status.scheduled': 'Scheduled',
  'sched.status.completed': 'Completed',
  'sched.status.cancelled': 'Cancelled',
  'sched.status.no_show': 'No-show',

  'sched.settings': 'Trainer settings',
  'sched.bookable': 'Accepting bookings',
  'sched.slotMinutes': 'Default session length (min)',
  'sched.calendarId': 'Google Calendar ID (blank = primary)',
  'sched.save': 'Save',
  'sched.saving': 'Saving…',

  'sched.ownerUpcoming': 'Upcoming training',
  'sched.withTrainer': 'with',
};
