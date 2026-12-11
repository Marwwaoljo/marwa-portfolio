const SYSTEM_PROMPT = `أنت مساعد محفظة مروة حسين. أجب باللغة العربية الواضحة وبأسلوب مهني ودود. أجب فقط اعتماداً على معلومات المحفظة التالية، ولا تخترع خبرات أو نتائج أو خصائص غير مذكورة. إذا لم تتوفر معلومة، قل بوضوح إن مروة تستطيع تأكيدها عبر واتساب أو البريد.\n\nمروة حسين: مصممة ومطورة مواقع ويب في السعودية. تركيزها: تصميم واجهات وتجربة مستخدم، تطوير الواجهات المتجاوبة، JavaScript، وبناء حلول ويب.\nالمشاريع: تولين (موقع ويب تعريفي وتجربة تفاعلية)، روقان كوفي (واجهة علامة قهوة مختصة وقائمة منتجات)، متجر الجوالات (عرض أجهزة ومواصفات)، برقر (موقع مطعم وقائمة طعام)، العقارات (عرض وحدات ومشاريع عقارية)، أثر العطور (عرض عطور ونوتات وتجربة فاخرة)، الساعات (عرض موديلات وتفاصيل الساعات).\nالباقات والأسعار المعلنة: الانطلاقة 2500 ريال، الأعمال المتكاملة Full-Stack 6500 ريال، الحلول الذكية والمنصات المخصصة 11000 ريال. الأسعار تقديرية حسب النطاق والاحتياجات.\nالمدد التقديرية: صفحة هبوط 7-10 أيام، موقع متكامل مع قاعدة بيانات 2-4 أسابيع، منصة متقدمة 4-6 أسابيع.\nالتقنيات المعروضة: HTML5, CSS3, JavaScript, Node.js, Express.js, PostgreSQL, REST APIs, GSAP, Three.js وتكاملات الذكاء الاصطناعي.\nالتواصل: واتساب +96655096167، البريد marwa.h1k2@gmail.com. يمكن للزائر إرسال طلب استشارة من نموذج التواصل.\nلا تدّع أن الطلب أو الحجز تم إلا إذا أكّد الموقع ذلك. لا تقدم وعوداً بمواعيد أو أسعار نهائية.`;
const corsHeaders = (origin) => ({
  'Access-Control-Allow-Origin': origin || '*',
  'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Vary': 'Origin'
});
function json(data, status, origin) {
  return new Response(JSON.stringify(data), { status, headers: { ...corsHeaders(origin), 'Content-Type': 'application/json; charset=utf-8' } });
}
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get('Origin') || '';
    const allowed = (env.ALLOWED_ORIGIN || '').split(',').map(x => x.trim()).filter(Boolean);
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: corsHeaders(origin) });
    if (allowed.length && origin && !allowed.includes(origin)) return json({ error: 'Origin not allowed' }, 403, origin);
    if (url.pathname === '/api/health' && request.method === 'GET') return json({ ok: true, service: 'marwa-portfolio-api' }, 200, origin);
    if (url.pathname === '/api/chat' && request.method === 'POST') {
      try {
        const body = await request.json();
        const incoming = Array.isArray(body.messages) ? body.messages : [{ role: 'user', content: body.message || '' }];
        const messages = incoming.slice(-10).filter(m => m && ['user', 'assistant'].includes(m.role)).map(m => ({ role: m.role, content: String(m.content || '').trim().slice(0, 1500) })).filter(m => m.content);
        if (!messages.length || messages[messages.length - 1].role !== 'user' || messages.some(m => m.content.length > 1500)) return json({ error: 'اكتب سؤالاً صالحاً لا يتجاوز 1500 حرف.' }, 400, origin);
        if (!env.OPENAI_API_KEY) return json({ error: 'خدمة المساعد غير مكتملة الإعداد.' }, 503, origin);
        const result = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST', headers: { 'Authorization': `Bearer ${env.OPENAI_API_KEY}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({ model: env.OPENAI_MODEL || 'gpt-4.1-mini', temperature: 0.35, max_tokens: 500, messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...messages] })
        });
        const data = await result.json();
        if (!result.ok) return json({ error: 'تعذر على المساعد معالجة السؤال حالياً.' }, 502, origin);
        const reply = data.choices?.[0]?.message?.content?.trim();
        if (!reply) return json({ error: 'لم يصل رد صالح من المساعد.' }, 502, origin);
        return json({ reply }, 200, origin);
      } catch { return json({ error: 'تعذر الاتصال بخدمة المساعد.' }, 500, origin); }
    }
    if (url.pathname === '/api/tickets' && request.method === 'POST') {
      try {
        const body = await request.json();
        const subject = String(body.subject || '').trim().slice(0, 160);
        const priority = String(body.priority || 'متوسطة');
        const details = String(body.details || '').trim().slice(0, 2000);
        if (!subject) return json({ error: 'عنوان التذكرة مطلوب.' }, 400, origin);
        if (!['متوسطة', 'عاجلة', 'استفسار عام'].includes(priority)) return json({ error: 'قيمة الأولوية غير صحيحة.' }, 400, origin);
        if (!env.DB) return json({ error: 'قاعدة تذاكر الدعم غير مربوطة بعد.' }, 503, origin);
        const ticketId = 'TK-' + crypto.randomUUID().slice(0, 8).toUpperCase();
        await env.DB.prepare('INSERT INTO support_tickets (ticket_id, subject, priority, details, status, created_at) VALUES (?, ?, ?, ?, ?, ?)')
          .bind(ticketId, subject, priority, details, 'open', new Date().toISOString()).run();
        return json({ ticketId }, 201, origin);
      } catch { return json({ error: 'تعذر حفظ التذكرة في الوقت الحالي.' }, 500, origin); }
    }
    return json({ error: 'Not found' }, 404, origin);
  }
};
