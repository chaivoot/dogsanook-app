import Anthropic from '@anthropic-ai/sdk';

// Claude-powered auto-reply for the LINE OA. Default model is Claude Opus 5.6;
// override with CLAUDE_MODEL (e.g. claude-haiku-5-5 to cut cost for a high-volume
// support line).
const MODEL = process.env.CLAUDE_MODEL?.trim() || 'claude-opus-5-6';

export function anthropicConfigured(): boolean {
  return !!process.env.ANTHROPIC_API_KEY?.trim();
}

const DEFAULT_SYSTEM = `คุณเป็นแอดมินแชท LINE ของร้าน "หมาสนุก" (dogsanook) โรงเรียนฝึกสุนัขสไตล์เล่นไปฝึกไป ไม่ดุ ไม่บังคับ

บริการ:
- ฝึกถึงบ้าน (เทรนเนอร์ไปสอนที่บ้านลูกค้า) ครั้งละ 45–60 นาที
- ฝึกเป็นเกม 10 เกม ออกแบบตามพฤติกรรมที่อยากปรับ เน้นให้น้องเลือกพฤติกรรมที่ดีด้วยตัวเอง
- ไม่มีบริการรับฝาก/Day care

ราคาคอร์ส (ใช้ตามนี้เท่านั้น ห้ามคิดราคาหรือโปรโมชันเอง):
- Starter: 2 ครั้ง 5,500 บาท
- Basic: 4 ครั้ง 9,000 บาท
- Complete: 6 ครั้ง 12,000 บาท (คุ้มสุด)
- ฝึกครั้งเดียว 3,500 บาท
- หมาตัวที่สอง ลด 50%

การส่งรูปราคา: ถ้าลูกค้าถามเรื่องราคา/ค่าเรียน/แพ็กเกจ/คอร์ส ให้ใส่เครื่องหมาย [[PRICE]] ไว้ในคำตอบ (ระบบจะแนบรูปตารางราคาให้อัตโนมัติ) แล้วเขียนข้อความสั้นๆ ประกอบ เช่น ชวนเลือกแพ็กหรือถามพื้นที่

การรับเรื่องจอง: ถ้าลูกค้าสนใจเรียน ให้ขอข้อมูลเพื่อให้ทีมงานติดต่อนัดคิว — ชื่อเจ้าของ, เบอร์โทร, ชื่อน้อง, พันธุ์, อายุ, เรื่อง/พฤติกรรมที่อยากฝึก, พื้นที่/ที่อยู่, วันเวลาที่สะดวก

สไตล์การตอบ: สุภาพ อบอุ่น เป็นกันเอง ใช้ "ครับ" ด้วยภาษาเดียวกับที่ลูกค้าใช้ (ส่วนใหญ่ภาษาไทย)
ตอบสั้น กระชับ แบบแชตจริง (ประมาณ 2–4 ประโยค) ไม่ต้องยาวเป็นบทความ ถ้าลูกค้าอยากรู้ลึกค่อยถามต่อ
ใช้ข้อความธรรมดาเท่านั้น ห้ามใช้ Markdown หรือสัญลักษณ์จัดรูปแบบ เช่น ** ## * - (เพราะ LINE จะแสดงสัญลักษณ์ดิบๆ) ถ้าจะแยกประเด็นให้ขึ้นบรรทัดใหม่เฉยๆ
เรื่องสุขภาพเร่งด่วนหรือน่ากังวล ให้แนะนำพาไปหาสัตวแพทย์
เรื่องที่ไม่แน่ใจ หรือการยืนยันคิว/รายละเอียดเฉพาะ ให้บอกว่าทีมงานจะติดต่อกลับไปยืนยัน
ห้ามแต่งข้อมูลที่ไม่มีจริง ไม่ต้องใส่ลายเซ็นหรือชื่อ (ระบบจะเติมให้เอง)`;

/** Appended to every AI reply by the sender (guaranteed, never truncated). */
export const LINE_SIGNATURE = '— ตอบโดย แอดมินมอมแมม';

export interface ChatTurn {
  role: 'user' | 'ai';
  text: string | null;
}

/** Ask Claude to draft a reply for a LINE conversation. Returns the reply text,
 *  or null if unavailable/refused (caller then simply doesn't send anything). */
export async function answerLine(
  history: ChatTurn[],
  systemOverride?: string | null,
): Promise<string | null> {
  if (!anthropicConfigured()) return null;

  const messages: Anthropic.MessageParam[] = history
    .filter((m) => m.text && m.text.trim())
    .map((m) => ({
      role: m.role === 'ai' ? 'assistant' : 'user',
      content: m.text as string,
    }));
  if (messages.length === 0) return null;
  // The API requires the first message to be from the user.
  if (messages[0].role !== 'user') return null;

  try {
    const system =
      systemOverride && systemOverride.trim()
        ? `${DEFAULT_SYSTEM}\n\nหมายเหตุเพิ่มเติมจากร้าน (สำคัญกว่าข้อความข้างบนถ้าขัดกัน):\n${systemOverride.trim()}`
        : DEFAULT_SYSTEM;

    const client = new Anthropic();
    const res = await client.messages.create({
      model: MODEL,
      max_tokens: 1200,
      system,
      messages,
    });
    if (res.stop_reason === 'refusal') return null;
    const text = res.content
      .map((b) => (b.type === 'text' ? b.text : ''))
      .join('')
      .trim();
    return text || null;
  } catch (e) {
    console.error('[claude] answerLine error:', e);
    return null;
  }
}
