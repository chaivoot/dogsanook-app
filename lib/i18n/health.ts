// Health passport + nutrition UI strings. Keys are namespaced health.* / nutri.*
// DB-sourced content (dog names, vaccine brand/type values, notes) stays as data.
export const th: Record<string, string> = {
  // ── passport: shared units / chrome ──────────────────────────────
  'health.kg': 'กก.',
  'health.kcalPerDay': 'kcal/วัน',
  'health.weight': 'น้ำหนัก',
  'health.enterWeight': 'ใส่น้ำหนัก',
  'health.health': 'สุขภาพ',
  'health.age': 'อายุ',
  'health.breed.unset': 'ไม่ระบุพันธุ์',
  'health.none': 'ไม่มี / ยังไม่ระบุ',
  'health.unset': '— ไม่ระบุ —',
  'health.edit': 'แก้ไข',
  'health.delete': 'ลบ',
  'health.add': 'เพิ่ม',
  'health.save': 'บันทึก',
  'health.saving': 'กำลังบันทึก…',

  // sex
  'health.sexFull.male': 'เพศผู้',
  'health.sexFull.female': 'เพศเมีย',
  'health.sexOpt.male': 'ผู้',
  'health.sexOpt.female': 'เมีย',
  'health.sex': 'เพศ',

  // neuter / microchip chips
  'health.neutered': 'ทำหมัน',
  'health.neutered.yes': 'ทำหมันแล้ว',
  'health.neutered.no': 'ยังไม่ทำหมัน',
  'health.microchip': 'ไมโครชิป ✓',

  // DER card
  'health.der.perDay': 'แคลอรีต่อวัน',
  'health.der.fromWeight': 'คำนวณจากน้ำหนัก',
  'health.der.cannot': 'ยังคำนวณไม่ได้',

  // measurements
  'health.measures': 'ขนาดตัว',
  'health.measures.hint': '· ไว้เลือกไซซ์ตอนช้อป',
  'health.measures.empty': 'ยังไม่ได้บันทึกขนาดตัว — เพิ่มได้ที่ “แก้ไขข้อมูลสุขภาพ” ด้านล่าง',
  'health.measures.label': 'ขนาดตัว (ซม.) — รอบอก / รอบคอ / รอบปาก',
  'health.chest': 'รอบอก',
  'health.neck': 'รอบคอ',
  'health.muzzle': 'รอบปาก',

  // vaccines
  'health.vacc': 'วัคซีน',
  'health.vacc.complete': 'วัคซีนครบถ้วน ✓',
  'health.vacc.nextDue': 'เข็มถัดไป',
  'health.vacc.next': 'ถัดไป',
  'health.vacc.lastGiven': 'ฉีดล่าสุด',
  'health.vacc.noHistory': 'ยังไม่มีประวัติวัคซีน',
  'health.vacc.viewAll': 'ดูวัคซีนทั้งหมด',
  'health.vacc.add': '+ เพิ่มวัคซีน',
  'health.vacc.addDose': 'ฉีดเพิ่ม (บันทึกเข็มใหม่)',
  'health.vacc.doseCount': 'เข็ม',
  'health.vacc.markDone': 'ฉีดแล้ว',
  'health.vacc.name.ph': 'ชื่อวัคซีน',
  'health.vacc.name.phExample': 'เช่น วัคซีนรวม 5 โรค',
  'health.vacc.brand.ph': 'ยี่ห้อ (เช่น Vanguard, Nobivac)',
  'health.vacc.givenOn': 'วันที่ฉีด',
  'health.vacc.clinic.ph': 'โรงพยาบาลสัตว์ (ไม่บังคับ)',
  'health.vacc.saveEdit': 'บันทึกการแก้ไข',
  'health.vacc.saveDose': 'บันทึกเข็มใหม่',
  'health.vacc.boosterHint': 'ปกติกระตุ้นทุก 1 ปี — ปรับวันได้ตามที่สัตวแพทย์แนะนำ',
  'health.vacc.afterShot': 'หลังฉีด',
  'health.vacc.symptom': 'อาการ (ถ้ามี)',
  'health.vacc.symptom.ph': 'เช่น บวมนิดหน่อย',

  // post-shot reaction
  'health.reaction.none': 'ไม่แพ้ / ปกติดี',
  'health.reaction.mild': 'มีอาการเล็กน้อย',
  'health.reaction.severe': 'แพ้รุนแรง',

  // due-date countdown (prefix/suffix wrap the day number)
  'health.due.today': 'วันนี้',
  'health.due.overduePre': 'เลย ',
  'health.due.overdueSuf': ' วัน',
  'health.due.inPre': 'อีก ',
  'health.due.inSuf': ' วัน',

  // allergies
  'health.foodAllergy': 'แพ้อาหาร',
  'health.foodAllergy.ph': 'เช่น ไก่, ข้าวสาลี',
  'health.drugAllergy': 'แพ้ยา',

  // quick weight log
  'health.logWeightToday': 'บันทึกน้ำหนักวันนี้ (กก.)',
  'health.weight.ph': 'เช่น 12.4',

  // full edit form
  'health.editAll': 'แก้ไขข้อมูลสุขภาพทั้งหมด',
  'health.birthdate': 'วันเกิด',
  'health.activity': 'ระดับกิจกรรม',
  'health.activity.default': '— ปกติ —',
  'health.weightKg': 'น้ำหนัก (กก.)',
  'health.heightCm': 'ส่วนสูง (ซม.)',
  'health.targetWeight': 'น้ำหนักเป้าหมาย (กก.)',
  'health.targetWeight.ph': 'เช่น 7',
  'health.bcs': 'BCS · ความสมบูรณ์ (1–9)',
  'health.bcs.1': '1 · ผอมมาก',
  'health.bcs.3': '3 · ผอม',
  'health.bcs.5': '5 · สมส่วน (พอดี)',
  'health.bcs.7': '7 · ท้วม',
  'health.bcs.9': '9 · อ้วนมาก',
  'health.microchipNo': 'เลขไมโครชิป (ไม่บังคับ)',
  'health.bmaReg': 'ทะเบียน กทม. (ไม่บังคับ)',
  'health.saveHealth': 'บันทึกข้อมูลสุขภาพ',

  // graph / weight charts
  'health.graph.title': 'บันทึกน้ำหนัก',
  'health.graph.latestWeight': 'น้ำหนักล่าสุด',
  'health.graph.sinceFirst': 'จากครั้งแรก',
  'health.graph.weighedPre': 'ชั่งน้ำหนักแล้ว ',
  'health.graph.weighedSuf': ' ครั้ง',
  'health.graph.started': '· เริ่มบันทึก',
  'health.weightChart.aria': 'กราฟน้ำหนัก',
  'health.sample': 'ตัวอย่าง',
  'health.weightChart.empty': 'บันทึกน้ำหนักของน้อง แล้วกราฟจริงจะขึ้นตรงนี้',
  'health.weightChart.logCta': '+ บันทึกน้ำหนัก',
  'health.weightChart.min': 'ต่ำสุด',
  'health.weightChart.max': 'สูงสุด',

  // ── nutrition / DER / food ───────────────────────────────────────
  'nutri.kg': 'กก.',
  'nutri.kcalPerDay': 'kcal/วัน',
  'nutri.weight': 'น้ำหนัก',
  'nutri.status': 'สถานะ',
  'nutri.neutered': 'ทำหมัน',
  'nutri.noWeight': 'ใส่น้ำหนักน้องในแท็บ “น้องหมา” เพื่อคำนวณพลังงานและปริมาณอาหาร',

  // age units (wrap the number at the render site)
  'nutri.age.years': 'ปี',
  'nutri.age.months': 'เดือน',

  // activity levels
  'nutri.activity.weight_loss': 'กำลังลดน้ำหนัก',
  'nutri.activity.senior': 'สูงวัย',
  'nutri.activity.normal': 'ปกติ',
  'nutri.activity.active': 'แอคทีฟ / ออกกำลังบ่อย',
  'nutri.activity.working': 'ทำงานหนัก',
  'nutri.activity.puppy': 'ลูกสุนัข (กำลังโต)',

  // body condition score status
  'nutri.bcs.lean': 'ผอมไป',
  'nutri.bcs.ideal': 'สมส่วน',
  'nutri.bcs.chubby': 'ท้วม',
  'nutri.bcs.fat': 'อ้วนไป',

  // feeding status
  'nutri.feed.under': 'น้อยเกินไป (ต่ำกว่า RER)',
  'nutri.feed.over': 'มากกว่าที่ควร (เกิน DER)',
  'nutri.feed.ok': 'อยู่ในช่วงเหมาะสม (RER–DER)',

  // rings
  'nutri.rer.sub': 'แคลอรีขณะพัก/วัน',
  'nutri.rer.footer': 'พลังงานพื้นฐาน',
  'nutri.der.sub': 'แคลอรีต่อวัน',
  'nutri.bcs.sub': 'ความสมบูรณ์ร่างกาย',
  'nutri.notAssessed': 'ยังไม่ประเมิน',

  // weight-vs-target footer
  'nutri.goal': 'เป้า',
  'nutri.setGoalHint': 'ตั้งเป้าได้ในแท็บน้องหมา',
  'nutri.overGoal': 'เกินเป้า',
  'nutri.underGoal': 'ต่ำกว่าเป้า',
  'nutri.onGoal': 'ตรงเป้า',

  // current food card
  'nutri.currentFood': 'อาหารปัจจุบัน',
  'nutri.mainMeal': 'อาหารมื้อหลัก',
  'nutri.gramsPerDay': 'ก./วัน',
  'nutri.mealsPerDay': 'มื้อ/วัน',
  'nutri.kcalPer100g': 'kcal/100ก.',
  'nutri.treats': 'ขนมฝึก',
  'nutri.ofDailyEnergy': 'ของพลังงานต่อวัน',
  'nutri.treatOver': ' · เกิน 10% ที่แนะนำ ควรลดขนม',
  'nutri.treatOk': ' · อยู่ในเกณฑ์ ≤10%',
  'nutri.totalIntake': 'ได้รับจริงรวม (อาหาร+ขนม)',
  'nutri.ofDer': 'ของ DER',
  'nutri.idealRange': 'ช่วงเหมาะสม',
  'nutri.enterFoodHint': 'ใส่ปริมาณอาหาร (กรัม/วัน + kcal/100ก.) และ/หรือขนมฝึก เพื่อเทียบกับ DER',
  'nutri.noFood': 'ยังไม่ได้บันทึกอาหารที่น้องกินอยู่ — เพิ่มด้านล่างเพื่อเทียบกับ DER',

  // current food form
  'nutri.editFood': 'แก้ไขอาหารปัจจุบัน',
  'nutri.addFood': '+ บันทึกอาหารปัจจุบัน',
  'nutri.foodName': 'ยี่ห้อ / ชื่ออาหาร',
  'nutri.foodName.ph': 'เช่น Royal Canin Medium Adult',
  'nutri.gramsLabel': 'กรัม/วัน',
  'nutri.kcal100.ph': 'เช่น 380',
  'nutri.kcalHint': 'kcal/100ก. ดูได้จากถุงอาหาร (Metabolizable Energy) — ใส่เพื่อเทียบกับ DER',
  'nutri.treatsPerDay': 'ขนมฝึก (ต่อวัน)',
  'nutri.treatWhat': 'ขนมอะไร',
  'nutri.treatWhat.ph': 'เช่น ตับอบแห้ง, ไก่ฉีก',
  'nutri.treatKcal': 'kcal/วัน (ประมาณ)',
  'nutri.treatKcal.ph': 'เช่น 60',
  'nutri.treatHint': 'ขนมช่วงฝึกก็มีแคลอรี — ควรไม่เกิน 10% ของพลังงานต่อวัน (DER)',
  'nutri.saving': 'กำลังบันทึก…',
  'nutri.saveFood': 'บันทึกอาหาร',

  // food recommendation / coaching promo
  'nutri.rec.mainFor': 'แนะนำมื้อหลักสำหรับ',
  'nutri.rec.gramsByKcal': 'ก. ตาม kcal ของอาหาร',
  'nutri.rec.avoid': 'เลี่ยง:',
  'nutri.rec.fromMain': 'คิดจากพลังงานมื้อหลัก',
  'nutri.rec.treat': 'ขนม',
  'nutri.rec.estFrom': 'เป็นค่าประมาณจาก DER',
  'nutri.rec.realDepends': '— ปริมาณจริงขึ้นกับ kcal ของอาหารแต่ละสูตร',
  'nutri.coach.title': 'ออกแบบมื้ออาหารเฉพาะน้อง โดยครูวุฒิ',
  'nutri.coach.desc': '— ให้คำปรึกษาและออกแบบมื้ออาหารให้เหมาะกับน้องของคุณโดยเฉพาะ',
  'nutri.coach.cta': 'โทรปรึกษาออกแบบมื้ออาหาร',
};

export const en: Record<string, string> = {
  // ── passport: shared units / chrome ──────────────────────────────
  'health.kg': 'kg',
  'health.kcalPerDay': 'kcal/day',
  'health.weight': 'Weight',
  'health.enterWeight': 'Enter weight',
  'health.health': 'Health',
  'health.age': 'Age',
  'health.breed.unset': 'Breed not set',
  'health.none': 'None / not set',
  'health.unset': '— not set —',
  'health.edit': 'Edit',
  'health.delete': 'Delete',
  'health.add': 'Add',
  'health.save': 'Save',
  'health.saving': 'Saving…',

  // sex
  'health.sexFull.male': 'Male',
  'health.sexFull.female': 'Female',
  'health.sexOpt.male': 'Male',
  'health.sexOpt.female': 'Female',
  'health.sex': 'Sex',

  // neuter / microchip chips
  'health.neutered': 'Neutered',
  'health.neutered.yes': 'Neutered',
  'health.neutered.no': 'Not neutered',
  'health.microchip': 'Microchip ✓',

  // DER card
  'health.der.perDay': 'Calories per day',
  'health.der.fromWeight': 'Calculated from weight',
  'health.der.cannot': 'Not available yet',

  // measurements
  'health.measures': 'Measurements',
  'health.measures.hint': '· for choosing sizes when shopping',
  'health.measures.empty': 'No measurements yet — add them under “Edit all health info” below',
  'health.measures.label': 'Measurements (cm) — chest / neck / muzzle',
  'health.chest': 'Chest',
  'health.neck': 'Neck',
  'health.muzzle': 'Muzzle',

  // vaccines
  'health.vacc': 'Vaccine',
  'health.vacc.complete': 'Vaccines up to date ✓',
  'health.vacc.nextDue': 'Next dose',
  'health.vacc.next': 'next',
  'health.vacc.lastGiven': 'Last given',
  'health.vacc.noHistory': 'No vaccination history yet',
  'health.vacc.viewAll': 'View all vaccines',
  'health.vacc.add': '+ Add a vaccine',
  'health.vacc.addDose': 'Add a dose (record new)',
  'health.vacc.doseCount': 'doses',
  'health.vacc.markDone': 'Done',
  'health.vacc.name.ph': 'Vaccine name',
  'health.vacc.name.phExample': 'e.g. 5-in-1 combo vaccine',
  'health.vacc.brand.ph': 'Brand (e.g. Vanguard, Nobivac)',
  'health.vacc.givenOn': 'Date given',
  'health.vacc.clinic.ph': 'Animal hospital (optional)',
  'health.vacc.saveEdit': 'Save changes',
  'health.vacc.saveDose': 'Save new dose',
  'health.vacc.boosterHint': 'Usually boosted yearly — adjust the date as your vet advises',
  'health.vacc.afterShot': 'After the shot',
  'health.vacc.symptom': 'Symptoms (if any)',
  'health.vacc.symptom.ph': 'e.g. slight swelling',

  // post-shot reaction
  'health.reaction.none': 'No reaction / fine',
  'health.reaction.mild': 'Mild reaction',
  'health.reaction.severe': 'Severe reaction',

  // due-date countdown (prefix/suffix wrap the day number)
  'health.due.today': 'Today',
  'health.due.overduePre': '',
  'health.due.overdueSuf': ' days overdue',
  'health.due.inPre': 'in ',
  'health.due.inSuf': ' days',

  // allergies
  'health.foodAllergy': 'Food allergies',
  'health.foodAllergy.ph': 'e.g. chicken, wheat',
  'health.drugAllergy': 'Drug allergies',

  // quick weight log
  'health.logWeightToday': 'Log today’s weight (kg)',
  'health.weight.ph': 'e.g. 12.4',

  // full edit form
  'health.editAll': 'Edit all health info',
  'health.birthdate': 'Birthdate',
  'health.activity': 'Activity level',
  'health.activity.default': '— Normal —',
  'health.weightKg': 'Weight (kg)',
  'health.heightCm': 'Height (cm)',
  'health.targetWeight': 'Target weight (kg)',
  'health.targetWeight.ph': 'e.g. 7',
  'health.bcs': 'BCS · body condition (1–9)',
  'health.bcs.1': '1 · Very thin',
  'health.bcs.3': '3 · Thin',
  'health.bcs.5': '5 · Ideal (just right)',
  'health.bcs.7': '7 · Chubby',
  'health.bcs.9': '9 · Very fat',
  'health.microchipNo': 'Microchip number (optional)',
  'health.bmaReg': 'BMA registration (optional)',
  'health.saveHealth': 'Save health info',

  // graph / weight charts
  'health.graph.title': 'Weight log',
  'health.graph.latestWeight': 'Latest weight',
  'health.graph.sinceFirst': 'since first',
  'health.graph.weighedPre': 'Weighed ',
  'health.graph.weighedSuf': ' times',
  'health.graph.started': '· since',
  'health.weightChart.aria': 'Weight chart',
  'health.sample': 'Sample',
  'health.weightChart.empty': 'Log your dog’s weight and the real chart will appear here',
  'health.weightChart.logCta': '+ Log weight',
  'health.weightChart.min': 'Min',
  'health.weightChart.max': 'Max',

  // ── nutrition / DER / food ───────────────────────────────────────
  'nutri.kg': 'kg',
  'nutri.kcalPerDay': 'kcal/day',
  'nutri.weight': 'Weight',
  'nutri.status': 'Status',
  'nutri.neutered': 'Neutered',
  'nutri.noWeight': 'Enter your dog’s weight in the “My Dog” tab to calculate energy and food portions',

  // age units (wrap the number at the render site)
  'nutri.age.years': 'years',
  'nutri.age.months': 'months',

  // activity levels
  'nutri.activity.weight_loss': 'Losing weight',
  'nutri.activity.senior': 'Senior',
  'nutri.activity.normal': 'Normal',
  'nutri.activity.active': 'Active / exercises often',
  'nutri.activity.working': 'Working / heavy activity',
  'nutri.activity.puppy': 'Puppy (growing)',

  // body condition score status
  'nutri.bcs.lean': 'Underweight',
  'nutri.bcs.ideal': 'Ideal',
  'nutri.bcs.chubby': 'Chubby',
  'nutri.bcs.fat': 'Overweight',

  // feeding status
  'nutri.feed.under': 'Too little (below RER)',
  'nutri.feed.over': 'More than needed (over DER)',
  'nutri.feed.ok': 'In the ideal range (RER–DER)',

  // rings
  'nutri.rer.sub': 'Resting kcal/day',
  'nutri.rer.footer': 'Baseline energy',
  'nutri.der.sub': 'kcal per day',
  'nutri.bcs.sub': 'Body condition',
  'nutri.notAssessed': 'Not assessed yet',

  // weight-vs-target footer
  'nutri.goal': 'Goal',
  'nutri.setGoalHint': 'Set a goal in the My Dog tab',
  'nutri.overGoal': 'Over goal by',
  'nutri.underGoal': 'Under goal by',
  'nutri.onGoal': 'On goal',

  // current food card
  'nutri.currentFood': 'Current food',
  'nutri.mainMeal': 'Main meal',
  'nutri.gramsPerDay': 'g/day',
  'nutri.mealsPerDay': 'meals/day',
  'nutri.kcalPer100g': 'kcal/100g',
  'nutri.treats': 'Training treats',
  'nutri.ofDailyEnergy': 'of daily energy',
  'nutri.treatOver': ' · Over the recommended 10% — cut back on treats',
  'nutri.treatOk': ' · Within the ≤10% guideline',
  'nutri.totalIntake': 'Actual total (food + treats)',
  'nutri.ofDer': 'of DER',
  'nutri.idealRange': 'Ideal range',
  'nutri.enterFoodHint': 'Enter the food amount (g/day + kcal/100g) and/or training treats to compare with DER',
  'nutri.noFood': 'No current food recorded yet — add it below to compare with DER',

  // current food form
  'nutri.editFood': 'Edit current food',
  'nutri.addFood': '+ Add current food',
  'nutri.foodName': 'Brand / food name',
  'nutri.foodName.ph': 'e.g. Royal Canin Medium Adult',
  'nutri.gramsLabel': 'g/day',
  'nutri.kcal100.ph': 'e.g. 380',
  'nutri.kcalHint': 'kcal/100g is on the food bag (Metabolizable Energy) — enter it to compare with DER',
  'nutri.treatsPerDay': 'Training treats (per day)',
  'nutri.treatWhat': 'Which treat',
  'nutri.treatWhat.ph': 'e.g. dried liver, shredded chicken',
  'nutri.treatKcal': 'kcal/day (approx)',
  'nutri.treatKcal.ph': 'e.g. 60',
  'nutri.treatHint': 'Training treats have calories too — keep them under 10% of daily energy (DER)',
  'nutri.saving': 'Saving…',
  'nutri.saveFood': 'Save food',

  // food recommendation / coaching promo
  'nutri.rec.mainFor': 'Suggested main meal for ',
  'nutri.rec.gramsByKcal': 'g, by the food’s kcal',
  'nutri.rec.avoid': 'Avoid:',
  'nutri.rec.fromMain': 'Based on main-meal energy',
  'nutri.rec.treat': 'treats',
  'nutri.rec.estFrom': 'An estimate from DER',
  'nutri.rec.realDepends': '— the real amount depends on each formula’s kcal',
  'nutri.coach.title': 'Custom meal plans for your dog, by Kru Wut',
  'nutri.coach.desc': '— consults and designs meals tailored specifically to your dog',
  'nutri.coach.cta': 'Call for a meal-plan consult',
};
