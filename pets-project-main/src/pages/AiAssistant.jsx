import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, Send, Plus, X, Sparkles, Grid, Camera } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Layout from '../components/Layout';
import toast from 'react-hot-toast';
import { api } from '../utils/api';
import { supabase } from '../utils/supabase';

const AiAssistant = () => {
    const { user } = useAuth();
    const [inputText, setInputText] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [selectedImage, setSelectedImage] = useState(null);
    const [selectedPet, setSelectedPet] = useState(null);
    const [userPets, setUserPets] = useState([]);
    const [showPetSelector, setShowPetSelector] = useState(false);
    const messagesEndRef = useRef(null);
    const fileInputRef = useRef(null);

    // Initial greeting message
    const initialGreeting = {
        id: 'initial',
        text: `مرحباً ${user?.name || ''}! أنا مساعدك الذكي في PalVet. 
        كيف يمكنني مساعدتك أنت وأليفك اليوم؟ 
        يمكنك اختيار حيوانك الأليف من القائمة للحصول على استشارة مخصصة له.`,
        isUser: false,
        timestamp: new Date()
    };

    // Load messages from localStorage or use initial greeting
    const [messages, setMessages] = useState(() => {
        const saved = localStorage.getItem('palvet_chat_history_fullpage');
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

    // Save chat history
    useEffect(() => {
        localStorage.setItem('palvet_chat_history_fullpage', JSON.stringify(messages));
    }, [messages]);

    // Fetch user's pets from Supabase
    useEffect(() => {
        const fetchPets = async () => {
            try {
                const { data, error } = await supabase
                    .from('pets')
                    .select('*')
                    .eq('owner_id', user.id);

                if (error) throw error;
                setUserPets(data || []);
            } catch (error) {
                console.error('Error loading pets:', error);
            }
        };
        if (user?.id) {
            fetchPets();
        }
    }, [user]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isLoading]);

    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setSelectedImage(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSendMessage = async (textOverride = null) => {
        const messageText = textOverride || inputText;
        if ((!messageText.trim() && !selectedImage) || isLoading) return;

        const newMessage = {
            id: Date.now(),
            text: messageText,
            image: selectedImage,
            isUser: true,
            timestamp: new Date()
        };

        setMessages(prev => [...prev, newMessage]);
        setInputText('');
        setSelectedImage(null);
        setIsLoading(true);

        try {
            // Build pet context if a pet is selected
            let petContext = null;
            if (selectedPet) {
                petContext = {
                    name: selectedPet.name,
                    type: selectedPet.type,
                    breed: selectedPet.breed,
                    age: selectedPet.age,
                    weight: selectedPet.weight,
                    gender: selectedPet.gender,
                    medicalHistory: selectedPet.medicalHistory || []
                };
            }

            // Simulate AI delay
            await new Promise(resolve => setTimeout(resolve, 1500));

            // Heuristic responses for demo/clean-code state
            let aiResponse = "أهلاً بك! بصفتي مساعد PalVet الذكي، يمكنني مساعدتك في الإجابة على استفساراتك العامة. ";
            if (selectedPet) {
                aiResponse += `بالنسبة لـ ${selectedPet.name}، أنصحك دائماً بمتابعة التطعيمات الدورية. `;
            }
            if (messageText.includes('تعب') || messageText.includes('مريض')) {
                aiResponse = "يؤلمني سماع ذلك. إذا كان أليفك يعاني من أعراض شديدة، يرجى مراجعة أقرب عيادة فوراً. يمكنك العثور عليها في صفحة 'العيادات القريبة'.";
            } else {
                aiResponse += "هل لديك أي استفسار آخر حول التغذية أو الرعاية اليومية؟";
            }

            setMessages(prev => [...prev, {
                id: Date.now() + 1,
                text: aiResponse,
                isUser: false,
                timestamp: new Date()
            }]);

        } catch (error) {
            console.error('Chat error:', error);
            setMessages(prev => [...prev, {
                id: Date.now() + 1,
                text: "عذراً، أواجه مشكلة في الاتصال حالياً. يرجى المحاولة مرة أخرى لاحقاً.",
                isUser: false,
                timestamp: new Date(),
                isError: true
            }]);
        } finally {
            setIsLoading(false);
        }
    };

    const formatTime = (date) => {
        return new Date(date).toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' });
    };

    return (
        <Layout>
            <div className="max-w-4xl mx-auto p-4 md:p-6" dir="rtl">

                {/* Header */}
                <div className="mb-6 flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                            <Sparkles className="text-blue-500" />
                            المساعد البيطري الذكي
                        </h1>
                        <p className="text-gray-500 text-sm mt-1">
                            استشارات فورية مدعومة بالذكاء الاصطناعي لحيواناتك الأليفة
                        </p>
                    </div>
                </div>

                {/* Main Chat Container */}
                <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden flex flex-col h-[calc(100vh-200px)] min-h-[500px]">

                    {/* Pet Selector Bar */}
                    {userPets.length > 0 && (
                        <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50">
                            <div className="flex items-center gap-3">
                                <span className="text-sm font-bold text-gray-700">التحدث عن:</span>
                                {selectedPet ? (
                                    <div className="flex items-center gap-3 bg-blue-100 px-4 py-2 rounded-xl border border-blue-200 shadow-sm transition-all hover:shadow-md">
                                        <img
                                            src={api.getImageUrl(selectedPet.image) || 'https://via.placeholder.com/40'}
                                            alt={selectedPet.name}
                                            className="w-8 h-8 rounded-full object-cover ring-2 ring-white"
                                        />
                                        <div className="flex flex-col leading-tight">
                                            <span className="text-sm font-bold text-blue-900">{selectedPet.name}</span>
                                            <span className="text-[10px] text-blue-700">{selectedPet.type} • {selectedPet.age}</span>
                                        </div>
                                        <button
                                            onClick={() => setSelectedPet(null)}
                                            className="mr-2 p-1 hover:bg-blue-200 rounded-full text-blue-600 transition-colors"
                                        >
                                            <X size={14} />
                                        </button>
                                    </div>
                                ) : (
                                    <div className="relative">
                                        <button
                                            onClick={() => setShowPetSelector(!showPetSelector)}
                                            className="flex items-center gap-2 bg-white px-4 py-2 rounded-xl text-sm font-medium text-gray-600 border border-gray-200 hover:border-blue-300 hover:text-blue-600 hover:bg-blue-50 transition-all shadow-sm"
                                        >
                                            <Plus size={16} />
                                            <span>اختر حيوانك الأليف</span>
                                        </button>

                                        {showPetSelector && (
                                            <div className="absolute top-full right-0 mt-2 w-64 bg-white border border-gray-100 rounded-xl shadow-xl z-20 overflow-hidden animate-in fade-in zoom-in duration-200">
                                                <div className="p-2 bg-gray-50 border-b border-gray-100 text-xs text-gray-500 font-medium">
                                                    حيواناتك المسجلة
                                                </div>
                                                <div className="max-h-60 overflow-y-auto">
                                                    {userPets.map((pet) => (
                                                        <button
                                                            key={pet.id}
                                                            onClick={() => {
                                                                setSelectedPet(pet);
                                                                setShowPetSelector(false);
                                                                toast.success(`تم اختيار ${pet.name}!`);
                                                            }}
                                                            className="w-full flex items-center gap-3 p-3 hover:bg-blue-50 transition-colors border-b border-gray-50 last:border-0 text-right"
                                                        >
                                                            <img
                                                                src={api.getImageUrl(pet.image) || 'https://via.placeholder.com/40'}
                                                                alt={pet.name}
                                                                className="w-10 h-10 rounded-full object-cover border border-gray-200"
                                                            />
                                                            <div>
                                                                <div className="font-bold text-gray-800 text-sm">{pet.name}</div>
                                                                <div className="text-xs text-gray-500">{pet.type}</div>
                                                            </div>
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Messages Area */}
                    <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-[#f8f9fa]">
                        {messages.map((msg) => (
                            <div
                                key={msg.id}
                                className={`flex items-start gap-3 ${msg.isUser ? 'flex-row-reverse' : ''}`}
                            >
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 shadow-sm
                                    ${msg.isUser ? 'bg-blue-600 text-white' : 'bg-white text-green-600 border border-green-100'}`}
                                >
                                    {msg.isUser ? <Grid size={20} /> : <MessageCircle size={20} />}
                                </div>

                                <div className={`flex flex-col max-w-[80%] ${msg.isUser ? 'items-end' : 'items-start'}`}>
                                    <div className={`px-5 py-3.5 rounded-2xl shadow-sm text-sm leading-relaxed whitespace-pre-line
                                        ${msg.isUser
                                            ? 'bg-blue-600 text-white rounded-tr-none'
                                            : 'bg-white border border-gray-100 text-gray-800 rounded-tl-none'
                                        }`}
                                    >
                                        {msg.image && (
                                            <img src={msg.image} alt="Uploaded" className="max-w-[200px] mb-3 rounded-lg border border-white/20" />
                                        )}
                                        {msg.text}
                                    </div>
                                    <span className="text-[10px] text-gray-400 mt-1 px-1">
                                        {formatTime(msg.timestamp)}
                                    </span>
                                </div>
                            </div>
                        ))}

                        {isLoading && (
                            <div className="flex items-start gap-3">
                                <div className="w-10 h-10 rounded-full bg-white border border-green-100 flex items-center justify-center shrink-0">
                                    <MessageCircle size={20} className="text-green-600 animate-pulse" />
                                </div>
                                <div className="bg-white border border-gray-100 px-5 py-4 rounded-2xl rounded-tl-none shadow-sm">
                                    <div className="flex gap-1.5">
                                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                                    </div>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input Area */}
                    <div className="p-4 bg-white border-t border-gray-100">
                        {selectedImage && (
                            <div className="mb-3 relative inline-block">
                                <img src={selectedImage} alt="Preview" className="h-20 rounded-lg border border-gray-200 shadow-sm" />
                                <button
                                    onClick={() => setSelectedImage(null)}
                                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-0.5 hover:bg-red-600 shadow-md"
                                >
                                    <X size={14} />
                                </button>
                            </div>
                        )}

                        <div className="flex gap-3 items-end">
                            <button
                                onClick={() => fileInputRef.current?.click()}
                                className="p-3 bg-gray-50 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all border border-transparent hover:border-blue-100"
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

                            <div className="flex-1 relative">
                                <textarea
                                    value={inputText}
                                    onChange={(e) => setInputText(e.target.value)}
                                    onKeyPress={(e) => {
                                        if (e.key === 'Enter' && !e.shiftKey) {
                                            e.preventDefault();
                                            handleSendMessage();
                                        }
                                    }}
                                    placeholder="اكتب رسالتك..."
                                    className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all resize-none text-sm"
                                    rows="1"
                                    style={{ minHeight: '48px', maxHeight: '120px' }}
                                />
                                <button
                                    onClick={() => handleSendMessage()}
                                    disabled={(!inputText.trim() && !selectedImage) || isLoading}
                                    className="absolute left-2 bottom-2 p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md active:scale-95"
                                >
                                    <Send size={18} />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
};

export default AiAssistant;
