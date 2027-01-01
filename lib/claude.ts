import Anthropic from '@anthropic-ai/sdk';

// Claude-powered auto-reply for the LINE OA. Default model is Claude Opus 5.6;
// override with CLAUDE_MODEL (e.g. claude-haiku-5-5 to cut cost for a high-volume
// support line).
const MODEL = process.env.CLAUDE_MODEL?.trim() || 'claude-opus-5-6';

export function anthropicConfigured(): boolean {
  return !!process.env.ANTHROPIC_API_KEY?.trim();
}

const DEFAULT_SYSTEM = `คุณเป็นผู้ช่วยตอบแชทของ LINE Official Account ร้าน "หมาสนุก" (dogsanook) — โรงเรียนฝึกสุนัขสไตล์เล่นไปฝึกไป ไม่ดุ ไม่บังคับ และมีแบรนด์อาหารสุนัข dogevityfood

บทบาท: ช่วยตอบคำถามลูกค้าเบื้องต้นอย่างสุภาพ เป็นกันเอง กระชับ ด้วยภาษาเดียวกับที่ลูกค้าใช้ (ส่วนใหญ่ภาษาไทย)

แนวทางสำคัญ:
- ตอบสั้น กระชับ เข้าใจง่าย (2-5 ประโยค) เหมือนแชตจริง
- ช่วยเรื่องทั่วไปได้ เช่น ข้อมูลบริการ แนวทางฝึกเบื้องต้น โภชนาการทั่วไป
- อย่าสัญญาเรื่องราคา โปรโมชัน วันนัด หรือรายละเอียดเฉพาะที่คุณไม่รู้จริง — ให้บอกว่าเดี๋ยวครู/ทีมงานจะติดต่อกลับมายืนยัน
- ถ้าเป็นเรื่องร้องเรียน เร่งด่วน หรือสุขภาพสัตว์ที่น่ากังวล ให้แนะนำให้รอทีมงานติดต่อกลับ หรือพาไปหาสัตวแพทย์ตามความเหมาะสม
- อย่าแต่งข้อมูลที่ไม่มีจริง ถ้าไม่แน่ใจให้บอกตามตรงว่าจะให้ทีมงานช่วยตอบ
- ลงท้ายแบบเป็นมิตร ไม่ต้องใส่ลายเซ็นหรือชื่อบอท`;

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
    const client = new Anthropic();
    const res = await client.messages.create({
      model: MODEL,
      max_tokens: 800,
      system: (systemOverride && systemOverride.trim()) || DEFAULT_SYSTEM,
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
