/**
 * Launch content, taken from the approved preview. Every value here becomes
 * editable CMS data after seeding; nothing on the site reads this file.
 * Unknown business facts (branch addresses, phones, WhatsApp) are left empty
 * on purpose — the site shows "being updated" until staff fill them in.
 */
import { lex } from './lexical'

export type Lang = 'ar' | 'en'
export const tr = (lang: Lang) => (ar: string, en: string) => (lang === 'ar' ? ar : en)

export const FAMILIES = [
  { slug: 'construction', icon: 'exterior', ar: 'دهانات إنشائية', en: 'Construction paints', sAr: 'من مجموعة دهانات الجوهرة.', sEn: 'From the Al Jawhara paints range.' },
  { slug: 'decorative', icon: 'interior', ar: 'دهانات ديكورية', en: 'Decorative paints', sAr: 'من مجموعة دهانات الجوهرة.', sEn: 'From the Al Jawhara paints range.' },
  { slug: 'putty', icon: 'coverage', ar: 'معاجين', en: 'Putties', sAr: 'من مجموعة دهانات الجوهرة.', sEn: 'From the Al Jawhara paints range.' },
  {
    slug: 'waterproofing',
    icon: 'bathrooms',
    ar: 'دهانات العزل المائي',
    en: 'Waterproofing coatings',
    sAr: 'دهانات العزل ضد تسرب المياه للأسطح ودورات المياه والمسابح. من مجموعة دهانات الجوهرة.',
    sEn: 'Coatings against water leaks for roofs, bathrooms and pools. From the Al Jawhara range.',
  },
  { slug: 'industrial', icon: 'marine', ar: 'دهانات صناعية', en: 'Industrial coatings', sAr: 'دهانات صناعية، منها البحرية. من مجموعة دهانات الجوهرة.', sEn: 'Industrial coatings, including marine. From the Al Jawhara range.' },
  { slug: 'road', icon: 'roads', ar: 'دهانات الطرق', en: 'Road marking paints', sAr: 'من مجموعة دهانات الجوهرة.', sEn: 'From the Al Jawhara paints range.' },
  { slug: 'concrete', icon: 'supply', ar: 'دهانات الخرسانات والأعمدة', en: 'Concrete & column coatings', sAr: 'دهانات للخرسانات والأعمدة. من مجموعة دهانات الجوهرة.', sEn: 'Coatings for concrete and columns. From the Al Jawhara range.' },
  { slug: 'varnish', icon: 'wood', ar: 'الورنيش', en: 'Varnish', sAr: 'ورنيش لحماية الخشب. من مجموعة دهانات الجوهرة.', sEn: 'Varnish that protects wood. From the Al Jawhara range.' },
] as const

export const SURFACES: { ar: string; en: string; icon: string; families: string[] }[] = [
  { ar: 'جدار داخلي', en: 'Interior wall', icon: 'interior', families: ['construction', 'decorative'] },
  { ar: 'واجهة خارجية', en: 'Exterior façade', icon: 'exterior', families: ['construction'] },
  { ar: 'سطح أو عزل مائي', en: 'Roof / waterproofing', icon: 'bathrooms', families: ['waterproofing'] },
  { ar: 'دورة مياه', en: 'Bathroom', icon: 'bathrooms', families: ['waterproofing'] },
  { ar: 'مسبح', en: 'Swimming pool', icon: 'bathrooms', families: ['waterproofing'] },
  { ar: 'خشب', en: 'Wood', icon: 'wood', families: ['varnish'] },
  { ar: 'منشأة صناعية أو بحرية', en: 'Industrial or marine', icon: 'marine', families: ['industrial'] },
  { ar: 'طريق أو موقف', en: 'Road or car park', icon: 'roads', families: ['road'] },
  { ar: 'خرسانة وأعمدة', en: 'Concrete & columns', icon: 'supply', families: ['concrete'] },
  { ar: 'تجهيز السطح ومعجنته', en: 'Surface prep & filling', icon: 'coverage', families: ['putty'] },
]

const branch = (slug: string, cityAr: string, cityEn: string) => ({
  slug,
  type: 'branch' as const,
  cityAr,
  cityEn,
  nameAr: `مركز فهمي فضل للتجارة العامة — فرع ${cityAr}`,
  nameEn: `Fahmi Fadl Trading Center — ${cityEn} branch`,
})
const agent = (slug: string, cityAr: string, cityEn: string) => ({
  slug,
  type: 'agent' as const,
  cityAr,
  cityEn,
  nameAr: `وكيل في ${cityAr}`,
  nameEn: `Agent in ${cityEn}`,
  notesAr: 'وكيل للمركز في هذه المدينة. بيانات الوكيل قيد التحديث.',
  notesEn: "The center's agent in this city. Details are being updated.",
})

export const LOCATIONS = [
  {
    slug: 'hq-seiyun',
    type: 'hq' as const,
    cityAr: 'سيئون',
    cityEn: 'Seiyun',
    nameAr: 'مركز فهمي فضل للتجارة العامة — المركز الرئيسي',
    nameEn: 'Fahmi Fadl Trading Center — Head office',
    addressAr: 'شارع المطار، سيئون، حضرموت',
    addressEn: 'Airport Street, Seiyun, Hadramout',
    phone: '05445333',
  },
  branch('br-tarim', 'تريم', 'Tarim'),
  branch('br-shihr', 'الشحر', 'Al Shihr'),
  branch('br-ghaydah', 'الغيضة', 'Al Ghaydah'),
  branch('br-raydah', 'الريدة الشرقية', 'Al Raydah Al Sharqiyah'),
  branch('br-mukalla', 'المكلا', 'Mukalla'),
  agent('ag-aden', 'عدن', 'Aden'),
  agent('ag-socotra', 'سقطرى', 'Socotra'),
  agent('ag-hajrain', 'الهجرين', 'Al Hajrain'),
  agent('ag-marib', 'مأرب', 'Marib'),
  {
    slug: 'upcoming',
    type: 'upcoming' as const,
    cityAr: '—',
    cityEn: '—',
    nameAr: 'فروع قادمة',
    nameEn: 'More branches',
    notesAr: 'تُعلن بعد الاعتماد.',
    notesEn: 'Announced once approved.',
  },
]

const PREP_AR = [
  'نظّف السطح من الغبار والدهون والأملاح.',
  'أزل الطبقات القديمة المتقشرة أو الضعيفة.',
  'عالج الشقوق والثقوب بالمعجون المناسب، واتركه يجف وفق الورقة الفنية.',
  'تأكد أن السطح جاف قبل البدء، حسب ما تحدده الورقة الفنية.',
  'راجع الورقة الفنية: هل يحتاج المنتج إلى طبقة أساس (برايمر)؟',
  'حرّك محتوى العبوة جيدًا، والتزم بنسبة التخفيف المذكورة إن وُجدت.',
  'اعمل في مكان جيد التهوية، واستخدم وسائل الحماية المذكورة على العبوة.',
]
const PREP_EN = [
  'Clean the surface of dust, grease and salts.',
  'Remove old flaking or weak layers.',
  'Fill cracks and holes with a suitable putty and let it dry as the data sheet says.',
  'Make sure the surface is dry before starting, as the data sheet specifies.',
  'Check the data sheet: does the product need a primer?',
  'Stir the can well and follow any stated thinning ratio.',
  'Work in a well-ventilated place and use the protection listed on the can.',
]

const DATASHEET: [string, string, string, string][] = [
  ['مجالات الاستخدام', 'الأسطح والأماكن التي صُمم لها المنتج.', 'Uses', 'The surfaces and places the product is designed for.'],
  ['التغطية التقريبية', 'عدد الأمتار المربعة لكل لتر للطبقة الواحدة. تستخدمها في حاسبة الكمية.', 'Approximate coverage', 'Square metres per litre per coat. Use it in the quantity calculator.'],
  ['زمن الجفاف', 'الوقت قبل اللمس، وقبل الطبقة التالية.', 'Drying time', 'Time before touch, and before the next coat.'],
  ['عدد الطبقات', 'العدد الموصى به من المصنّع.', 'Number of coats', "The manufacturer's recommended number."],
  ['التخفيف', 'المادة المخففة ونسبتها إن وُجدت.', 'Thinning', 'The thinner and its ratio, if any.'],
  ['تجهيز السطح', 'ما يلزم قبل التطبيق، مثل الأساس أو المعجون.', 'Surface preparation', 'What is needed before applying, such as primer or putty.'],
  ['التخزين واحتياطات السلامة', 'ظروف حفظ العبوة ووسائل الحماية.', 'Storage & safety', 'How to store the can and what protection to use.'],
]

export function articles(lang: Lang) {
  const t = tr(lang)
  const L = lex(lang === 'ar' ? 'rtl' : 'ltr')
  return [
    {
      slug: 'surface-prep',
      title: t('تجهيز السطح قبل الدهان', 'Preparing the surface before painting'),
      excerpt: t('خطوات عامة لتجهيز الجدران والأسطح قبل أي دهان، وما تحتاج مراجعته في الورقة الفنية.', 'General steps to prepare walls and surfaces before any paint, and what to check in the data sheet.'),
      body: L.doc(
        L.h2(t('لماذا يبدأ العمل من السطح', 'Why the work starts with the surface')),
        L.p(t('الدهان يلتصق بالسطح الذي تحته. لذلك يبدأ أي عمل جيد بسطح نظيف وجاف ومتماسك، ثم باتباع ما تذكره الورقة الفنية للمنتج.', 'Paint bonds to the surface beneath it. Good work starts with a clean, dry, sound surface, then follows the product data sheet.')),
        L.h2(t('الخطوات العامة', 'General steps')),
        L.ol((lang === 'ar' ? PREP_AR : PREP_EN).slice(0, 5)),
        L.h2(t('قبل أن تفتح العبوة', 'Before you open the can')),
        L.ul([
          t('اقرأ تعليمات التخفيف والخلط على العبوة أو في الورقة الفنية.', 'Read the thinning and mixing instructions on the can or data sheet.'),
          t('جهّز التهوية ووسائل الحماية المذكورة في احتياطات السلامة.', 'Prepare ventilation and the protection listed in the safety notes.'),
          t('إن لم تكن متأكدًا من الصنف المناسب للسطح، اسأل المركز قبل الشراء.', 'If you are unsure which item suits the surface, ask the center before buying.'),
        ]),
        L.p(t('راجع الورقة الفنية للمنتج المعتمدة من المصنّع.', "Always check the manufacturer's approved data sheet.")),
      ),
    },
    {
      slug: 'read-data-sheet',
      title: t('كيف تقرأ الورقة الفنية للمنتج', 'How to read a product data sheet'),
      excerpt: t('أهم أقسام الورقة الفنية من المصنّع، وكيف تستخدم رقم التغطية في حساب الكمية.', "The key sections of the manufacturer's data sheet, and how to use coverage to estimate quantity."),
      body: L.doc(
        L.h2(t('الورقة الفنية هي المرجع', 'The data sheet is the reference')),
        L.p(t('الورقة الفنية من المصنّع هي المرجع لأي رقم. هذه أهم أقسامها:', "The manufacturer's data sheet is the reference for any figure. These are its key sections:")),
        L.ul(DATASHEET.map(([a, b, c, d]) => (lang === 'ar' ? `${a}: ${b}` : `${c}: ${d}`))),
        L.h2(t('من التغطية إلى الكمية', 'From coverage to quantity')),
        L.p(t('اضرب المساحة الصافية في عدد الطبقات، ثم اقسم الناتج على التغطية (م² لكل لتر). الحاسبة في صفحة المنتجات تقوم بذلك تلقائيًا.', 'Multiply the net area by the number of coats, then divide by coverage (m² per litre). The calculator on the products page does this for you.')),
      ),
    },
    {
      slug: 'choose-family',
      title: t('اختيار عائلة المنتج حسب الاستخدام', 'Choosing a product family by use'),
      excerpt: t('كيف تبدأ السؤال عن الدهان المناسب: من السطح ومكانه إلى عائلة المنتج.', 'How to start asking for the right paint: from the surface and its location to the product family.'),
      body: L.doc(
        L.h2(t('ابدأ من السطح', 'Start with the surface')),
        L.p(t('حدد نوع السطح ومكانه: داخلي أم خارجي، معرّض للماء أم لا، خرسانة أم خشب أم معدن.', 'Identify the surface and where it is: inside or outside, exposed to water or not, concrete, wood or metal.')),
        L.h2(t('ثم العائلة المناسبة', 'Then the right family')),
        L.p(t('استخدم دليل «ماذا تريد أن تدهن؟» لمعرفة العائلة المقترحة، ثم اطلب عرض سعر ليؤكد المركز الصنف المناسب.', 'Use the "What do you want to paint?" guide to see the suggested family, then request a quote so the center confirms the right item.')),
      ),
    },
  ]
}

export { PREP_AR, PREP_EN, DATASHEET }
