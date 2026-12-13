
// Marwa Portfolio API
// Local knowledge assistant - no external AI API required.

const corsHeaders = (origin) => ({
  'Access-Control-Allow-Origin': origin || '*',
  'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Vary': 'Origin'
});

function json(data, status, origin) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      ...corsHeaders(origin),
      'Content-Type': 'application/json; charset=utf-8'
    }
  });
}

// Send support ticket notification using Google Apps Script.
async function sendTicketNotification(env, ticket) {
  if (!env.GOOGLE_SCRIPT_URL || !env.EMAIL_SHARED_SECRET) {
    console.warn('Ticket email notification is not configured.');
    return false;
  }

  try {
    const response = await fetch(env.GOOGLE_SCRIPT_URL, {
      method: 'POST',
      redirect: 'follow',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        secret: env.EMAIL_SHARED_SECRET,
        ticket_id: ticket.ticketId,
        subject: ticket.subject,
        priority: ticket.priority,
        details: ticket.details,
        name: ticket.name,
        contact: ticket.contact
      })
    });

    if (!response.ok) {
      console.error('Email request failed:', response.status);
      return false;
    }

    const result = await response.json();

    return result && result.ok === true;

  } catch (error) {
    console.error('Email notification failed:', error);
    return false;
  }
}

async function sendConsultationNotification(env, booking) {
  if (!env.GOOGLE_SCRIPT_URL || !env.EMAIL_SHARED_SECRET) {
    console.warn('Consultation email notification is not configured.');
    return false;
  }

  try {
    const response = await fetch(env.GOOGLE_SCRIPT_URL, {
      method: 'POST',
      redirect: 'follow',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        type: 'consultation',
        secret: env.EMAIL_SHARED_SECRET,
        reference: booking.reference,
        name: booking.name,
        contact: booking.contact,
        service: booking.service,
        date: booking.date,
        slot: booking.slot,
        brief: booking.brief,
        estimated_total: booking.estimatedTotal
      })
    });

    if (!response.ok) {
      console.error('Consultation email request failed:', response.status);
      return false;
    }

    const result = await response.json();
    return result && result.ok === true;

  } catch (error) {
    console.error('Consultation email notification failed:', error);
    return false;
  }
}

// Normalize Arabic text to improve keyword matching.
function normalize(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const CONTACT = `
للتواصل مع مروة حسين:
واتساب: +96655096167
البريد الإلكتروني: marwa.h1k2@gmail.com

يمكنك التواصل معها لمناقشة تفاصيل مشروعك أو طلب استشارة.
`;

const PROJECTS = {
  touleen: {
    names: ['تولين', 'تولين'],
    title: 'تولين',
    description: 'موقع ويب تعريفي مع تجربة تفاعلية.'
  },
  coffee: {
    names: ['روقان', 'روقان كوفي', 'القهوه', 'كوفي'],
    title: 'روقان كوفي',
    description: 'واجهة لعلامة قهوة مختصة مع قائمة للمنتجات.'
  },
  phones: {
    names: ['متجر الجوالات', 'الجوالات', 'الجوال', 'الهواتف', 'الجوالات'],
    title: 'متجر الجوالات',
    description: 'موقع لعرض الأجهزة ومواصفاتها.'
  },
  burger: {
    names: ['برقر', 'برجر', 'مطعم', 'البرقر'],
    title: 'برقر',
    description: 'موقع مطعم مع قائمة طعام.'
  },
  realestate: {
    names: ['العقارات', 'عقارات', 'عقاري', 'العقار'],
    title: 'العقارات',
    description: 'موقع لعرض الوحدات والمشاريع العقارية.'
  },
  perfume: {
    names: ['اثر العطور', 'العطور', 'العطر', 'عطر'],
    title: 'أثر العطور',
    description: 'تجربة فاخرة لعرض العطور والنوتات العطرية.'
  },
  watches: {
    names: ['الساعات', 'ساعة', 'الساعه', 'الساعات'],
    title: 'الساعات',
    description: 'موقع لعرض موديلات الساعات وتفاصيلها.'
  }
};

const PACKAGES = {
  landing: {
    names: ['الانطلاقه', 'باقة الانطلاقه', 'لاندنق', 'landing', 'صفحه هبوط'],
    title: 'باقة الانطلاقة',
    price: '2,500 ريال',
    duration: '7–10 أيام',
    description: 'Landing Page & Brand Showcase',
    features: [
      'تصميم واجهة UX/UI مخصصة ومتجاوبة.',
      'تفاعلات بصرية سلسة وسرعة تحميل عالية.',
      'أزرار تواصل وربط مباشر بواتساب.',
      'تهيئة أساسية لمحركات البحث وإعداد النشر.'
    ],
    suitable: 'صفحات الهبوط، والمعارض الشخصية، وإطلاق العلامات التجارية.'
  },
  fullstack: {
    names: ['الاعمال المتكامله', 'فول ستاك', 'full stack', 'fullstack', 'متجر الكتروني', 'موقع متكامل'],
    title: 'باقة الأعمال المتكاملة',
    price: '6,500 ريال',
    duration: '2–4 أسابيع',
    description: 'Full-Stack Website & Database',
    features: [
      'تصميم وتطوير واجهات متعددة الصفحات.',
      'تطوير الخلفية باستخدام Node.js وExpress.',
      'قاعدة بيانات PostgreSQL وواجهات API.',
      'المصادقة والصلاحيات ولوحة الإدارة.'
    ],
    suitable: 'المتاجر الإلكترونية والمطاعم والعقارات والشركات التي تحتاج إلى نظام متكامل وقاعدة بيانات.'
  },
  enterprise: {
    names: ['الحلول الذكيه', 'المنصات المخصصه', 'باقة المنصات', 'منصه متقدمه', 'الذكاء الاصطناعي', 'ai platform'],
    title: 'باقة الحلول الذكية والمنصات المخصصة',
    price: '11,000 ريال',
    duration: '4–6 أسابيع',
    description: 'Multi-Portal Platform & AI',
    features: [
      'بنية منصات متعددة البوابات والأدوار.',
      'تقنيات الذكاء الاصطناعي والأتمتة.',
      'تكاملات API متقدمة وتقارير تحليلية.',
      'اختبارات أداء شاملة ودعم الإطلاق.'
    ],
    suitable: 'المنصات المتقدمة وتطبيقات الويب ذات البوابات المتعددة والتكاملات المخصصة.'
  }
};

const ADDONS = [
  { names: ['بوابه دفع', 'الدفع الالكتروني', 'ربط الدفع'], title: 'ربط بوابة دفع إلكتروني', price: '1,200 ريال' },
  { names: ['تكامل ذكاء اصطناعي', 'اضافه ذكاء اصطناعي', 'دمج الذكاء الاصطناعي'], title: 'تكامل ذكاء اصطناعي ذكي', price: '1,800 ريال' },
  { names: ['لوحه اداره', 'اداره المحتوي', 'نظام اداره المحتوى'], title: 'لوحة إدارة محتوى مخصصة', price: '1,500 ريال' },
  { names: ['دعم وصيانه', 'الصيانه', 'الدعم الفني'], title: 'دعم وصيانة 3 أشهر', price: '900 ريال' }
];

function findMatch(text, entries) {
  for (const entry of entries) {
    if (entry.names.some(name => text.includes(normalize(name)))) {
      return entry;
    }
  }
  return null;
}

function findPackage(text) {
  return findMatch(text, Object.values(PACKAGES));
}

function findProject(text) {
  return findMatch(text, Object.values(PROJECTS));
}

function getContext(messages) {
  const previous = messages.slice(0, -1).slice(-8);
  const combined = normalize(
    previous.map(message => message.content).join(' ')
  );

  return {
    package: findPackage(combined),
    project: findProject(combined)
  };
}

function answerPackage(item, question) {
  const asksPrice = /سعر|اسعار|تكلف|بكم|كم|ريال|ميزانيه/.test(question);
  const asksDuration = /مده|مدة|وقت|تستغرق|تخلص|انجاز|تنفيذ/.test(question);
  const asksFeatures = /تشمل|مميزات|مزايا|تفاصيل|محتويات|ايش فيها|ماذا تقدم/.test(question);
  const asksSuitable = /تناسب|مناسبه|مناسب|لمن|استخدام|احتاج/.test(question);

  if (asksPrice && !asksDuration && !asksFeatures) {
    return `سعر ${item.title} هو ${item.price}.\n\nالسعر تقديري ويعتمد على نطاق المشروع واحتياجاته.`;
  }

  if (asksDuration && !asksPrice && !asksFeatures) {
    return `المدة التقديرية لتنفيذ ${item.title} هي ${item.duration}، وقد تختلف بحسب تفاصيل المشروع ومتطلباته.`;
  }

  if (asksSuitable && !asksFeatures) {
    return `${item.title} مناسبة لـ${item.suitable}\n\nالسعر: ${item.price}.\nالمدة التقديرية: ${item.duration}.`;
  }

  if (asksFeatures) {
    return `${item.title}\n${item.description}\n\nتشمل:\n${item.features.map((feature, i) => `${i + 1}. ${feature}`).join('\n')}\n\nالسعر: ${item.price}.\nالمدة التقديرية: ${item.duration}.`;
  }

  return `${item.title}\n${item.description}\n\nمناسبة لـ${item.suitable}\n\nالسعر: ${item.price}.\nالمدة التقديرية: ${item.duration}.\n\nهل تريد معرفة تفاصيل المزايا التي تشملها؟`;
}

function localAssistant(messages) {
  const current = messages[messages.length - 1];
  const question = normalize(current.content);
  const context = getContext(messages);

  if (!question) {
    return 'اكتب سؤالك وسأساعدك في معرفة تفاصيل البورتفليو والخدمات والباقات.';
  }

  // Greeting
  if (/^(مرحبا|مرحباً|اهلا|اهلين|السلام عليكم|صباح الخير|مساء الخير|هلا)$/.test(question)) {
    return 'أهلاً بك! يسعدني مساعدتك في التعرف على أعمال مروة حسين وخدمات تصميم وتطوير المواقع. هل تبحث عن مشروع معين أم تريد معرفة الباقات والأسعار؟';
  }

  // Contact
  if (/تواصل|واتساب|رقم|البريد|الايميل|ايميل|اتصل|مراسله/.test(question)) {
    return CONTACT;
  }

  // Consultation
  if (/استشاره|استفسار|اتفاق|ابدأ مشروع|ابدا مشروع|اطلب خدمه|طلب مشروع|اتعامل مع|التعاقد/.test(question)) {
    return `يمكنك التواصل مع مروة لمناقشة فكرة مشروعك وتفاصيل التنفيذ وتحديد المتطلبات المناسبة.\n\n${CONTACT}`;
  }

  // Specific project
  const project = findProject(question) || (
    /هذا المشروع|المشروع هذا|المشروع/.test(question) ? context.project : null
  );

  if (project) {
    return `مشروع ${project.title}:\n${project.description}\n\nهذا هو الوصف المتاح للمشروع في البورتفليو. إذا أردت معرفة تفاصيل إضافية عن التقنيات أو الخصائص، يمكن لمروة تأكيدها لك عبر التواصل المباشر.\n\n${CONTACT}`;
  }

  // Package and package follow-ups
  const selectedPackage = findPackage(question) || (
    /سعرها|سعره|تكلفتها|تكلفته|مدتها|مميزاتها|تشمل|تفاصيلها|تفاصيله|الثانيه|الثاني|الاولى|الاول|الثالثه|الثالث/.test(question)
      ? context.package
      : null
  );

  if (selectedPackage) {
    return answerPackage(selectedPackage, question);
  }

  // All packages
  if (/باقات|الباقات|الاسعار|الاسعار|كم الاسعار|اسعاركم|التسعير|الاسعار عندكم/.test(question)) {
    return `الباقات المتاحة في البورتفليو:\n\n1. باقة الانطلاقة: 2,500 ريال، والمدة 7–10 أيام.\n2. باقة الأعمال المتكاملة: 6,500 ريال، والمدة 2–4 أسابيع.\n3. باقة الحلول الذكية والمنصات المخصصة: 11,000 ريال، والمدة 4–6 أسابيع.\n\nالأسعار تقديرية بحسب نطاق المشروع واحتياجاته. ويمكن إضافة خدمات اختيارية حسب الحاجة.`;
  }

  // Add-ons
  const addon = findMatch(question, ADDONS);

  if (addon) {
    return `${addon.title}: ${addon.price}.\n\nهذه إضافة اختيارية يمكن طلبها مع الباقة المناسبة. السعر تقديري ويعتمد على متطلبات المشروع.`;
  }

  if (/الاضافات|اضافات|خدمات اضافيه|خدمات اضافية/.test(question)) {
    return `الإضافات الاختيارية المتاحة:\n\n${ADDONS.map((item, i) => `${i + 1}. ${item.title}: ${item.price}`).join('\n')}\n\nيمكن اختيار الإضافات المناسبة حسب احتياجات المشروع.`;
  }

  // All projects
  if (/المشاريع|الاعمال|اعمال مروة|اعمال مروه|نماذج الاعمال|سابقة|مشاريعك/.test(question)) {
    return `تضم أعمال مروة حسين المشاريع التالية:\n\n${Object.values(PROJECTS).map((item, i) => `${i + 1}. ${item.title}: ${item.description}`).join('\n')}\n\nيمكنك السؤال عن أي مشروع باسمه لمعرفة وصفه.`;
  }

  // About Marwa
  if (/من مروه|من هي مروه|عرفني على مروه|عن مروه|نبذه|نبذة|مروة حسين/.test(question)) {
    return 'مروة حسين مصممة ومطورة مواقع ويب في السعودية. تركز على تصميم واجهات وتجربة المستخدم، وتطوير الواجهات المتجاوبة، وبناء حلول الويب باستخدام JavaScript وتقنيات الويب الحديثة.';
  }

  // Services
  if (/خدمات|تقدمون|تقدم مروه|تصميم موقع|تصميم مواقع|تطوير موقع|تطوير مواقع|ماذا تقدم/.test(question)) {
    return 'تشمل مجالات عمل مروة:\n\n- تصميم واجهات وتجربة المستخدم UX/UI.\n- تطوير واجهات مواقع متجاوبة.\n- بناء مواقع وحلول ويب.\n- تطوير تطبيقات ويب متكاملة.\n- بناء واجهات خلفية وقواعد بيانات وواجهات API.\n- تكاملات الذكاء الاصطناعي.\n\nتُحدد الخدمة المناسبة بعد معرفة فكرة المشروع ومتطلباته.';
  }

  // Technologies
  if (/تقنيات|لغات البرمجه|لغات|التقنيه|تستخدم|html|css|javascript|جافاسكربت|node|postgresql|قواعد بيانات|gsap|three js|api/.test(question)) {
    return 'التقنيات المعروضة في البورتفليو:\n\n- HTML5 وCSS3.\n- JavaScript.\n- Node.js وExpress.js.\n- PostgreSQL.\n- REST APIs.\n- GSAP للحركات والتفاعلات.\n- Three.js للتجارب ثلاثية الأبعاد.\n- تكاملات الذكاء الاصطناعي.';
  }

  // Timeline in general
  if (/كم المده|مدة التنفيذ|وقت التنفيذ|كم يستغرق|متى يخلص/.test(question)) {
    return 'المدد التقديرية بحسب نوع المشروع:\n\n- صفحة هبوط: 7–10 أيام.\n- موقع متكامل مع قاعدة بيانات: 2–4 أسابيع.\n- منصة متقدمة: 4–6 أسابيع.\n\nتتغير المدة حسب تفاصيل المشروع ونطاق العمل.';
  }

  // Price in general
  if (/كم السعر|كم التكلفه|كم يكلف|كم تكلف|الميزانيه|الاسعار/.test(question)) {
    return 'تبدأ الباقات المعلنة من 2,500 ريال، وتشمل أيضًا باقة الأعمال المتكاملة بسعر 6,500 ريال، وباقة الحلول الذكية والمنصات المخصصة بسعر 11,000 ريال.\n\nالأسعار تقديرية بحسب نطاق المشروع. أخبرني بنوع الموقع الذي تحتاجه لأوضح لك الباقة الأقرب.';
  }

  // Fallback
  return `أستطيع مساعدتك في معرفة معلومات مروة حسين ومشاريعها وخدماتها والباقات والأسعار ومدد التنفيذ والتقنيات المستخدمة.\n\nجرّب أن تسألني مثلاً:\n- ما المشاريع الموجودة في البورتفليو؟\n- ما الفرق بين الباقات؟\n- كم سعر باقة الانطلاقة؟\n- ما الإضافات المتاحة؟\n- كيف أتواصل مع مروة؟\n\nإذا كان سؤالك عن تفصيل غير موجود في معلومات البورتفليو، يمكن لمروة تأكيده لك مباشرة.\n\n${CONTACT}`;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get('Origin') || '';
    const allowed = (env.ALLOWED_ORIGIN || '')
      .split(',')
      .map(x => x.trim())
      .filter(Boolean);

    if (request.method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers: corsHeaders(origin)
      });
    }

    if (allowed.length && origin && !allowed.includes(origin)) {
      return json({ error: 'Origin not allowed' }, 403, origin);
    }

    if (url.pathname === '/api/health' && request.method === 'GET') {
      return json({
        ok: true,
        service: 'marwa-portfolio-api',
        assistant: 'local-knowledge'
      }, 200, origin);
    }

    // Local portfolio assistant. No OpenAI request or API key.
    if (url.pathname === '/api/chat' && request.method === 'POST') {
      try {
        const body = await request.json();

        const incoming = Array.isArray(body.messages)
          ? body.messages
          : [{ role: 'user', content: body.message || '' }];

        const messages = incoming
          .slice(-10)
          .filter(m => m && ['user', 'assistant'].includes(m.role))
          .map(m => ({
            role: m.role,
            content: String(m.content || '').trim().slice(0, 1500)
          }))
          .filter(m => m.content);

        if (
          !messages.length ||
          messages[messages.length - 1].role !== 'user'
        ) {
          return json({
            error: 'اكتب سؤالاً صالحاً.'
          }, 400, origin);
        }

        const reply = localAssistant(messages);

        return json({ reply }, 200, origin);
      } catch {
        return json({
          error: 'تعذر معالجة السؤال. حاول مرة أخرى.'
        }, 500, origin);
      }
    }


    // Consultation bookings with email notifications.
    if (url.pathname === '/api/consultations' && request.method === 'POST') {
      try {
        const body = await request.json();

        const name = String(body.name || '').trim().slice(0, 120);
        const contact = String(body.contact || '').trim().slice(0, 160);
        const service = String(body.service || '').trim().slice(0, 160);
        const date = String(body.date || '').trim().slice(0, 80);
        const slot = String(body.slot || '').trim().slice(0, 80);
        const brief = String(body.brief || '').trim().slice(0, 2000);
        const estimatedTotal = String(body.estimated_total || '').trim().slice(0, 120);

        if (!name || !contact || !service || !date || !slot) {
          return json({
            error: 'يرجى تعبئة الاسم ووسيلة التواصل والخدمة والموعد والفترة الزمنية.'
          }, 400, origin);
        }

        const reference = 'MH-' + crypto.randomUUID()
          .slice(0, 8).toUpperCase();

        const emailSent = await sendConsultationNotification(env, {
          reference,
          name,
          contact,
          service,
          date,
          slot,
          brief,
          estimatedTotal
        });

        if (!emailSent) {
          return json({
            error: 'تعذر إرسال طلب الحجز الآن. يرجى المحاولة مرة أخرى.'
          }, 502, origin);
        }

        return json({
          ok: true,
          reference
        }, 201, origin);

      } catch (error) {
        console.error('Consultation processing failed:', error);

        return json({
          error: 'تعذر معالجة طلب الحجز في الوقت الحالي.'
        }, 500, origin);
      }
    }

// Support tickets with email notifications.
if (url.pathname === '/api/tickets' && request.method === 'POST') {
  try {
    const body = await request.json();

    const subject = String(body.subject || '').trim().slice(0, 160);
    const priority = String(body.priority || 'متوسطة');
    const details = String(body.details || '').trim().slice(0, 2000);

    const senderName = String(
      body.name || body.fullName || body.senderName || ''
    ).trim().slice(0, 120);

    const senderContact = String(
      body.contact || body.email || body.phone || ''
    ).trim().slice(0, 160);

    if (!subject) {
      return json({ error: 'عنوان التذكرة مطلوب.' }, 400, origin);
    }

    if (!['متوسطة', 'عاجلة', 'استفسار عام'].includes(priority)) {
      return json({ error: 'قيمة الأولوية غير صحيحة.' }, 400, origin);
    }

    if (!env.DB) {
      return json({
        error: 'قاعدة تذاكر الدعم غير مربوطة بعد.'
      }, 503, origin);
    }

    const ticketId = 'TK-' + crypto.randomUUID()
      .slice(0, 8).toUpperCase();

    await env.DB.prepare(
      'INSERT INTO support_tickets (ticket_id, subject, priority, details, status, created_at) VALUES (?, ?, ?, ?, ?, ?)'
    )
      .bind(
        ticketId,
        subject,
        priority,
        details,
        'open',
        new Date().toISOString()
      )
      .run();

    // Send email after the ticket is successfully saved.
    // Email failure does not delete or undo the ticket.
    await sendTicketNotification(env, {
      ticketId,
      subject,
      priority,
      details,
      name: senderName,
      contact: senderContact
    });

    return json({ ticketId }, 201, origin);

  } catch (error) {
    console.error('Ticket processing failed:', error);

    return json({
      error: 'تعذر حفظ التذكرة في الوقت الحالي.'
    }, 500, origin);
  }
}

    return json({ error: 'Not found' }, 404, origin);
  }
};
