import { DATASHEET, PREP_AR, PREP_EN, tr, type Lang } from './content'
import { lex } from './lexical'

const link = (label: string, href: string) => ({ label, href })

/** Page layouts from the approved preview. Same structure for both languages; only text differs. */
export function pages(lang: Lang, refs: { jawhara?: number }) {
  const t = tr(lang)
  const L = lex(lang === 'ar' ? 'rtl' : 'ltr')
  const quoteCta = link(t('اطلب عرض سعر', 'Request a quote'), '/quote')

  return [
    {
      slug: 'home',
      title: t('الرئيسية', 'Home'),
      intro: t(
        'مركز فهمي فضل للتجارة العامة، من سيئون منذ عام {founded}، يخدم الأفراد والتجار والمؤسسات والمقاولين والمعلمين عبر {branches} فروع و{agents} وكلاء.',
        'Fahmi Fadl General Trading Center, in Seiyun since {founded}, serving homeowners, traders, organisations, contractors and craftsmen through {branches} branches and {agents} agents.',
      ),
      showHeader: false,
      layout: [
        {
          blockType: 'hero',
          eyebrow: t('مركز فهمي فضل للتجارة العامة', 'Fahmi Fadl General Trading Center'),
          title: t('دهانات الجوهرة في اليمن', 'Al Jawhara Paints in Yemen'),
          subtitle: t(
            'مركز فهمي فضل للتجارة العامة، من سيئون منذ عام {founded}، يخدم الأفراد والتجار والمؤسسات والمقاولين والمعلمين عبر {branches} فروع و{agents} وكلاء.',
            'In Seiyun since {founded}, serving homeowners, traders, organisations, contractors and craftsmen through {branches} branches and {agents} agents.',
          ),
          primaryCta: quoteCta,
          secondaryCta: link(t('ابحث عن المنتج المناسب', 'Find the right product'), '/products#finder'),
          pattern: 'navy',
        },
        {
          blockType: 'stats',
          items: [
            { metric: 'founded', label: t('سنة التأسيس', 'Founded') },
            { metric: 'branches', label: t('فروع', 'Branches') },
            { metric: 'agents', label: t('وكلاء', 'Agents') },
            { metric: 'families', label: t('عائلات منتجات', 'Product families') },
          ],
        },
        {
          blockType: 'familiesList',
          heading: t('عائلات المنتجات', 'Product families'),
          intro: t('{families} عائلات من مجموعة دهانات الجوهرة. اختر عائلة لتعرف استخدامها وتطلب عرض سعر.', '{families} families from the Al Jawhara range. Pick one to see its uses and request a quote.'),
          link: link(t('اقرأ المزيد', 'See all'), '/products'),
          variant: 'list',
        },
        {
          blockType: 'surfaceFinder',
          heading: t('ماذا تريد أن تدهن؟', 'What do you want to paint?'),
          intro: t('اختر السطح، ونقترح عليك عائلة المنتجات المناسبة لتسأل عنها.', 'Pick the surface and we suggest the product family to ask about.'),
          anchor: 'finder',
        },
        {
          blockType: 'networkMap',
          heading: t('شبكة المركز', 'Our network'),
          intro: t('المركز الرئيسي في سيئون، و{branches} فروع، و{agents} وكلاء. اختر موقعًا لعرض تفاصيله.', 'Head office in Seiyun, {branches} branches and {agents} agents. Pick a location to see its details.'),
          link: link(t('صفحة الفروع', 'Branches page'), '/branches'),
        },
        {
          blockType: 'steps',
          heading: t('كيف تطلب', 'How to order'),
          items: [
            { title: t('اختر ما تحتاجه', 'Choose what you need'), body: t('تصفّح عائلات المنتجات وأضف ما يهمك إلى قائمة الطلب.', 'Browse the product families and add what you need to your order list.') },
            { title: t('أرسل طلبك', 'Send your request'), body: t('عبر نموذج طلب عرض السعر أو واتساب، مع المدينة ونوع المشروع.', 'Through the quote form or WhatsApp, with your city and project type.') },
            { title: t('استلم عرض السعر', 'Receive your quote'), body: t('يراجع المركز طلبك ويرسل لك عرض سعر واضحًا ومفصّلًا.', 'The center reviews your request and sends a clear, detailed quote.') },
            { title: t('اتفق على الاستلام', 'Arrange collection'), body: t('يتواصل معك المركز لتأكيد الأصناف والكميات وأقرب فرع.', 'The center contacts you to confirm items, quantities and the nearest branch.') },
          ],
        },
        {
          blockType: 'feature',
          heading: t('للمعلمين والفنيين', 'For craftsmen & technicians'),
          intro: t('معجون، بوية، طرشة خارجية، رخامي. إرشادات عامة تساعدك قبل العمل، وتواصل مباشر مع المركز.', 'Putty, paint, exterior render, marble finish. General guidance before you start, and a direct line to the center.'),
          tags: [t('معجون', 'Putty'), t('بوية', 'Paint'), t('طرشة خارجية', 'Exterior render'), t('رخامي', 'Marble finish')].map((label) => ({ label })),
          link: link(t('صفحة المعلمين والفنيين', 'Technicians page'), '/technicians'),
        },
        {
          blockType: 'latestArticles',
          heading: t('نصائح قبل الدهان', 'Tips before painting'),
          limit: 3,
          link: link(t('كل النصائح', 'All tips'), '/tips'),
        },
        {
          blockType: 'cta',
          heading: t('جاهز لطلب عرض سعر؟', 'Ready to request a quote?'),
          body: t('أرسل الأصناف والكميات التقريبية والمدينة، ويتواصل معك المركز.', 'Send the items, approximate quantities and your city, and the center will contact you.'),
          primary: quoteCta,
          secondary: link(t('الفروع', 'Branches'), '/branches'),
          pattern: 'teal',
        },
      ],
    },
    {
      slug: 'products',
      title: t('المنتجات', 'Products'),
      intro: t('{families} عائلات من مجموعة دهانات الجوهرة. توفر كل صنف لدى المركز يُؤكَّد عند طلب عرض السعر.', '{families} families from the Al Jawhara range. Availability of each item is confirmed with your quote.'),
      layout: [
        { blockType: 'familiesList', variant: 'cards' },
        {
          blockType: 'surfaceFinder',
          heading: t('ماذا تريد أن تدهن؟', 'What do you want to paint?'),
          intro: t('اختر السطح. نقترح عائلة المنتجات المناسبة للسؤال عنها، والمركز يؤكد الصنف المناسب.', 'Pick the surface. We suggest a family to ask about, and the center confirms the right item.'),
          anchor: 'finder',
        },
        {
          blockType: 'calculator',
          heading: t('حاسبة كمية الدهان', 'Paint quantity calculator'),
          intro: t('تقدير تقريبي لعدد اللترات. أدخل التغطية من الورقة الفنية للمنتج.', 'A rough estimate in litres. Enter the coverage from the product data sheet.'),
        },
      ],
    },
    {
      slug: 'branches',
      title: t('الفروع والوكلاء', 'Branches & agents'),
      intro: t('المركز الرئيسي في سيئون، و{branches} فروع، و{agents} وكلاء.', 'Head office in Seiyun, {branches} branches and {agents} agents.'),
      layout: [{ blockType: 'locationsDirectory', showFilters: true, showNearest: true }],
    },
    {
      slug: 'technicians',
      title: t('للمعلمين والفنيين', 'For craftsmen & technicians'),
      intro: t('إرشادات عامة لأعمال المعجون والبوية والطرشة الخارجية والرخامي، وتواصل مباشر مع المركز.', 'General guidance for putty, paint, exterior render and marble finish work, and a direct line to the center.'),
      layout: [
        {
          blockType: 'cards',
          heading: t('التخصصات', 'Specialties'),
          columns: '3',
          items: [
            { icon: 'coverage', title: t('معجون', 'Putty') },
            { icon: 'interior', title: t('بوية', 'Paint') },
            { icon: 'exterior', title: t('طرشة خارجية', 'Exterior render') },
            { icon: 'catalog', title: t('رخامي', 'Marble finish') },
          ],
        },
        {
          blockType: 'checklist',
          heading: t('قائمة تجهيز السطح', 'Surface preparation checklist'),
          intro: t('خطوات عامة قبل أي دهان. التفاصيل الدقيقة لكل منتج في ورقته الفنية.', "General steps before any paint. Each product's details are in its data sheet."),
          items: (lang === 'ar' ? PREP_AR : PREP_EN).map((text) => ({ text })),
          note: t('راجع الورقة الفنية للمنتج المعتمدة من المصنّع', "Check the manufacturer's approved data sheet"),
        },
        {
          blockType: 'definitions',
          heading: t('كيف تقرأ الورقة الفنية', 'How to read a data sheet'),
          intro: t('الورقة الفنية من المصنّع هي المرجع لأي رقم. هذه أهم أقسامها:', "The manufacturer's data sheet is the reference for any figure. Its key sections:"),
          items: DATASHEET.map(([a, b, c, d]) => ({ term: lang === 'ar' ? a : c, description: lang === 'ar' ? b : d })),
          note: t('اطلب من المركز الورقة الفنية للصنف الذي ستستخدمه.', 'Ask the center for the data sheet of the item you will use.'),
        },
        {
          blockType: 'cta',
          heading: t('انضم إلى برنامج الشركاء', 'Join the partner program'),
          body: t('سجّل مرة واحدة، واجمع النقاط على مشترياتك وإحالاتك، واستبدلها بمكافآت.', 'Sign up once, collect points on your purchases and referrals, and exchange them for rewards.'),
          primary: link(t('سجّل الآن', 'Sign up now'), '/partners#register'),
          secondary: link(t('دخول الشركاء', 'Partner sign-in'), '/account/login'),
          pattern: 'navy',
        },
      ],
    },
    {
      slug: 'partners',
      title: t('برنامج الشركاء', 'Partner program'),
      intro: t('برنامج للمعلّمين والمقاولين والمكاتب الهندسية: نقاط على المشتريات والإحالات، وفئات، ومكافآت.', 'For painters, contractors and engineering offices: points on purchases and referrals, tiers and rewards.'),
      showHeader: false,
      layout: [
        { blockType: 'loyaltyProgram', show: ['intro', 'earning', 'types', 'steps', 'tiers', 'rewards'] },
        {
          blockType: 'technicianForm',
          heading: t('سجّل في برنامج الشركاء', 'Join the partner program'),
          intro: t('للمعلّمين والمقاولين والمكاتب الهندسية. سجّل برقم جوالك، وبعد اعتماد حسابك تبدأ بجمع النقاط.', 'For painters, contractors and engineering offices. Sign up with your mobile number; once approved you start collecting points.'),
          specialties: [t('معجون', 'Putty'), t('بوية', 'Paint'), t('طرشة خارجية', 'Exterior render'), t('رخامي', 'Marble finish'), t('عزل مائي', 'Waterproofing'), t('دهانات صناعية', 'Industrial coatings'), t('مشاريع سكنية', 'Residential projects'), t('مشاريع تجارية وحكومية', 'Commercial & public projects')].map((label) => ({ label })),
          privacyNote: t('تُستخدم بياناتك للتواصل معك من قبل المركز فقط. لا نطلب أي انتماء سياسي أو طائفي أو فئوي.', 'Your details are only used by the center to contact you. We never ask about political, sectarian or group affiliation.'),
          disclaimer: t('العضوية لا تعني أن الشريك موظف لدى المركز أو معتمد منه أو من الشركة المصنّعة.', 'Membership does not mean the partner is employed or certified by the center or the manufacturer.'),
        },
        { blockType: 'loyaltyProgram', show: ['faq', 'terms'] },
      ],
    },
    {
      slug: 'tips',
      title: t('نصائح', 'Tips'),
      intro: t('إرشادات عامة قبل الدهان. راجع دائمًا الورقة الفنية للمنتج المعتمدة من المصنّع.', "General guidance before painting. Always check the manufacturer's approved data sheet."),
      layout: [{ blockType: 'articlesIndex', audience: 'all' }],
    },
    {
      slug: 'contact',
      title: t('اتصل بنا', 'Contact us'),
      intro: t('المركز الرئيسي في سيئون. اختر الطريقة الأنسب لك.', 'Our head office is in Seiyun. Choose whatever suits you.'),
      layout: [
        {
          blockType: 'contactDetails',
          heading: t('المركز الرئيسي', 'Head office'),
          quoteNote: t('لطلب عرض سعر، استخدم النموذج المختصر.', 'To request a quote, use the short form.'),
          showQr: true,
          qrTitle: t('رمز QR للموقع', 'Website QR code'),
          qrText: t('امسح الرمز لفتح الموقع على جوالك، أو اطبعه.', 'Scan to open the site on your phone, or print it.'),
          showPrintableList: true,
          printableTitle: t('قائمة الفروع للطباعة', 'Printable branch list'),
        },
      ],
    },
    {
      slug: 'about',
      title: t('من نحن', 'About us'),
      intro: t('مركز فهمي فضل للتجارة العامة شركة تجارية تأسست عام {founded}، ومقرها الرئيسي في سيئون، شارع المطار.', 'Fahmi Fadl General Trading Center is a trading company founded in {founded}, headquartered on Airport Street, Seiyun.'),
      layout: [
        {
          blockType: 'cards',
          columns: '3',
          items: [
            {
              icon: 'distribution',
              title: t('ما نقدمه', 'What we do'),
              body: t('نوفّر دهانات الجوهرة في اليمن من خلال المركز الرئيسي والفروع والوكلاء، ونقدّم عروض أسعار واضحة ومفصّلة.', 'We supply Al Jawhara paints in Yemen through our head office, branches and agents, with clear, detailed quotes.'),
            },
            {
              icon: 'supply',
              title: t('المنتجات والمصنّع', 'Products & manufacturer'),
              body: t(
                'دهانات الجوهرة علامة سعودية للدهانات، تنتجها الشركة الكيماوية للتشكيلات الملونة المحدودة في المملكة العربية السعودية. المركز ليس الجهة المصنّعة، وننقل ملاحظات العملاء إلى الشركة المصنّعة.',
                'Al Jawhara is a Saudi paint brand made by the Chemical Company for Coloured Formulations Ltd. in Saudi Arabia. We are not the manufacturer; we pass customer feedback on to them.',
              ),
            },
            {
              icon: 'clients',
              title: t('من نخدم', 'Who we serve'),
              body: t('الأفراد، والتجار والوكلاء، والمؤسسات والمنظمات، والمقاولون، والمعلمون والفنيون.', 'Homeowners, traders and agents, organisations, contractors, and craftsmen.'),
            },
          ],
        },
        {
          blockType: 'timeline',
          heading: t('محطات', 'Milestones'),
          items: [
            { label: '2003', text: t('تأسيس المركز في سيئون.', 'The center is founded in Seiyun.') },
            { label: t('اليوم', 'Today'), text: t('{branches} فروع و{agents} وكلاء، وفروع أخرى تُعلن بعد اعتمادها.', '{branches} branches and {agents} agents, with more announced once approved.') },
          ],
        },
        { blockType: 'cta', heading: t('هل لديك مشروع؟', 'Have a project?'), primary: quoteCta, secondary: link(t('الفروع', 'Branches'), '/branches'), pattern: 'teal' },
      ],
    },
    {
      slug: 'agency',
      title: t('الوكالة والعلامة', 'Agency & brand'),
      intro: t('دهانات الجوهرة في اليمن عبر شبكة المركز.', "Al Jawhara paints in Yemen through the center's network."),
      layout: [
        {
          blockType: 'documents',
          heading: t('دهانات الجوهرة في اليمن', 'Al Jawhara Paints in Yemen'),
          images: refs.jawhara ? [refs.jawhara] : [],
          emptyText: t('تُعرض وثيقة الوكالة والشهادات هنا بعد اعتمادها.', 'The agency document and certificates will appear here once approved.'),
        },
        {
          blockType: 'cards',
          columns: '3',
          items: [
            {
              title: t('دهانات الجوهرة', 'Al Jawhara Paints'),
              body: t('علامة سعودية للدهانات، تنتجها الشركة الكيماوية للتشكيلات الملونة المحدودة في المملكة العربية السعودية.', 'A Saudi paint brand made by the Chemical Company for Coloured Formulations Ltd. in Saudi Arabia.'),
            },
            {
              title: t('المواصفات', 'Specifications'),
              body: t('منتجات تنتجها الشركة المصنّعة وفق المواصفات التي تعلنها. لكل منتج ورقة فنية من المصنّع توضح مجالات الاستخدام والتغطية وزمن الجفاف.', "Products made to the manufacturer's published specifications. Each has a data sheet covering uses, coverage and drying time."),
            },
            {
              title: t('دور المركز', "The center's role"),
              body: t('المركز موزّع وليس مصنّعًا. نوفر المنتجات ونقدم عروض الأسعار، وننقل ملاحظات العملاء إلى الشركة المصنّعة.', 'The center is a distributor, not a manufacturer. We supply products, provide quotes and pass customer feedback to the manufacturer.'),
            },
          ],
        },
        { blockType: 'cta', heading: t('جاهز لطلب عرض سعر؟', 'Ready to request a quote?'), primary: quoteCta, secondary: link(t('المنتجات', 'Products'), '/products'), pattern: 'teal' },
      ],
    },
    {
      slug: 'quote',
      title: t('طلب عرض سعر', 'Request a quote'),
      intro: t('خمس خطوات قصيرة. لا يعرض الموقع أسعارًا؛ يرسل لك المركز عرض سعر واضحًا ومفصّلًا.', 'Five short steps. The site shows no prices; the center sends you a clear, detailed quote.'),
      layout: [
        {
          blockType: 'quoteForm',
          projectTypes: [
            t('منزل أو فيلا', 'House or villa'),
            t('عمارة سكنية أو تجارية', 'Residential or commercial building'),
            t('مشروع مقاولات', 'Contracting project'),
            t('منشأة صناعية أو بحرية', 'Industrial or marine facility'),
            t('شراء للبيع (تاجر)', 'Resale (trader)'),
            t('أخرى', 'Other'),
          ].map((label) => ({ label })),
        },
      ],
    },
    {
      slug: 'privacy',
      title: t('الخصوصية', 'Privacy'),
      lastUpdated: t('آخر تحديث: أكتوبر 2026', 'Last updated: October 2026'),
      layout: [
        {
          blockType: 'richText',
          content: L.doc(
            L.h2(t('ما نجمعه', 'What we collect')),
            L.p(t('عند إرسال طلب عرض سعر نستلم ما تكتبه فقط: الاسم، ورقم الجوال، والمدينة، والأصناف، وملاحظاتك. لا يوجد في الموقع حسابات ولا مدفوعات.', 'When you send a quote request we receive only what you type: name, mobile, city, items and notes. The site has no accounts and no payments.')),
            L.h2(t('كيف نستخدمه', 'How we use it')),
            L.p(t('نستخدم بياناتك للرد على طلبك والتواصل معك بشأنه فقط. لا نبيع البيانات ولا نشاركها مع جهات تسويق.', 'We use your details only to reply to your request. We never sell or share data with marketers.')),
            L.h2(t('ما يُحفظ في جهازك', 'What is stored on your device')),
            L.p(t('يحفظ الموقع في متصفحك: اختيار المظهر، وحجم الخط، وقائمة الطلب. يمكنك حذفها بمسح بيانات الموقع من المتصفح.', 'The site stores in your browser: theme, text size and your order list. Clear site data in your browser to remove them.')),
            L.h2(t('واتساب والخرائط', 'WhatsApp and maps')),
            L.p(t('عند اختيار واتساب أو الخرائط تنتقل إلى خدمة خارجية تخضع لسياستها في الخصوصية.', 'Choosing WhatsApp or maps takes you to an external service under its own privacy policy.')),
            L.h2(t('الإحصاءات', 'Analytics')),
            L.p(t('إن فُعّلت الإحصاءات فهي من نوع يحترم الخصوصية: لا ملفات تعريف ارتباط ولا تتبع شخصي.', 'If analytics is on, it is privacy-friendly: no cookies and no personal tracking.')),
            L.h2(t('الموقع الجغرافي', 'Location')),
            L.p(t('لا يُطلب موقعك إلا عند ضغطك على «أقرب فرع»، ولا يُرسل إلى أي خادم.', 'Your location is only requested when you press "Nearest branch", and it is never sent to a server.')),
            L.h2(t('التواصل', 'Contact')),
            L.p(t('لأي سؤال عن بياناتك، تواصل مع المركز الرئيسي.', 'For any question about your data, contact the head office.')),
          ),
        },
      ],
    },
    {
      slug: 'disclaimer',
      title: t('إخلاء المسؤولية', 'Disclaimer'),
      lastUpdated: t('آخر تحديث: أكتوبر 2026', 'Last updated: October 2026'),
      layout: [
        {
          blockType: 'richText',
          content: L.doc(
            L.h2(t('المعلومات العامة', 'General information')),
            L.p(t('المحتوى في هذا الموقع معلومات عامة، ولا يغني عن الورقة الفنية للمنتج ولا عن استشارة المختص.', 'Content on this site is general information and does not replace the product data sheet or professional advice.')),
            L.h2(t('المواصفات', 'Specifications')),
            L.p(t('مواصفات المنتجات وأرقامها مسؤولية الشركة المصنّعة وتؤخذ من أوراقها الفنية. المركز موزّع وليس مصنّعًا.', "Product specifications are the manufacturer's responsibility and come from its data sheets. The center is a distributor, not a manufacturer.")),
            L.h2(t('الحاسبة ودليل الاختيار', 'Calculator and finder')),
            L.p(t('نتائج حاسبة الكمية تقديرية، واقتراحات دليل الاختيار عامة. الصنف والكمية يؤكدهما المركز.', 'Calculator results are estimates and finder suggestions are general. The center confirms item and quantity.')),
            L.h2(t('الأسعار والتوفر', 'Prices and availability')),
            L.p(t('لا ينشر الموقع أسعارًا. الأسعار والتوفر تُحدد في عرض السعر الصادر من المركز.', "The site publishes no prices. Prices and availability are set in the center's quote.")),
            L.h2(t('الصور', 'Images')),
            L.p(t('المساحات المؤقتة في الموقع ليست صورًا لمشاريع حقيقية. تُضاف الصور الحقيقية عند توفرها.', 'Placeholders on the site are not photos of real projects. Real photos are added when available.')),
          ),
        },
      ],
    },
  ]
}

export function globalsContent(lang: Lang) {
  const t = tr(lang)
  return {
    settings: {
      siteName: t('مركز فهمي فضل للتجارة العامة', 'Fahmi Fadl General Trading Center'),
      shortName: t('فهمي فضل', 'Fahmi Fadl'),
      tagline: t('دهانات الجوهرة في اليمن', 'Al Jawhara Paints in Yemen'),
      whatsappMessage: t('السلام عليكم، أود الاستفسار بخصوص: مركز فهمي فضل للتجارة العامة', 'Hello, I have a question for Fahmi Fadl General Trading Center'),
      address: t('سيئون، شارع المطار، حضرموت، اليمن', 'Airport Street, Seiyun, Hadramout, Yemen'),
      seo: {
        titleTemplate: t('%s | مركز فهمي فضل', '%s | Fahmi Fadl'),
        defaultTitle: t('مركز فهمي فضل للتجارة العامة — دهانات الجوهرة في اليمن', 'Fahmi Fadl General Trading Center — Al Jawhara Paints in Yemen'),
        defaultDescription: t(
          'الوكيل الحصري لدهانات الجوهرة في اليمن. {families} عائلات منتجات، مركز رئيسي في سيئون و{branches} فروع و{agents} وكلاء. اطلب عرض سعر مفصّلًا.',
          'Exclusive agent for Al Jawhara Paints in Yemen. {families} product families, head office in Seiyun, {branches} branches and {agents} agents. Request a detailed quote.',
        ),
        keywords: t('دهانات الجوهرة, دهانات اليمن, سيئون, حضرموت, عزل مائي, معاجين, ورنيش', 'Al Jawhara paints, Yemen paints, Seiyun, Hadramout, waterproofing, putty, varnish'),
      },
    },
    header: {
      nav: [
        { label: t('المنتجات', 'Products'), href: '/products', menu: 'families' },
        { label: t('الفروع والوكلاء', 'Branches & agents'), href: '/branches', menu: 'none' },
        { label: t('برنامج الشركاء', 'Partners'), href: '/partners', menu: 'none' },
        { label: t('نصائح', 'Tips'), href: '/tips', menu: 'none' },
        { label: t('اتصل بنا', 'Contact'), href: '/contact', menu: 'none' },
      ],
      cta: { label: t('اطلب عرض سعر', 'Request a quote'), href: '/quote' },
      productsMenuFooter: [
        { label: t('كل عائلات المنتجات', 'All product families'), href: '/products' },
        { label: t('ماذا تريد أن تدهن؟', 'What do you want to paint?'), href: '/products#finder' },
      ],
    },
    footer: {
      about: t('مركز فهمي فضل للتجارة العامة. سيئون، شارع المطار، حضرموت، اليمن. منذ {founded}.', 'Fahmi Fadl General Trading Center. Airport Street, Seiyun, Hadramout, Yemen. Since {founded}.'),
      columns: [
        { title: t('الفروع', 'Branches'), source: 'branches' },
        { title: t('الوكلاء', 'Agents'), source: 'agents' },
        {
          title: t('روابط', 'Links'),
          source: 'custom',
          links: [
            { label: t('من نحن', 'About us'), href: '/about' },
            { label: t('الوكالة والعلامة', 'Agency & brand'), href: '/agency' },
            { label: t('طلب عرض سعر', 'Request a quote'), href: '/quote' },
            { label: t('للمعلمين والفنيين', 'Technicians'), href: '/technicians' },
            { label: t('برنامج الشركاء', 'Partner program'), href: '/partners' },
            { label: t('نصائح', 'Tips'), href: '/tips' },
            { label: t('الخصوصية', 'Privacy'), href: '/privacy' },
            { label: t('إخلاء المسؤولية', 'Disclaimer'), href: '/disclaimer' },
          ],
        },
      ],
    },
  }
}


/**
 * Loyalty program wording and SAMPLE rules. The business has not confirmed the
 * numbers yet, so the program is seeded switched off and the admin shows the
 * rules for review before launch.
 */
export function loyaltyContent(lang: Lang) {
  const t = tr(lang)
  const L = lex(lang === 'ar' ? 'rtl' : 'ltr')
  return {
    programName: t('برنامج شركاء فهمي فضل', 'Fahmi Fadl Partner Program'),
    tagline: t('كل فاتورة وكل إحالة تقرّبك من مكافأة', 'Every invoice and every referral brings you closer to a reward'),
    intro: t(
      'برنامج مجاني للمعلّمين والمقاولين والمكاتب الهندسية الذين يتعاملون مع مركز فهمي فضل وفروعه ووكلائه. اجمع النقاط على مشترياتك وعلى العملاء الذين تحيلهم، وارتقِ في الفئات، واستبدل نقاطك بمكافآت.',
      'A free program for painters, contractors and engineering offices who work with Fahmi Fadl, its branches and agents. Collect points on your purchases and on the customers you refer, move up the tiers and exchange points for rewards.',
    ),
    passwordHelp: t('تواصل مع فرعك أو راسلنا عبر واتساب، وسيعيد الموظف تعيين كلمة المرور بعد التحقق من رقمك.', 'Contact your branch or message us on WhatsApp. Staff will reset your password after checking your number.'),
    partnerTypes: [
      {
        key: 'painter',
        enabled: true,
        multiplier: 1,
        name: t('معلّم / فني', 'Painter / technician'),
        description: t('للمعلّمين والفنيين في أعمال الدهان والمعجون والعزل.', 'For painters and technicians in paint, putty and waterproofing work.'),
        benefits: t('نقاط على كل فاتورة\nمكافأة على كل زميل تدعوه\nإرشادات فنية من المركز', 'Points on every invoice\nA bonus for every colleague you invite\nTechnical guidance from the center'),
      },
      {
        key: 'contractor',
        enabled: true,
        multiplier: 1,
        name: t('مقاول', 'Contractor'),
        description: t('لشركات ومؤسسات المقاولات بمختلف أحجامها.', 'For contracting companies of every size.'),
        benefits: t('طلبات عروض أسعار لمشاريعك من حسابك\nمتابعة حالة كل طلب\nنقاط على مشتريات المشاريع', 'Quote requests for your projects from your account\nTrack every request\nPoints on project purchases'),
      },
      {
        key: 'engineering_office',
        enabled: true,
        multiplier: 1,
        name: t('مكتب هندسي', 'Engineering office'),
        description: t('للمكاتب الهندسية والاستشارية التي تحدد مواصفات الدهانات.', 'For engineering and consulting offices that specify paint systems.'),
        benefits: t('إحالة عملائك ومشاريعك إلى المركز\nنقاط عند إتمام البيع\nالأوراق الفنية من المصنّع عند الطلب', 'Refer your clients and projects to the center\nPoints when the sale closes\nManufacturer data sheets on request'),
      },
    ],
    steps: [
      { icon: 'clients', title: t('سجّل مرة واحدة', 'Sign up once'), text: t('اختر نوع حسابك وسجّل برقم جوالك. يراجع المركز التسجيل ويفعّله.', 'Choose your account type and sign up with your mobile. The center reviews and activates it.') },
      { icon: 'quotation', title: t('اشترِ واذكر رقمك', 'Buy and give your code'), text: t('اذكر رقم عضويتك أو اعرض الرمز عند الكاشير، أو أضف الفاتورة من حسابك.', 'Give your member code or show the QR at the counter, or add the invoice from your account.') },
      { icon: 'distribution', title: t('أحِل عملاءك', 'Refer customers'), text: t('أرسل بيانات عميل أو شارك رابطك. تُضاف نقاطك عند إتمام البيع.', 'Send a customer\'s details or share your link. Points are added when the sale closes.') },
      { icon: 'supply', title: t('استبدل نقاطك', 'Redeem your points'), text: t('اختر مكافأة والفرع الذي تستلم منه، وتابع طلبك من حسابك.', 'Choose a reward and a branch to collect from, and follow it in your account.') },
    ],
    faq: [
      { question: t('هل التسجيل مجاني؟', 'Is it free to join?'), answer: t('نعم، التسجيل مجاني لكل أنواع الشركاء.', 'Yes, joining is free for every partner type.') },
      { question: t('من يمكنه التسجيل؟', 'Who can join?'), answer: t('المعلّمون والفنيون، وشركات المقاولات، والمكاتب الهندسية والاستشارية.', 'Painters and technicians, contracting companies, and engineering and consulting offices.') },
      { question: t('متى تظهر النقاط في حسابي؟', 'When do points appear?'), answer: t('فور تسجيلها عند الكاشير، أو بعد مراجعة الفاتورة التي أضفتها، أو عند إتمام بيع لعميل أحلته.', 'As soon as they are recorded at the counter, once an invoice you added is reviewed, or when a referred customer\'s sale closes.') },
      { question: t('كيف تُحتسب إحالة العميل؟', 'How is a customer referral credited?'), answer: t('عبر نموذج الإحالة في حسابك أو عندما يطلب العميل عرض سعر من رابطك. أول شريك يحيل العميل يحصل على المكافأة.', 'Through the referral form in your account, or when the customer requests a quote from your link. The first partner to refer a customer gets the reward.') },
      { question: t('نسيت كلمة المرور، ماذا أفعل؟', 'I forgot my password. What now?'), answer: t('تواصل مع فرعك أو عبر واتساب، وسيعيد الموظف تعيينها بعد التحقق من رقمك.', 'Contact your branch or WhatsApp; staff will reset it after checking your number.') },
    ],
    terms: L.doc(
      L.p(t('هذه الشروط نموذج أولي للمراجعة قبل إطلاق البرنامج.', 'These terms are a first draft for review before launch.')),
      L.ul([
        t('النقاط شخصية ولا تُحوَّل إلى نقد ولا تُنقل إلى حساب آخر.', 'Points are personal, cannot be exchanged for cash and cannot be transferred.'),
        t('تُحتسب النقاط على المشتريات المسجلة برقم عضوية الشريك فقط.', "Points are earned only on purchases recorded under the partner's member code."),
        t('تُحتسب مكافأة إحالة العميل بعد إتمام البيع، ولأول شريك يحيل العميل.', 'Customer referral rewards are credited after the sale closes, to the first partner who referred the customer.'),
        t('يحق للمركز رفض أي فاتورة أو إحالة مكررة أو غير صحيحة.', 'The center may reject any duplicate or incorrect invoice or referral.'),
        t('يحق للمركز تعديل المكافآت والقواعد مع إعلان ذلك في هذه الصفحة.', 'The center may change rewards and rules, announcing it on this page.'),
      ]),
    ),
    rules: {
      basis: 'amount',
      unitSize: 10,
      pointsPerUnit: 1,
      currencyLabel: t('ريال سعودي', 'SAR'),
      signupBonus: 100,
      referralBonus: 200,
      claimMaxAgeDays: 30,
      allowClaims: true,
      requireReceipt: false,
      customerReferral: { enabled: true, mode: 'percent', percent: 50, fixedPoints: 0, attributionDays: 30 },
      tiers: [
        { key: 'bronze', name: t('برونزي', 'Bronze'), minPoints: 0, multiplier: 1, color: 'bronze', perks: t('نقطة لكل 10 ريال\nمكافأة الترحيب', '1 point per SAR 10\nWelcome bonus') },
        { key: 'silver', name: t('فضي', 'Silver'), minPoints: 1000, multiplier: 1.1, color: 'silver', perks: t('نقاط إضافية 10% على المشتريات\nأولوية في تجهيز الطلبات', '10% extra purchase points\nPriority order preparation') },
        { key: 'gold', name: t('ذهبي', 'Gold'), minPoints: 5000, multiplier: 1.25, color: 'gold', perks: t('نقاط إضافية 25% على المشتريات\nمكافآت حصرية للفئة الذهبية\nمسؤول حساب مخصص', '25% extra purchase points\nGold-only rewards\nA dedicated account contact') },
      ],
    },
    rewards: [
      { name: t('قسيمة مشتريات 50 ريال', 'SAR 50 purchase voucher'), description: t('تُخصم من فاتورتك القادمة لدى المركز.', 'Deducted from your next invoice at the center.'), pointsCost: 500 },
      { name: t('عدّة أدوات دهان', 'Painting tool kit'), description: t('فرش ورولات وأدوات للاستخدام اليومي.', 'Brushes, rollers and everyday tools.'), pointsCost: 800 },
      { name: t('ملابس عمل', 'Work clothes'), description: t('ملابس عمل تحمل شعار المركز.', 'Work clothes with the center logo.'), pointsCost: 1200 },
      { name: t('قسيمة مشتريات 300 ريال', 'SAR 300 purchase voucher'), description: t('حصرية للفئة الذهبية.', 'For Gold members only.'), pointsCost: 3000, minTier: 'gold' },
    ],
  }
}
