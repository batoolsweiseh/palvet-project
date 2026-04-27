// Import product images
import product1 from '../assets/clinic_stores/2f3f07fd6c7651fc52bb7c2eb3ad0c2a.jpg';
import product2 from '../assets/clinic_stores/02ae3c8eb5ad4a13fefd2480ced6e85a.jpg';
import product3 from '../assets/clinic_stores/6ec289b467f5eeb84b8278fc32c48d13.jpg';
import product4 from '../assets/clinic_stores/79879930893f44cf2814cc127b88f7d9.jpg';
import product5 from '../assets/clinic_stores/7e8a9566b228b7ba83c2d86a088c0a9f.jpg';
import product6 from '../assets/clinic_stores/d98b8af0de82b313481769502d2bbac3.jpg';

export const clinicsData = [
  {
    id: 1,
    name: 'عيادة رويال البيطرية',
    image: 'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?w=800&h=600&fit=crop',
    banner: 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?w=1200&h=400&fit=crop',
    specialty: 'عيادة عامة',
    city: 'نابلس',
    address: 'المنطقة الصناعية، نابلس',
    rating: 4.8,
    reviewCount: 127,
    description: 'عيادة بيطرية متكاملة تقدم أفضل الخدمات الطبية والمنتجات للحيوانات الأليفة',
    productsCount: 15,
    isOpen: true
  },
  {
    id: 2,
    name: 'مركز العناية بالحيوان',
    image: 'https://images.unsplash.com/photo-1532938911079-1b06ac7ceec7?w=800&h=600&fit=crop',
    banner: 'https://images.unsplash.com/photo-1576201836106-db1758fd1c97?w=1200&h=400&fit=crop',
    specialty: 'جراحة وعظام',
    city: 'رام الله',
    address: 'شارع الإرسال، رام الله',
    rating: 4.9,
    reviewCount: 85,
    description: 'متخصصون في الجراحة والعظام، ونوفر منتجات طبية متخصصة',
    productsCount: 12,
    isOpen: true
  },
  {
    id: 3,
    name: 'عيادة الأصدقاء',
    image: 'https://images.unsplash.com/photo-1599443015574-be5fe8a05783?w=800&h=600&fit=crop',
    banner: 'https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?w=1200&h=400&fit=crop',
    specialty: 'تجميل وعناية',
    city: 'الخليل',
    address: 'دوار ابن رشد، الخليل',
    rating: 4.6,
    reviewCount: 92,
    description: 'كل ما يحتاجه حيوانك الأليف من عناية وتجميل ومنتجات رفاهية',
    productsCount: 20,
    isOpen: false
  },
  {
    id: 4,
    name: 'عيادة الشفاء البيطرية',
    image: 'https://images.unsplash.com/photo-1628009368231-760335298457?w=800&h=600&fit=crop',
    banner: 'https://images.unsplash.com/photo-1584132967334-10e028bd69f7?w=1200&h=400&fit=crop',
    specialty: 'طوارئ 24/7',
    city: 'جنين',
    address: 'شارع حيفا، جنين',
    rating: 4.7,
    reviewCount: 150,
    description: 'خدمات طوارئ على مدار الساعة ومنتجات طبية عاجلة',
    productsCount: 18,
    isOpen: true
  }
];

export const productData = [
  {
    id: 1,
    sku: 'ROY-FD-001',
    name: 'طعام قطط جاف ممتاز',
    price: 45.00,
    originalPrice: 55.00,
    image: product1,
    category: 'food',
    clinicId: 1,
    clinicName: 'عيادة رويال البيطرية',
    description: 'طعام قطط جاف عالي الجودة من عيادة رويال، غني بالبروتين والفيتامينات.',
    longDescription: 'طعام قطط جاف ممتاز مصنوع من مكونات طبيعية عالية الجودة. غني بالبروتين الحيواني والأحماض الأمينية الأساسية لدعم صحة العضلات. يحتوي على فيتامينات ومعادن ضرورية لتعزيز المناعة وصحة الفراء.',
    stock: 4,
    rating: 4.5,
    reviewCount: 128,
    features: ['غني بالبروتين', 'يدعم صحة الجهاز الهضمي', 'يعزز صحة الفراء', 'خالي من الألوان الاصطناعية'],
    brand: 'Royal Pet',
    reviews: [
      { id: 1, user: 'أحمد م.', rating: 5, comment: 'قطتي أحبته جداً!', date: '2023-11-15' },
      { id: 2, user: 'سارة ك.', rating: 4, comment: 'جودة ممتازة وسعر مناسب', date: '2023-11-10' }
    ]
  },
  {
    id: 2,
    sku: 'ROY-TY-002',
    name: 'لعبة كرة تفاعلية',
    price: 25.00,
    image: product2,
    category: 'toys',
    clinicId: 1,
    clinicName: 'عيادة رويال البيطرية',
    description: 'كرة تفاعلية ذكية تبقي حيوانك الأليف نشيطاً ومستمتعاً.',
    longDescription: 'كرة ذكية تتحرك تلقائياً وتصدر أصواتاً لجذب انتباه حيوانك الأليف. مصنوعة من مواد آمنة ومتينة. مثالية للقطط والكلاب الصغيرة.',
    stock: 12,
    rating: 4.2,
    reviewCount: 45,
    features: ['حركة تلقائية', 'أضواء LED', 'شحن USB', 'مقاومة للماء'],
    brand: 'SmartPlay',
    reviews: [
      { id: 1, user: 'خالد ع.', rating: 5, comment: 'لعبة رائعة، كلبي لا يمل منها', date: '2023-11-20' }
    ]
  },
  {
    id: 3,
    sku: 'CARE-MD-001',
    name: 'فيتامينات متعددة للكلاب',
    price: 85.00,
    originalPrice: 100.00,
    image: product3,
    category: 'medicine',
    clinicId: 2,
    clinicName: 'مركز العناية بالحيوان',
    description: 'مكمل غذائي شامل لدعم صحة الكلاب ونشاطها.',
    longDescription: 'تركيبة متطورة تحتوي على جميع الفيتامينات والمعادن الأساسية التي يحتاجها كلبك. يدعم صحة المفاصل، القلب، والمناعة. مناسب لجميع الأعمار.',
    stock: 3,
    rating: 4.9,
    reviewCount: 210,
    features: ['شامل الفيتامينات', 'طعم مستساغ', 'سهل الهضم', 'موصى به من الأطباء'],
    brand: 'VetLife',
    reviews: [
      { id: 1, user: 'منى س.', rating: 5, comment: 'لاحظت فرقاً كبيراً في نشاط كلبي', date: '2023-10-05' },
      { id: 2, user: 'عمر ج.', rating: 5, comment: 'منتج ممتاز وطبيعي', date: '2023-11-01' }
    ]
  },
  {
    id: 4,
    sku: 'FRND-AC-005',
    name: 'طوق جلدي فاخر',
    price: 35.00,
    image: product4,
    category: 'accessories',
    clinicId: 3,
    clinicName: 'عيادة الأصدقاء',
    description: 'طوق جلدي أنيق ومتين مع حلقة معدنية قوية.',
    longDescription: 'مصنوع من الجلد الطبيعي عالي الجودة. تصميم مريح لا يسبب الحساسية. متوفر بألوان ومقاسات متعددة.',
    stock: 20,
    rating: 4.6,
    reviewCount: 34,
    features: ['جلد طبيعي', 'حلقة مقاومة للصدأ', 'تصميم أنيق', 'قابل للتعديل'],
    brand: 'Paws & Style',
    reviews: []
  },
  {
    id: 5,
    sku: 'SHFA-FD-003',
    name: 'طعام رطب للقطط الصغيرة',
    price: 12.00,
    image: product5,
    category: 'food',
    clinicId: 4,
    clinicName: 'عيادة الشفاء البيطرية',
    description: 'وجبة متكاملة ولذيذة للقطط الصغيرة.',
    longDescription: 'طعام رطب غني بالمرق وقطع اللحم الطرية. سهل المضغ والهضم للقطط الصغيرة. يدعم النمو الصحي.',
    stock: 50,
    rating: 4.7,
    reviewCount: 156,
    features: ['سهل الهضم', 'غني بالسوائل', 'طعم لا يقاوم', 'بدون مواد حافظة'],
    brand: 'KittyDelight',
    reviews: [
      { id: 1, user: 'ليلى م.', rating: 4, comment: 'قططي تحبه جداً', date: '2023-11-25' }
    ]
  },
  {
    id: 6,
    sku: 'ROY-AC-008',
    name: 'سرير مريح للحيوانات',
    price: 120.00,
    originalPrice: 150.00,
    image: product6,
    category: 'accessories',
    clinicId: 1,
    clinicName: 'عيادة رويال البيطرية',
    description: 'سرير ناعم ومريح يوفر نوماً هانئاً لحيوانك الأليف.',
    longDescription: 'حشوة كثيفة وناعمة تدعم المفاصل. غطاء قابل للإزالة والغسل. تصميم عصري يناسب ديكور المنزل.',
    stock: 5,
    rating: 4.8,
    reviewCount: 67,
    features: ['قابل للغسل', 'دعم العظام', 'قماش ناعم', 'قاعدة مانعة للانزلاق'],
    brand: 'CozyPet',
    reviews: []
  }
];

export const categories = [
  { id: 'all', name: 'جميع المنتجات' },
  { id: 'food', name: 'طعام' },
  { id: 'toys', name: 'ألعاب' },
  { id: 'medicine', name: 'أدوية ومكملات' },
  { id: 'accessories', name: 'إكسسوارات' }
];
