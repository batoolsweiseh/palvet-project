// src/data/clinicsData.js

import royalImage from '../assets/images/royal.jpg';
import papaganImage from '../assets/images/papagan.jpg';
import hotvetImage from '../assets/images/hotvet.jpg';



export const clinicsData = [
  {
    id: 1,
    name: 'عيادة رويال البيطرية',
    image: royalImage,
    specialty: 'عيادة عامة',
    city: 'نابلس',
    address: 'المنطقة الصناعية، نابلس',
    distance: '2.5 كم',
    rating: 4.8,
    reviewCount: 127,
    openingHours: '24/7',
    currentStatus: 'open',
    phone: '+970599123456',
    hasHomeVisit: false,
    homeVisitPrice: 0,
    services: [
      { name: 'تطعيم', price: 50, popular: true },
      { name: 'فحص دوري', price: 30, popular: true },
      { name: 'جراحة', price: 200, popular: false },
      { name: 'طوارئ', price: 100, popular: true },
      { name: 'أشعة', price: 80, popular: false },
      { name: 'مختبر', price: 60, popular: true },
      { name: 'زيارة منزلية', price: 80, popular: true, isHomeVisit: true }
    ],
    isOpen: true,
    description: 'عيادة بيطرية متكاملة تقدم أفضل الخدمات الطبية للحيوانات الأليفة مع طاقم طبي متخصص وأجهزة حديثة. نوفر خدمة الزيارة المنزلية لراحة عملائنا.',
    reviews: [
      {
        id: 1,
        userName: 'أحمد محمد',
        rating: 5,
        comment: 'خدمة ممتازة وطاقم طبي محترف، عالجوا قطتي بكل احترافية وسرعة',
        date: '2024-01-15',
        userPet: 'قطة',
        likes: 12,
        isLiked: false
      }
    ],
    workingHours: [
      { day: 'السبت - الخميس', hours: '8:00 ص - 10:00 م' },
      { day: 'الجمعة', hours: '4:00 م - 10:00 م' }
    ]
  },
  {
    id: 2,
    name: 'عيادة بابغان البيطرية',
    image: papaganImage,
    specialty: 'عيادة عامة',
    city: 'نابلس',
    address: 'زواتا,  نابلس',
    distance: '2.5 كم',
    rating: 4.8,
    reviewCount: 127,
    openingHours: '24/7',
    currentStatus: 'open',
    phone: '+970599123456',
    hasHomeVisit: false,
    homeVisitPrice: 0,
    services: [
      { name: 'تطعيم', price: 50, popular: true },
      { name: 'فحص دوري', price: 30, popular: true },
      { name: 'جراحة', price: 200, popular: false },
      { name: 'طوارئ', price: 100, popular: true },
      { name: 'أشعة', price: 80, popular: false },
      { name: 'مختبر', price: 60, popular: true },
      { name: 'زيارة منزلية', price: 80, popular: true, isHomeVisit: true }
    ],
    isOpen: true,
    description: 'عيادة بيطرية متكاملة تقدم أفضل الخدمات الطبية للحيوانات الأليفة مع طاقم طبي متخصص وأجهزة حديثة.',
    reviews: [
      {
        id: 1,
        userName: 'أحمد محمد',
        rating: 5,
        comment: 'خدمة ممتازة وطاقم طبي محترف، عالجوا قطتي بكل احترافية وسرعة',
        date: '2024-01-15',
        userPet: 'قطة',
        likes: 12,
        isLiked: false
      }
    ],
    workingHours: [
      { day: 'السبت - الخميس', hours: '8:00 ص - 10:00 م' },
      { day: 'الجمعة', hours: '4:00 م - 10:00 م' }
    ]
  },

  {
    id: 3,
    name: 'عيادة هوت فيت البيطرية',
    image: hotvetImage,
    specialty: 'عيادة عامة',
    city: 'نابلس',
    address: 'المخفية,  نابلس',
    distance: '2.5 كم',
    rating: 4.8,
    reviewCount: 127,
    openingHours: '24/7',
    currentStatus: 'open',
    phone: '+970599123456',
    hasHomeVisit: false,
    homeVisitPrice: 0,
    services: [
      { name: 'تطعيم', price: 50, popular: true },
      { name: 'فحص دوري', price: 30, popular: true },
      { name: 'جراحة', price: 200, popular: false },
      { name: 'طوارئ', price: 100, popular: true },
      { name: 'أشعة', price: 80, popular: false },
      { name: 'مختبر', price: 60, popular: true },
      { name: 'زيارة منزلية', price: 80, popular: true, isHomeVisit: true }
    ],
    isOpen: true,
    description: 'عيادة بيطرية متكاملة تقدم أفضل الخدمات الطبية للحيوانات الأليفة مع طاقم طبي متخصص وأجهزة حديثة.',
    reviews: [
      {
        id: 1,
        userName: 'أحمد محمد',
        rating: 5,
        comment: 'خدمة ممتازة وطاقم طبي محترف، عالجوا قطتي بكل احترافية وسرعة',
        date: '2024-01-15',
        userPet: 'قطة',
        likes: 12,
        isLiked: false
      }
    ],
    workingHours: [
      { day: 'السبت - الخميس', hours: '8:00 ص - 10:00 م' },
      { day: 'الجمعة', hours: '4:00 م - 10:00 م' }
    ]
  },



  // ... باقي العيادات
];

export const cities = [
  'all', 'نابلس', 'رام الله', 'جنين', 'الخليل', 'بيت لحم', 'طولكرم', 'قلقيلية'
];

export const specialties = [
  'all', 'عيادة عامة', 'عيادة طوارئ', 'عيادة جراحة', 'عيادة أسنان',
  'عيادة جلدية', 'عيادة عيون', 'عيادة قلب', 'عيادة عظام'
];

export const workingHours = [
  'all', 'مفتوح الآن', '24 ساعة', 'صباحاً (6ص - 12م)',
  'مساءً (12م - 6م)', 'مسائي (6م - 12ص)'
];

export const allServices = [
  'تطعيم', 'فحص دوري', 'جراحة', 'طوارئ', 'أشعة', 'مختبر',
  'تنظيف أسنان', 'علاج طبيعي', 'رعاية مكثفة', 'استشارة غذائية',
  'تخدير', 'مستوصف', 'زيارة منزلية'
];
