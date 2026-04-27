import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Bot, Sparkles, ShoppingBag, Info, ChevronLeft, Heart, Stethoscope, Clock, ShieldCheck, Trash2, Camera, Image as ImageIcon, Plus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

/**
 * Advanced Intelligent AI Chatbot for PalVet
 * Features:
 * 1. Persistent Conversations (localStorage)
 * 2. Image-Based Queries (Upload & Preview)
 * 3. Hybrid Response System (Local Rules + Remote AI)
 * 4. Product Recommendations with Images
 * 5. Session Management (New Chat)
 */
const AIChatbot = () => {
    const { user } = useAuth();
    const [isOpen, setIsOpen] = useState(false);
    const [inputText, setInputText] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [selectedImage, setSelectedImage] = useState(null);
    const [selectedPet, setSelectedPet] = useState(null);
    const [userPets, setUserPets] = useState([]);
    const [showPetSelector, setShowPetSelector] = useState(false);

    const messagesEndRef = useRef(null);
    const fileInputRef = useRef(null);

    // --- Persistence & Initial State ---
    const initialGreeting = {
        id: 'initial',
        text: `مرحباً ${user?.name || ''}! أنا مساعدك الذكي في PalVet. كيف يمكنني مساعدتك أنت وأليفك اليوم؟ يمكنك أيضاً رفع صورة لأليفك للحصول على استشارة أدق.`,
        isUser: false,
        timestamp: new Date()
    };

    const [messages, setMessages] = useState(() => {
        const saved = localStorage.getItem('palvet_chat_history');
        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                return parsed.map(m => ({ ...m, timestamp: new Date(m.timestamp) }));
            } catch (e) {
                return [initialGreeting];
            }
        }
        return [initialGreeting];
    });

    useEffect(() => {
        localStorage.setItem('palvet_chat_history', JSON.stringify(messages));
    }, [messages]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        if (isOpen) {
            scrollToBottom();
        }
    }, [messages, isOpen, isLoading]);

    // --- Advanced Knowledge Base & Medication Engine ---
    const MEDICATIONS_DB = [
        {
            condition: 'إسهال',
            keywords: ['اسهال', 'ليونه', 'diarrhea'],
            productName: 'Canidiar (كانيديار)',
            price: '35 ₪',
            description: 'لعلاج الإسهال واضطرابات الجهاز الهضمي عند الكلاب والقطط.',
            animal: 'الكلاب والقطط',
            image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=200&h=200&fit=crop', // Generic medicine image
            link: '/store?search=Canidiar'
        },
        {
            condition: 'ديدان',
            keywords: ['دود', 'ديدان', 'worms'],
            productName: 'Dewormer Tab',
            price: '20 ₪',
            description: 'طارد للديدان المعوية واسع الطيف للديدان الأسطوانية والشريطية.',
            animal: 'عام',
            image: 'https://images.unsplash.com/photo-1631549916768-4119b4556ca5?w=200&h=200&fit=crop', // Tablets image
            link: '/store?search=Dewormer'
        },
        {
            condition: 'فيتامينات',
            keywords: ['ضعف', 'فيتامين', 'vitals', 'vitamins'],
            productName: 'VetLife Multivitamins',
            price: '85 ₪',
            description: 'مكمل غذائي شامل لدعم صحة الأليف ونشاطه وحيوية الفراء.',
            animal: 'الكلاب',
            image: 'https://images.unsplash.com/photo-1626242342573-0635da2a9c39?w=200&h=200&fit=crop', // Supplements image
            link: '/store?search=VetLife'
        }
    ];

    const KNOWLEDGE_BASE = {
        emergencies: [
            {
                keys: ['كسر', 'مكسور', 'مكسوره', 'منكسر', 'بتعرج', 'رجلها بتوجعها', 'broken', 'fracture', 'limping', 'injur'],
                response: "🚨 **إسعافات أولية للكسور (حالة طارئة):**\n1. لا تحاول تحريك العظمة المكسورة أو تجبيرها بنفسك.\n2. ثبت الأليف في قفص ضيق لمنع الحركة تماماً.\n3. إذا كان هناك نزيف، اضغط عليه بقطعة قماش نظيفة.\n4. **توجه للطبيب البيطري فوراً** لإجراء أشعة. الكسور حالة طارئة لا تعالج في المنزل."
            },
            {
                keys: ['تسمم', 'سم', 'اكلت شي غلط', 'مسموم', 'poison', 'toxic', 'ate something'],
                response: "🚨 **حالة تسمم طارئة:**\n1. لا تجبر أليفك على القيء إلا إذا طلب منك الطبيب.\n2. حاول تحديد المادة التي أكلها (نبات، دواء، منظفات).\n3. وفر له ماء شرب نظيف إذا كان واعياً.\n4. **توجه لأقرب عيادة طوارئ فوراً** ومعك عينة من المادة السامة إن أمكن."
            },
            {
                keys: ['نزيف', 'دم', 'بيطلع دم', 'مجروح', 'bleeding', 'blood', 'hurt'],
                response: "🚨 **إيقاف النزيف:**\n1. اضغط بقوة على الجرح بقطعة قماش نظيفة لمدة 5 دقائق.\n2. لا ترفع القماش لتفقد الجرح.\n3. **توجه للطبيب فوراً** إذا كان الجرح عميقاً."
            }
        ],
        guidance: [
            {
                keys: ['حجز', 'موعد', 'بدي دكتور', 'اروح عند', 'book', 'appointment', 'visit', 'doctor'],
                response: "لحجز موعد بسهولة:\n1. من القائمة الجانبية اختر 'العيادات القريبة'.\n2. اختر العيادة المناسبة لك.\n3. اضغط على 'حجز موعد' واختر الوقت المتاح."
            },
            {
                keys: ['اضافه حيوان', 'حيوان جديد', 'عندي قطه', 'عندي كلب', 'سجلت', 'add pet', 'new pet', 'register pet'],
                response: "لإضافة أليفك الجديد لبروفايلك:\n1. ادخل على صفحة 'حيواناتي' من القائمة الجانبية.\n2. اضغط على زر 'إضافة حيوان جديد'.\n3. سجل البيانات لسهولة متابعة حالته الصحية لاحقاً."
            }
        ],
        products: [
            {
                keys: ['اكل', 'طعام', 'شو اطعميه', 'جوعان', 'food', 'diet', 'eat', 'hungry'],
                response: "لدينا تشكيلة واسعة من الطعام الصحي (Dry & Wet Food) في 'المتجر'. \nنصيحة: ابحث عن طعام غني بالبروتين ومناسب لعمر أليفك."
            },
            {
                keys: ['رمل', 'ليتر', 'ريحه', 'تواليت', 'litter', 'smell', 'toilet', 'sand'],
                response: "يتوفر في المتجر أنواع رمل طبية (Scented/Unscented) تمتص الروائح وتمنع البكتيريا. تفضل بزيارة قسم الإكسسوارات في المتجر."
            }
        ]
    };

    const normalizeText = (text) => {
        return text.toLowerCase()
            .replace(/[أإآ]/g, 'ا')
            .replace(/ة/g, 'ه')
            .replace(/ى/g, 'ي')
            .replace(/[^\w\s\u0600-\u06FF]/g, '')
            .trim();
    };

    const getLocalResponse = (input) => {
        const text = normalizeText(input);

        // 1. Check Medications & Health Issues
        const medMatch = MEDICATIONS_DB.find(med => med.keywords.some(k => text.includes(k)));
        if (medMatch) {
            return {
                text: `بالنسبة لمشكلة (${medMatch.condition})، يتوفر لدينا دواء مستهدف في المتجر:`,
                product: medMatch
            };
        }

        // 2. Check Emergencies & Guidance
        for (const category in KNOWLEDGE_BASE) {
            for (const item of KNOWLEDGE_BASE[category]) {
                if (item.keys.some(k => text.includes(k))) return { text: item.response };
            }
        }

        // 3. Smart Greetings & Small Talk
        if (/(مرحبا|هلا|السلام|كيفك|صباح|مساء|hi|hello|hey|how are you|good morning)/.test(text)) {
            const greetings = [
                `أهلاً بك ${user?.name || ''}! 👋 كيف يمكنني مساعدتك أنت وأليفك اليوم؟`,
                `يا هلا! 😊 أنا مساعدك الذكي في PalVet، جاهز للإجابة على تساؤلاتك الصحية والتقنية.`,
                `وعليكم السلام! 🐾 كيف حال صديقك الأليف اليوم؟ هل تود الاستفسار عن دواء أو حجز موعد؟`
            ];
            const greeting = greetings[Math.floor(Math.random() * greetings.length)];
            return { text: greeting };
        }

        if (text.length < 3 && !selectedImage) return { text: "أنا معك، تفضل بسؤالك وسأبذل قصارى جهدي لمساعدتك." };

        return null;
    };

    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => setSelectedImage(reader.result);
            reader.readAsDataURL(file);
        }
    };

    const handleNewChat = () => {
        if (window.confirm('هل تريد مسح المحادثة الحالية وبدء محادثة جديدة؟')) {
            setMessages([initialGreeting]);
            localStorage.removeItem('palvet_chat_history');
            toast.success('تم بدء محادثة جديدة');
        }
    };

    const handleSendMessage = async (text = inputText) => {
        const messageToSend = text.trim();
        if (!messageToSend && !selectedImage) return;

        const userMsg = {
            id: Date.now(),
            text: messageToSend,
            image: selectedImage,
            isUser: true,
            timestamp: new Date()
        };

        setMessages(prev => [...prev, userMsg]);
        setInputText('');
        setSelectedImage(null);
        setIsLoading(true);

        // 1. Image context simulation
        if (userMsg.image && !messageToSend) {
            setTimeout(() => {
                setMessages(prev => [...prev, {
                    id: Date.now() + 1,
                    text: "لقد استلمت صورة أليفك. يبدو جميلاً! كيف يمكنني مساعدتك بخصوص حالته الصحية؟ هل يعاني من أعراض معينة؟",
                    isUser: false,
                    timestamp: new Date()
                }]);
                setIsLoading(false);
            }, 1000);
            return;
        }

        // 2. Try Local Logic (Instant & Guaranteed)
        const result = getLocalResponse(messageToSend);
        if (result) {
            setTimeout(() => {
                setMessages(prev => [...prev, {
                    id: Date.now() + 1,
                    text: result.text,
                    isUser: false,
                    timestamp: new Date(),
                    product: result.product
                }]);
                setIsLoading(false);
            }, 700);
            return;
        }

        try {
            const response = await fetch(`http://${window.location.hostname}:8000/chat`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: messageToSend, hasImage: !!userMsg.image }),
            });

            if (!response.ok) throw new Error('Offline');
            const data = await response.json();

            setMessages(prev => [...prev, {
                id: Date.now() + 1,
                text: data.response,
                isUser: false,
                timestamp: new Date(),
                recommendations: data.recommendations || []
            }]);
        } catch (error) {
            setMessages(prev => [...prev, {
                id: Date.now() + 1,
                text: "أنا أفهمك، لكنني أحتاج للاتصال بمحرك الذكاء الاصطناعي للإجابة على هذا السؤال بدقة. حالياً يمكنك سؤالي عن (الأدوية، الطوارئ، الحجز، أو المتجر).",
                isUser: false,
                timestamp: new Date()
            }]);
        } finally {
            setIsLoading(false);
        }
    };

    const quickActions = [
        { text: 'إسعافات أولية', icon: Heart, query: 'اريد نصائح اسعافات اولية' },
        { text: 'كيفية الحجز', icon: Clock, query: 'كيف اقوم بحجز موعد؟' },
        { text: 'أفضل الأطعمة', icon: ShoppingBag, query: 'اقترح لي افضل انواع الطعام' },
        { text: 'دليل الاستخدام', icon: Info, query: 'كيف استخدم الموقع؟' }
    ];

    return (
        <div className="fixed bottom-6 right-6 z-[9999] flex flex-col items-end font-sans" dir="rtl">
            {/* Chat Window */}
            {isOpen && (
                <div className="mb-4 w-[350px] md:w-[420px] h-[600px] bg-white rounded-3xl shadow-2xl border border-gray-100 flex flex-col overflow-hidden animate-in slide-in-from-bottom-8 duration-500 ease-out">
                    {/* Premium Header */}
                    <div className="bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 p-5 text-white relative flex justify-between items-center group">
                        <div className="flex items-center gap-4">
                            <div className="relative">
                                <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-md border border-white/30 shadow-lg">
                                    <Bot size={28} className="text-white" />
                                </div>
                                <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-400 border-2 border-blue-700 rounded-full"></div>
                            </div>
                            <div>
                                <h3 className="font-bold text-sm tracking-wide">مساعد PalVet الذكي</h3>
                                <p className="text-[10px] text-blue-100 flex items-center gap-1 opacity-80">
                                    <Sparkles size={10} /> متصل وصورة أليفك مهمة لنا
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <button
                                onClick={handleNewChat}
                                title="محادثة جديدة"
                                className="p-2 hover:bg-white/10 rounded-xl transition-all opacity-0 group-hover:opacity-100 translate-x-1"
                            >
                                <Trash2 size={18} />
                            </button>
                            <button
                                onClick={() => setIsOpen(false)}
                                className="p-2 hover:bg-white/10 rounded-xl transition-all"
                            >
                                <X size={20} />
                            </button>
                        </div>
                    </div>

                    {/* Messages Area */}
                    <div className="flex-1 overflow-y-auto p-5 space-y-5 bg-slate-50/50 scroll-smooth">
                        {messages.map((msg) => (
                            <div key={msg.id} className={`flex ${msg.isUser ? 'justify-end' : 'justify-start'} group animate-in fade-in duration-300`}>
                                <div className={`max-w-[85%] p-4 rounded-2xl text-sm leading-relaxed shadow-sm transition-all hover:shadow-md ${msg.isUser
                                    ? 'bg-blue-600 text-white rounded-tr-none'
                                    : 'bg-white text-gray-800 border border-blue-50 rounded-tl-none'
                                    }`}>
                                    {/* Handle User-Uploaded Image in bubble */}
                                    {msg.image && (
                                        <div className="mb-3 rounded-xl overflow-hidden shadow-inner bg-gray-100 border border-white/20 max-h-48">
                                            <img src={msg.image} alt="Uploaded pet" className="w-full h-full object-cover" />
                                        </div>
                                    )}
                                    {msg.text && <p className="whitespace-pre-line">{msg.text}</p>}

                                    {/* Product Recommendation Card */}
                                    {msg.product && (
                                        <div className="mt-4 bg-gray-50 rounded-xl p-3 border border-blue-100 animate-in slide-in-from-bottom-2 duration-500">
                                            <div className="flex items-center gap-3 mb-2">
                                                <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center shadow-sm overflow-hidden flex-shrink-0">
                                                    {msg.product.image ? (
                                                        <img src={msg.product.image} alt={msg.product.productName} className="w-full h-full object-cover" />
                                                    ) : (
                                                        <ShoppingBag size={20} className="text-blue-600" />
                                                    )}
                                                </div>
                                                <div>
                                                    <h4 className="font-bold text-[11px] text-blue-900 leading-tight">{msg.product.productName}</h4>
                                                    <p className="text-[10px] text-emerald-600 font-bold mt-0.5">{msg.product.price}</p>
                                                </div>
                                            </div>
                                            <p className="text-[10px] text-gray-600 mb-3">{msg.product.description}</p>
                                            <div className="flex gap-2">
                                                <button
                                                    onClick={() => {
                                                        window.location.href = msg.product.link;
                                                    }}
                                                    className="flex-1 bg-blue-600 text-white py-1.5 rounded-lg text-[10px] font-bold hover:bg-blue-700 transition-colors"
                                                >
                                                    عرض في المتجر
                                                </button>
                                                <button
                                                    onClick={() => {
                                                        // This would typically call addToCart from context
                                                        toast.success('تم الإضافة للسلة بنجاح!');
                                                    }}
                                                    className="flex-1 bg-white text-blue-600 border border-blue-200 py-1.5 rounded-lg text-[10px] font-bold hover:bg-blue-50 transition-colors"
                                                >
                                                    إضافة للسلة
                                                </button>
                                            </div>
                                        </div>
                                    )}

                                    <span className={`text-[10px] mt-2 block opacity-60 ${msg.isUser ? 'text-right' : 'text-left'}`}>
                                        {msg.timestamp.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}
                                    </span>
                                </div>
                            </div>
                        ))}
                        {isLoading && (
                            <div className="flex justify-start">
                                <div className="bg-white border border-blue-50 p-4 rounded-2xl rounded-tl-none shadow-sm flex gap-1.5 items-center">
                                    <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce"></div>
                                    <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                                    <div className="w-1.5 h-1.5 bg-blue-600 rounded-full animate-bounce [animation-delay:0.4s]"></div>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Quick Actions Scroll */}
                    <div className="px-4 py-3 flex gap-2 overflow-x-auto no-scrollbar bg-white border-t border-gray-50 scroll-smooth">
                        {quickActions.map((action, i) => (
                            <button
                                key={i}
                                onClick={() => handleSendMessage(action.query)}
                                className="whitespace-nowrap flex items-center gap-2 px-4 py-2 bg-blue-50/50 hover:bg-blue-600 hover:text-white text-blue-700 rounded-xl text-xs font-bold transition-all border border-blue-100/50 flex-shrink-0"
                            >
                                <action.icon size={14} />
                                {action.text}
                            </button>
                        ))}
                    </div>

                    {/* Modern Input Area */}
                    <div className="p-5 bg-white border-t border-gray-100 shadow-[0_-5px_20px_rgba(0,0,0,0.02)]">
                        {/* Image Preview before sending */}
                        {selectedImage && (
                            <div className="mb-3 relative inline-block group">
                                <img src={selectedImage} className="w-16 h-16 rounded-xl object-cover border-2 border-blue-500 shadow-lg" alt="Preview" />
                                <button
                                    onClick={() => setSelectedImage(null)}
                                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow-lg hover:scale-110 transition-all"
                                >
                                    <X size={12} />
                                </button>
                            </div>
                        )}




                        <div className="flex gap-2">
                            {/* Upload Button */}
                            <button
                                onClick={() => fileInputRef.current?.click()}
                                className="p-3 bg-gray-50 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-2xl transition-all border border-transparent hover:border-blue-100"
                                title="إرفاق صورة"
                            >
                                <Camera size={22} />
                            </button>
                            <input
                                type="file"
                                ref={fileInputRef}
                                onChange={handleImageUpload}
                                accept="image/*"
                                className="hidden"
                            />

                            <div className="relative flex-1 group">
                                <input
                                    type="text"
                                    value={inputText}
                                    onChange={(e) => setInputText(e.target.value)}
                                    onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                                    placeholder="كيف يمكنني مساعدتك..."
                                    className="w-full pr-4 pl-12 py-3.5 bg-gray-50 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all border border-transparent focus:border-blue-100 shadow-inner"
                                />
                                <button
                                    onClick={() => handleSendMessage()}
                                    disabled={(!inputText.trim() && !selectedImage) || isLoading}
                                    className="absolute left-2 top-1.5 p-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-50 transition-all shadow-md active:scale-95"
                                >
                                    <Send size={18} />
                                </button>
                            </div>
                        </div>

                        {/* Quick Prompts */}
                        <div className="mt-3 flex gap-2 overflow-x-auto no-scrollbar py-1">
                            {quickActions.map((action, i) => (
                                <button
                                    key={i}
                                    onClick={() => handleSendMessage(action.query)}
                                    className="whitespace-nowrap px-3 py-1.5 bg-blue-50 text-blue-700 rounded-lg text-[10px] font-bold border border-blue-100/50 hover:bg-blue-600 hover:text-white transition-all"
                                >
                                    {action.text}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* Premium Floating Button */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={`w-16 h-16 rounded-[22px] shadow-2xl flex items-center justify-center transition-all duration-500 hover:scale-105 active:scale-95 group relative ${isOpen ? 'bg-white text-blue-600 rotate-90 shadow-blue-100' : 'bg-blue-600 text-white shadow-blue-200'
                    }`}
            >
                {isOpen ? <X size={32} /> : (
                    <div className="relative">
                        <MessageCircle size={32} className="group-hover:scale-110 transition-transform" />
                        <Sparkles size={14} className="absolute -top-1 -right-1 text-yellow-300 animate-pulse" />
                    </div>
                )}
                {!isOpen && (
                    <span className="absolute -top-2 -right-2 flex h-5 w-5">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-5 w-5 bg-blue-500 border-2 border-white text-[10px] text-white flex items-center justify-center font-bold shadow-sm">
                            1
                        </span>
                    </span>
                )}
            </button>
        </div>
    );
};

export default AIChatbot;
