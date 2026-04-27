import { useState, useRef, useEffect } from 'react';
import { Send, Stethoscope, AlertTriangle, Heart, Utensils, Pill, Calendar, Bot, User, Sparkles, MessageCircle, Info } from 'lucide-react';
import Layout from '../components/Layout';
import { api } from '../utils/api';

// Reusable Button Component
const Button = ({ children, variant = 'primary', size = 'md', className = '', ...props }) => {
  const baseStyles = 'font-medium rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed';

  const variants = {
    primary: 'bg-green-600 text-white hover:bg-green-700 focus:ring-green-500',
    secondary: 'bg-gray-200 text-gray-900 hover:bg-gray-300 focus:ring-gray-500',
    outline: 'border border-gray-300 text-gray-700 hover:bg-gray-50 focus:ring-green-500'
  };

  const sizes = {
    sm: 'px-3 py-2 text-sm',
    md: 'px-4 py-2.5 text-base',
    lg: 'px-6 py-3 text-lg'
  };

  return (
    <button
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

// Quick Actions Component
const QuickActions = ({ onActionClick }) => {
  const actions = [
    { icon: Stethoscope, label: 'فحص الأعراض', query: 'أريد فحص الأعراض التي تظهر على حيواني الأليف' },
    { icon: AlertTriangle, label: 'الإسعافات الأولية', query: 'ما هي الإسعافات الأولية التي يمكنني تقديمها؟' },
    { icon: Heart, label: 'مشاكل السلوك', query: 'لاحظت بعض التغيرات في سلوك حيواني الأليف' },
    { icon: Utensils, label: 'التغذية السليمة', query: 'ما هي التغذية المناسبة لحيواني الأليف؟' },
    { icon: Pill, label: 'الأدوية الشائعة', query: 'ما هي الأدوية الشائعة التي قد يحتاجها حيواني الأليف؟' },
    { icon: Calendar, label: 'متى أزور الطبيب', query: 'متى يجب أن أزور الطبيب البيطري؟' }
  ];

  return (
    <div className="mb-8 bg-white/50 backdrop-blur-sm p-6 rounded-2xl border border-green-100 shadow-sm">
      <div className="flex items-center gap-2 mb-4 justify-end">
        <h3 className="text-lg font-bold text-gray-800">اقتراحات سريعة</h3>
        <Sparkles className="w-5 h-5 text-green-600" />
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {actions.map((action, index) => (
          <button
            key={index}
            onClick={() => onActionClick(action.query)}
            className="group bg-white hover:bg-green-50 border border-gray-100 rounded-xl p-4 transition-all duration-300 hover:shadow-md hover:border-green-200 flex flex-col items-center justify-center gap-3"
          >
            <div className="p-2 rounded-lg bg-green-50 group-hover:bg-green-100 transition-colors">
              <action.icon className="w-6 h-6 text-green-600 transition-transform group-hover:scale-110" />
            </div>
            <span className="text-xs font-semibold text-gray-600 text-center tracking-tight leading-4">{action.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

// Message Component
const Message = ({ message, isUser }) => {
  return (
    <div className={`flex items-end gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'} mb-6 group`}>
      <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center shadow-sm border transition-transform duration-300 group-hover:scale-110 ${isUser ? 'bg-green-100 border-green-200' : 'bg-gray-100 border-gray-200'
        }`}>
        {isUser ? <User className="w-5 h-5 text-green-700" /> : <Bot className="w-5 h-5 text-gray-700" />}
      </div>
      <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} max-w-[75%]`}>
        <div
          className={`px-5 py-3.5 rounded-2xl shadow-sm leading-relaxed text-right relative ${isUser
              ? 'bg-green-600 text-white rounded-br-none'
              : 'bg-white border border-gray-100 text-gray-800 rounded-bl-none'
            }`}
        >
          <p className="whitespace-pre-wrap">{message}</p>
        </div>
        <span className="text-[10px] text-gray-400 mt-1.5 font-medium px-1 uppercase tracking-widest">
          {new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}
        </span>
      </div>
    </div>
  );
};

// Loading Message Component
const LoadingMessage = () => {
  return (
    <div className="flex items-end gap-3 mb-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
      <div className="flex-shrink-0 w-10 h-10 rounded-full bg-gray-100 border border-gray-200 flex items-center justify-center shadow-sm">
        <Bot className="w-5 h-5 text-gray-500" />
      </div>
      <div className="bg-white border border-gray-100 px-5 py-4 rounded-2xl rounded-bl-none shadow-sm min-w-[120px]">
        <div className="flex items-center gap-3">
          <div className="flex space-x-1.5 rtl:space-x-reverse">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-bounce duration-1000"></div>
            <div className="w-2 h-2 bg-green-400 rounded-full animate-bounce duration-1000" style={{ animationDelay: '200ms' }}></div>
            <div className="w-2 h-2 bg-green-300 rounded-full animate-bounce duration-1000" style={{ animationDelay: '400ms' }}></div>
          </div>
          <span className="text-sm font-medium text-gray-500">جاري المعالجة...</span>
        </div>
      </div>
    </div>
  );
};

// Main AI Quick Check Component
const AIQuickCheck = () => {
  const [messages, setMessages] = useState([
    {
      id: 1,
      text: 'مرحباً! أنا المساعد الذكي لرعاية الحيوانات الأليفة. كيف يمكنني مساعدتك اليوم؟',
      isUser: false,
      timestamp: new Date()
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleQuickActionClick = (query) => {
    setInputText(query);
  };

  // Smart local AI responses
  const getSmartLocalResponse = (message) => {
    const lowerMsg = message.toLowerCase();

    // Symptoms and health
    if (lowerMsg.includes('أعراض') || lowerMsg.includes('مرض') || lowerMsg.includes('مريض') ||
      lowerMsg.includes('صحة') || lowerMsg.includes('علاج')) {
      return `الأعراض الشائعة التي يجب الانتباه لها:\n\n• فقدان الشهية أو الخمول\n• القيء أو الإسهال المستمر\n• صعوبة في التنفس\n• تغير في السلوك المعتاد\n• حكة شديدة أو تساقط شعر غير طبيعي\n\n⚠️ إذا لاحظت أي من هذه الأعراض، يُنصح بزيارة الطبيب البيطري فوراً.\n\nهل تريد معرفة المزيد عن أعراض معينة؟`;
    }

    // Food and nutrition
    if (lowerMsg.includes('طعام') || lowerMsg.includes('تغذية') || lowerMsg.includes('أكل') ||
      lowerMsg.includes('وجبة') || lowerMsg.includes('غذاء')) {
      return `نصائح التغذية السليمة:\n\n• اختر طعاماً عالي الجودة مناسب لعمر حيوانك\n• قدم وجبات منتظمة في أوقات ثابتة\n• تأكد من توفر الماء النظيف دائماً\n• تجنب الطعام البشري والشوكولاتة\n• راقب الوزن وعدّل الكميات حسب الحاجة\n\n🐕 الكلاب: 2-3 وجبات يومياً\n🐱 القطط: 2-4 وجبات صغيرة يومياً`;
    }

    // Behavior
    if (lowerMsg.includes('سلوك') || lowerMsg.includes('تصرف') || lowerMsg.includes('عدواني') ||
      lowerMsg.includes('خائف') || lowerMsg.includes('قلق')) {
      return `التعامل مع مشاكل السلوك:\n\n• التغيرات المفاجئة قد تشير لمشكلة صحية\n• العدوانية قد تكون بسبب الخوف أو الألم\n• التدريب الإيجابي أفضل من العقاب\n• امنح حيوانك وقتاً للتكيف مع التغييرات\n• الصبر والاتساق مهمان في التدريب\n\nإذا استمرت المشكلة، استشر مدرب سلوك حيواني.`;
    }

    // Vaccination
    if (lowerMsg.includes('تطعيم') || lowerMsg.includes('لقاح') || lowerMsg.includes('مطعوم')) {
      return `جدول التطعيمات الأساسية:\n\n🐕 للكلاب:\n• 6-8 أسابيع: التطعيم الثلاثي\n• 12 أسبوع: التطعيم الخماسي\n• 16 أسبوع: جرعة تنشيطية\n• سنوياً: جرعات تنشيطية\n\n🐱 للقطط:\n• 8 أسابيع: التطعيم الثلاثي\n• 12 أسبوع: جرعة ثانية\n• سنوياً: جرعات تنشيطية\n\n⚠️ استشر الطبيب البيطري لجدول مخصص.`;
    }

    // Emergency
    if (lowerMsg.includes('طوارئ') || lowerMsg.includes('إسعاف') || lowerMsg.includes('عاجل') ||
      lowerMsg.includes('خطر')) {
      return `🚨 حالات الطوارئ - اتصل بالطبيب فوراً:\n\n• صعوبة شديدة في التنفس\n• نزيف لا يتوقف\n• تسمم أو ابتلاع مواد خطرة\n• إصابات خطيرة\n• فقدان الوعي\n• نوبات تشنجية\n• قيء أو إسهال شديد مع دم\n\nاحتفظ برقم عيادة طوارئ بيطرية على هاتفك!`;
    }

    // Grooming
    if (lowerMsg.includes('نظافة') || lowerMsg.includes('استحمام') || lowerMsg.includes('تنظيف') ||
      lowerMsg.includes('حمام') || lowerMsg.includes('شعر')) {
      return `العناية بالنظافة:\n\n🛁 الاستحمام:\n• الكلاب: مرة كل 4-6 أسابيع\n• القطط: نادراً (تنظف نفسها)\n\n✂️ العناية:\n• قص الأظافر شهرياً\n• تنظيف الأذنين أسبوعياً\n• تمشيط الفرو يومياً للسلالات طويلة الشعر\n• تنظيف الأسنان 2-3 مرات أسبوعياً`;
    }

    // Cats specific
    if (lowerMsg.includes('قط') || lowerMsg.includes('قطة') || lowerMsg.includes('قطط')) {
      return `نصائح رعاية القطط:\n\n🐱 الأساسيات:\n• صندوق رمل نظيف (نظفه يومياً)\n• طعام خاص بالقطط عالي الجودة\n• ماء نظيف متجدد\n• عمود خدش لحماية الأثاث\n• ألعاب للتحفيز الذهني\n\n💡 القطط تحب:\n• الأماكن المرتفعة\n• الروتين الثابت\n• اللعب التفاعلي\n\nهل تريد معرفة المزيد عن موضوع معين؟`;
    }

    // Dogs specific
    if (lowerMsg.includes('كلب') || lowerMsg.includes('كلاب')) {
      return `نصائح رعاية الكلاب:\n\n🐕 الأساسيات:\n• مشي يومي (30-60 دقيقة)\n• طعام متوازن حسب الحجم والعمر\n• تدريب منتظم ومكافآت\n• فحص بيطري سنوي\n• تفاعل اجتماعي مع كلاب أخرى\n\n💡 الكلاب تحتاج:\n• نشاط بدني يومي\n• تحفيز ذهني\n• وقت مع العائلة\n\nهل تريد نصائح عن تدريب معين؟`;
    }

    // Training
    if (lowerMsg.includes('تدريب') || lowerMsg.includes('تعليم') || lowerMsg.includes('طاعة')) {
      return `أساسيات التدريب:\n\n✅ قواعد ذهبية:\n• استخدم التعزيز الإيجابي (مكافآت)\n• كن صبوراً ومتسقاً\n• جلسات قصيرة (5-10 دقائق)\n• ابدأ في مكان هادئ\n• لا تعاقب، بل أعد التوجيه\n\n🎯 الأوامر الأساسية:\n• اجلس\n• تعال\n• ابقَ\n• لا\n\nالتدريب يقوي العلاقة بينك وبين حيوانك!`;
    }

    // General questions - try to be helpful
    if (lowerMsg.includes('كيف') || lowerMsg.includes('ماذا') || lowerMsg.includes('متى') ||
      lowerMsg.includes('أين') || lowerMsg.includes('لماذا') || lowerMsg.includes('هل')) {
      return `سؤال رائع! 🐾\n\nأنا هنا لمساعدتك في رعاية حيوانك الأليف. يمكنني تقديم نصائح مفصلة عن:\n\n• 🏥 الصحة والأعراض\n• 🍖 التغذية والطعام\n• 🎾 السلوك والتدريب\n• 💉 التطعيمات والوقاية\n• 🛁 النظافة والعناية\n• 🐕 رعاية الكلاب\n• 🐱 رعاية القطط\n• 🚨 حالات الطوارئ\n\nحاول أن تكون أكثر تحديداً في سؤالك، مثل:\n"كيف أطعم قطتي؟" أو "ما أعراض المرض عند الكلاب؟"\n\nما الذي تريد معرفته بالتحديد؟`;
    }

    // Default response - more helpful
    return `شكراً على تواصلك! 🐾\n\nيبدو أن سؤالك عام. دعني أساعدك بشكل أفضل!\n\nيمكنني الإجابة على أسئلة مثل:\n\n• "ما هي أعراض المرض عند القطط؟"\n• "كيف أطعم كلبي بشكل صحيح؟"\n• "متى أعطي التطعيم لحيواني؟"\n• "كيف أدرب كلبي على الطاعة؟"\n• "ماذا أفعل في حالة الطوارئ؟"\n\nاسأل سؤالاً محدداً وسأعطيك إجابة مفصلة! 😊\n\n💡 ملاحظة: للحصول على ردود أكثر ذكاءً من Gemini AI، تأكد من تفعيل API بشكل صحيح.`;
  };

  const callGeminiAPI = async (userMessage, history = []) => {
    setIsLoading(true);

    try {
      const response = await api.post('/ai/chat.php', {
        message: userMessage,
        history: history.map(m => ({ text: m.text, isUser: m.isUser }))
      });

      if (response.status === 'success') {
        setMessages(prev => [
          ...prev,
          {
            id: prev.length + 1,
            text: response.response,
            isUser: false,
            timestamp: new Date()
          }
        ]);
      } else {
        throw new Error(response.message || 'Error from backend');
      }

    } catch (error) {
      console.error('Error calling AI Backend:', error);
      let aiResponse = getSmartLocalResponse(userMessage);

      setMessages(prev => [
        ...prev,
        {
          id: prev.length + 1,
          text: aiResponse,
          isUser: false,
          timestamp: new Date()
        }
      ]);
    }

    setIsLoading(false);
  };






  const handleSendMessage = () => {
    if (!inputText.trim()) return;

    const userMessage = {
      id: messages.length + 1,
      text: inputText,
      isUser: true,
      timestamp: new Date()
    };

    const currentHistory = [...messages];

    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    callGeminiAPI(inputText, currentHistory);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <Layout>
      <div className="max-w-6xl mx-auto p-4 md:p-6 lg:p-8">
        {/* Page Header */}
        <div className="mb-10 text-right space-y-2">
          <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight flex items-center justify-end gap-3">
            المساعد الذكي للحيوانات الأليفة
            <MessageCircle className="w-8 h-8 text-green-600" />
          </h1>
          <p className="text-gray-500 text-lg max-w-2xl ml-auto">
            تحدث مع بالفيت للحصول على استشارات فورية ونصائح طبية مبدئية لرعاية أفضل لصديقك الأليف
          </p>
        </div>

        {/* Quick Actions */}
        <QuickActions onActionClick={handleQuickActionClick} />

        {/* Chat Container */}
        <div className="bg-white rounded-3xl shadow-2xl shadow-green-900/5 border border-green-100 overflow-hidden flex flex-col relative min-h-[70vh]">

          {/* Inner Header */}
          <div className="bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between z-10 sticky top-0 backdrop-blur-md bg-white/90">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-10 h-10 rounded-full bg-green-50 flex items-center justify-center border border-green-200">
                  <Bot className="w-6 h-6 text-green-600" />
                </div>
                <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-green-500 border-2 border-white rounded-full pulse-animation"></div>
              </div>
              <div className="text-right">
                <h2 className="text-base font-bold text-gray-800 leading-tight">بالفيت (Palvet)</h2>
                <div className="flex items-center gap-1.5 justify-end">
                  <span className="text-[10px] font-bold text-green-600 uppercase tracking-tighter">متصل الآن</span>
                </div>
              </div>
            </div>
            <Sparkles className="w-5 h-5 text-green-500" />
          </div>

          {/* Chat Messages */}
          <div
            className={`flex-1 overflow-y-auto p-6 md:p-8 space-y-2 bg-[#fcfdfe] custom-scrollbar ${isLoading ? 'opacity-95' : ''}`}
            dir="rtl"
          >
            <div className="flex justify-center mb-10">
              <div className="bg-blue-50/50 border border-blue-100 px-4 py-3 rounded-2xl flex items-center gap-3 text-blue-700 max-w-md shadow-sm">
                <Info className="w-5 h-5 flex-shrink-0" />
                <p className="text-xs font-medium text-center">كل المحادثات مشفرة وآمنة تماماً. بالفيت يقدم نصائح بيطرية مبدئية فقط.</p>
              </div>
            </div>

            {messages.map((message) => (
              <Message
                key={message.id}
                message={message.text}
                isUser={message.isUser}
              />
            ))}

            {isLoading && <LoadingMessage />}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="bg-white p-4 md:p-6 border-t border-gray-100">
            <div className="max-w-4xl mx-auto">
              <div className="relative group bg-gray-50 rounded-2xl border border-gray-200 transition-all duration-300 focus-within:border-green-500 focus-within:ring-4 focus-within:ring-green-500/10 focus-within:bg-white flex items-end p-2 pr-4 shadow-sm">
                <div className="flex-1">
                  <textarea
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="اكتب رسالتك لـ بالفيت هنا..."
                    className="w-full bg-transparent border-none rounded-xl px-2 py-3 focus:ring-0 focus:outline-none resize-none text-right placeholder:text-gray-400 max-h-32 text-base"
                    rows="1"
                    dir="rtl"
                    onInput={(e) => {
                      e.target.style.height = 'auto';
                      e.target.style.height = e.target.scrollHeight + 'px';
                    }}
                  />
                </div>
                <button
                  onClick={handleSendMessage}
                  disabled={!inputText.trim() || isLoading}
                  className={`p-3 rounded-xl transition-all duration-300 flex items-center justify-center gap-2 shadow-lg disabled:shadow-none ${!inputText.trim() || isLoading
                      ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                      : 'bg-green-600 text-white hover:bg-green-700 active:scale-95 shadow-green-200'
                    }`}
                >
                  <Send className={`w-5 h-5 ${!inputText.trim() || isLoading ? '' : 'animate-in fade-in zoom-in duration-300'}`} />
                </button>
              </div>

              <div className="mt-4 flex items-center justify-center gap-2 opacity-60">
                <Info className="w-3.5 h-3.5 text-gray-500" />
                <p className="text-[11px] text-gray-500 text-center font-medium">
                  استشر الطبيب البيطري فوراً للحالات الطبية الحرجة لضمان سلامة حيوانك
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default AIQuickCheck;
