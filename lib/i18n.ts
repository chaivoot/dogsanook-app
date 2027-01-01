// Lightweight i18n: a TH/EN dictionary + a translator, usable in both server
// and client components. Locale is stored in the `ds_lang` cookie (default th).

import * as health from './i18n/health';
import * as admin from './i18n/admin';
import * as games from './i18n/games';
import * as misc from './i18n/misc';
import * as schedule from './i18n/schedule';
import * as linechat from './i18n/linechat';

export type Locale = 'th' | 'en';
export const LOCALES: Locale[] = ['th', 'en'];
export const DEFAULT_LOCALE: Locale = 'th';
export const LOCALE_COOKIE = 'ds_lang';

type Dict = Record<string, string>;

const thBase: Dict = {
  // common / header / nav
  'common.signOut': 'ออกจากระบบ',
  'common.admin': 'แอดมิน',
  'common.loginLine': 'เข้าสู่ระบบด้วย LINE',
  'nav.info': 'น้องหมา',
  'nav.nutrition': 'โภชนาการ',
  'nav.training': 'การฝึก',
  'nav.manage': 'จัดการ',

  // landing
  'landing.title': 'สมุดสุขภาพน้องหมา ครบในที่เดียว',
  'landing.subtitle':
    'บันทึกสุขภาพ คำนวณพลังงาน (DER) แนะนำอาหาร ดูกราฟพัฒนาการ และติดตามการฝึก — โดยหมาสนุก × dogevityfood',
  'landing.f.health': 'สมุดสุขภาพ',
  'landing.f.health.d': 'วัคซีน ขนาดตัว อาการแพ้',
  'landing.f.nutrition': 'โภชนาการ',
  'landing.f.nutrition.d': 'คำนวณ DER + แนะนำอาหาร',
  'landing.f.graph': 'กราฟพัฒนาการ',
  'landing.f.graph.d': 'น้ำหนัก · สุขภาพ',
  'landing.f.training': 'ฝึก 10 เกม',
  'landing.f.training.d': 'เล่นไปฝึกไป ไม่ดุ',
  'landing.freeHint': 'กด LINE ทีเดียวเริ่มใช้ได้เลย ฟรี',
  'landing.footer': 'หมาสนุก · ฝึกหมาสไตล์เล่นไปฝึกไป ไม่ดุ ไม่บังคับ',

  // login errors
  'err.bad_state': 'เซสชันหมดอายุหรือถูกขัดจังหวะ — กดเข้าสู่ระบบด้วย LINE อีกครั้ง',
  'err.missing_code': 'ไม่ได้รับข้อมูลจาก LINE — ลองใหม่อีกครั้ง',
  'err.line_token_exchange_failed': 'เชื่อมต่อกับ LINE ไม่สำเร็จ — ลองใหม่อีกครั้ง',
  'err.profile_create_failed': 'สร้างบัญชีไม่สำเร็จ — ลองใหม่ หรือแจ้งแอดมิน',
  'err.access_denied': 'คุณยกเลิกการเข้าสู่ระบบ',
  'err.default': 'เข้าสู่ระบบไม่สำเร็จ ลองใหม่อีกครั้ง',
  'err.code': 'รหัส',

  // dashboard banners
  'dash.b.mcOk': '✓ บันทึกการยินยอมเรียบร้อยแล้ว',
  'dash.b.mcErr': 'บันทึกไม่สำเร็จ (เกิดข้อผิดพลาดฝั่งฐานข้อมูล) — ลองใหม่หรือแจ้งแอดมิน',
  'dash.b.mcAuth': 'ไม่มีสิทธิ์บันทึกการยินยอมสำหรับน้องตัวนี้',
  'dash.b.healthOk': '✓ บันทึกข้อมูลสุขภาพเรียบร้อยแล้ว',
  'dash.b.foodOk': '✓ บันทึกอาหารปัจจุบันเรียบร้อยแล้ว',
  'dash.b.joined': '✓ เข้าร่วมเป็นเจ้าของร่วมเรียบร้อยแล้ว 🎉',

  // dashboard: empty + add dog
  'dash.empty.title': 'ยังไม่มีน้องหมาในบัญชี',
  'dash.empty.sub': 'เพิ่มน้องของคุณด้านล่าง หรือรอครูผูกน้องเข้ากับบัญชีให้',
  'dash.addDog': '+ เพิ่มน้องหมา',
  'dog.name': 'ชื่อน้อง',
  'dog.name.ph': 'เช่น มอมแมม',
  'dog.breed': 'พันธุ์ (ไม่บังคับ)',
  'dog.breed.ph': 'เช่น Shetland Sheepdog',
  'dog.sex': 'เพศ',
  'dog.sex.unset': '— ไม่ระบุ —',
  'dog.sex.male': 'ผู้',
  'dog.sex.female': 'เมีย',
  'dog.birthdate': 'วันเกิด',
  'dog.weightCalc': 'น้ำหนัก (กก.) — ไว้คำนวณ DER',
  'dog.photoOptional': 'รูปน้อง (ไม่บังคับ)',
  'dash.addDog.submit': 'เพิ่มน้อง',
  'dash.addDog.pending': 'กำลังเพิ่ม…',

  // tab headings
  'training.heading': 'การฝึกของ',
  'manage.heading': 'จัดการ',
};

const enBase: Dict = {
  'common.signOut': 'Sign out',
  'common.admin': 'Admin',
  'common.loginLine': 'Sign in with LINE',
  'nav.info': 'My Dog',
  'nav.nutrition': 'Nutrition',
  'nav.training': 'Training',
  'nav.manage': 'Manage',

  'landing.title': "Your dog's health passport — all in one place",
  'landing.subtitle':
    'Track health, calculate energy needs (DER), get food guidance, see progress graphs, and follow training — by Dogsanook × dogevityfood',
  'landing.f.health': 'Health passport',
  'landing.f.health.d': 'Vaccines, measurements, allergies',
  'landing.f.nutrition': 'Nutrition',
  'landing.f.nutrition.d': 'DER + food guidance',
  'landing.f.graph': 'Progress graphs',
  'landing.f.graph.d': 'Weight · health',
  'landing.f.training': '10-game training',
  'landing.f.training.d': 'Play-based, no scolding',
  'landing.freeHint': 'One tap with LINE — free to start',
  'landing.footer': 'Dogsanook · play-based dog training, no force',

  'err.bad_state': 'Your session expired or was interrupted — sign in with LINE again',
  'err.missing_code': "Didn't get data from LINE — please try again",
  'err.line_token_exchange_failed': "Couldn't connect to LINE — please try again",
  'err.profile_create_failed': "Couldn't create your account — try again or contact admin",
  'err.access_denied': 'You cancelled the sign-in',
  'err.default': 'Sign-in failed, please try again',
  'err.code': 'Code',

  'dash.b.mcOk': '✓ Consent saved',
  'dash.b.mcErr': "Couldn't save (database error) — try again or tell the admin",
  'dash.b.mcAuth': "You don't have permission to save consent for this dog",
  'dash.b.healthOk': '✓ Health info saved',
  'dash.b.foodOk': '✓ Current food saved',
  'dash.b.joined': '✓ You joined as a co-owner 🎉',

  'dash.empty.title': 'No dogs in your account yet',
  'dash.empty.sub': 'Add your dog below, or wait for the teacher to link one to your account',
  'dash.addDog': '+ Add a dog',
  'dog.name': "Dog's name",
  'dog.name.ph': 'e.g. Mommam',
  'dog.breed': 'Breed (optional)',
  'dog.breed.ph': 'e.g. Shetland Sheepdog',
  'dog.sex': 'Sex',
  'dog.sex.unset': '— not set —',
  'dog.sex.male': 'Male',
  'dog.sex.female': 'Female',
  'dog.birthdate': 'Birthdate',
  'dog.weightCalc': 'Weight (kg) — for DER',
  'dog.photoOptional': 'Photo (optional)',
  'dash.addDog.submit': 'Add dog',
  'dash.addDog.pending': 'Adding…',

  'training.heading': 'Training for ',
  'manage.heading': 'Manage ',
};

// Merge the base dictionary with each namespace module. Namespace modules own
// their own keys, so parallel work on different feature areas never collides.
const th: Dict = {
  ...thBase,
  ...health.th,
  ...admin.th,
  ...games.th,
  ...misc.th,
  ...schedule.th,
  ...linechat.th,
};
const en: Dict = {
  ...enBase,
  ...health.en,
  ...admin.en,
  ...games.en,
  ...misc.en,
  ...schedule.en,
  ...linechat.en,
};

const TABLES: Record<Locale, Dict> = { th, en };

export function createT(locale: Locale) {
  const table = TABLES[locale] ?? th;
  return (key: string): string => table[key] ?? th[key] ?? key;
}

export function normalizeLocale(value: string | undefined | null): Locale {
  return value === 'en' ? 'en' : 'th';
}
