// Enhanced service data with images, descriptions, and durations
export const enhanceServices = (services) => {
    if (!services || !Array.isArray(services)) return [];

    const serviceDetails = {
        'تطعيم': {
            image: 'https://images.unsplash.com/photo-1584036561566-baf8f5f1b144?w=200&auto=format&fit=crop&q=60',
            description: 'تطعيمات شاملة ضد الأمراض الشائعة للحيوانات الأليفة بما في ذلك السعار والطاعون',
            duration: '15-20 دقيقة'
        },
        'فحص دوري': {
            image: 'https://images.unsplash.com/photo-1628009368231-7bb7cfcb0def?w=200&auto=format&fit=crop&q=60',
            description: 'فحص شامل للحالة الصحية العامة للحيوان الأليف مع قياس الوزن والحرارة',
            duration: '20-30 دقيقة'
        },
        'جراحة': {
            image: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=200&auto=format&fit=crop&q=60',
            description: 'عمليات جراحية متنوعة بأحدث التقنيات وتحت إشراف أطباء متخصصين',
            duration: '1-3 ساعات'
        },
        'طوارئ': {
            image: 'https://images.unsplash.com/photo-1516574187841-cb9cc2ca948b?w=200&auto=format&fit=crop&q=60',
            description: 'خدمة طوارئ على مدار الساعة للحالات العاجلة والحرجة',
            duration: 'حسب الحالة'
        },
        'أشعة': {
            image: 'https://images.unsplash.com/photo-1559757175-5700dde675bc?w=200&auto=format&fit=crop&q=60',
            description: 'تصوير بالأشعة السينية لتشخيص الكسور والمشاكل الداخلية',
            duration: '10-15 دقيقة'
        },
        'مختبر': {
            image: 'https://images.unsplash.com/photo-1582719471384-894fbb16e074?w=200&auto=format&fit=crop&q=60',
            description: 'تحاليل مخبرية شاملة للدم والبول والبراز',
            duration: '24-48 ساعة للنتائج'
        },
        'زيارة منزلية': {
            image: 'https://images.unsplash.com/photo-1450778869180-41d0601e046e?w=200&auto=format&fit=crop&q=60',
            description: 'خدمة الزيارة المنزلية لراحة حيوانك الأليف وتوفير الوقت',
            duration: '30-45 دقيقة'
        },
        'تنظيف أسنان': {
            image: 'https://images.unsplash.com/photo-1606214174585-fe31582dc6ee?w=200&auto=format&fit=crop&q=60',
            description: 'تنظيف شامل للأسنان واللثة للحفاظ على صحة الفم',
            duration: '30-45 دقيقة'
        },
        'قص شعر': {
            image: 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=200&auto=format&fit=crop&q=60',
            description: 'قص وتصفيف شعر الحيوانات الأليفة بأحدث الأساليب',
            duration: '45-60 دقيقة'
        },
        'استشارة غذائية': {
            image: 'https://images.unsplash.com/photo-1589924691995-400dc9ecc119?w=200&auto=format&fit=crop&q=60',
            description: 'استشارة متخصصة حول التغذية المثالية لحيوانك الأليف',
            duration: '15-20 دقيقة'
        }
    };

    return services.map((service, index) => {
        // If service already has an image from DB, use it
        if (service.image) {
            return {
                id: service.id || index + 1,
                ...service
            };
        }

        // Try to find a match in serviceDetails (partial match)
        let matchedDetails = {};
        const serviceName = service.name || '';
        for (const [key, details] of Object.entries(serviceDetails)) {
            if (serviceName.includes(key)) {
                matchedDetails = details;
                break;
            }
        }

        return {
            id: service.id || index + 1,
            ...service,
            ...matchedDetails
        };
    });
};
