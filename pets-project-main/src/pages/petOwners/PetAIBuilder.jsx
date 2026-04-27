import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../utils/supabase';
import { useAuth } from '../../context/AuthContext';
import Layout from '../../components/Layout';
import PetAIProfileForm from '../../components/forms/PetAIProfileForm';
import {
    BrainCircuit,
    ArrowRight,
    Zap,
    CheckCircle2,
    CloudUpload,
    Shield
} from 'lucide-react';

const PetAIBuilder = () => {
    const navigate = useNavigate();
    const [status, setStatus] = useState('idle'); // idle, submitting, success, error
    const [petId, setPetId] = useState(null);

    const { user } = useAuth();

    const handleFormSubmit = async (data) => {
        setStatus('submitting');
        try {
            if (!user?.id) {
                throw new Error('يجب تسجيل الدخول أولاً');
            }

            const { data: insertedData, error: supabaseError } = await supabase
                .from('pets')
                .insert({
                    owner_id: user.id,
                    name: data.name,
                    species: data.species,
                    breed: data.breed,
                    age: data.age,
                    gender: data.gender,
                    color: data.color,
                    weight: data.weight,
                    notes: data.notes,
                    image: data.image,
                    vaccinated: data.vaccinated,
                    health_status: data.healthStatus || 'healthy',
                    // AI specific metadata can be stored in a JSONB column or separate table
                    // For now, mapping to main pets table
                    created_at: new Date()
                })
                .select()
                .single();

            if (supabaseError) throw supabaseError;

            setPetId(insertedData.id);
            setStatus('success');

            // Auto-navigate after a short delay
            setTimeout(() => {
                navigate('/my-animals');
            }, 3000);

        } catch (error) {
            console.error('Error saving AI profile:', error);
            setStatus('error');
            alert(error.message);
        }
    };

    return (
        <Layout>
            <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8" dir="rtl">
                <div className="max-w-4xl mx-auto">

                    {/* Breadcrumbs / Back */}
                    <button
                        onClick={() => navigate(-1)}
                        className="group flex items-center gap-2 text-slate-500 hover:text-indigo-600 mb-8 transition-colors font-bold text-sm"
                    >
                        <ArrowRight size={18} className="group-hover:-translate-x-1 transition-transform" />
                        <span>لوحة التحكم</span>
                        <span className="text-slate-300">/</span>
                        <span className="text-slate-800">بناء ملف AI</span>
                    </button>

                    {status === 'success' ? (
                        <div className="bg-white rounded-3xl p-12 text-center shadow-2xl border border-green-100 animate-in zoom-in duration-500">
                            <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                                <CheckCircle2 size={48} className="text-green-600" />
                            </div>
                            <h2 className="text-3xl font-extrabold text-slate-900 mb-4">تم بناء الملف بنجاح!</h2>
                            <p className="text-slate-600 mb-8 max-w-md mx-auto">
                                تم حفظ بيانات الحيوان وتمت مزامنتها مع محرك الذكاء الاصطناعي. جاري تحويلك الآن لمراجعة الملف...
                            </p>
                            <div className="flex justify-center gap-4">
                                <button
                                    onClick={() => navigate('/my-animals')}
                                    className="px-8 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-all"
                                >
                                    عرض الحيوان الآن
                                </button>
                            </div>
                        </div>
                    ) : (
                        <>
                            {/* Hero Header */}
                            <div className="flex flex-col md:flex-row items-center gap-8 mb-12">
                                <div className="flex-1 text-right">
                                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-100 text-indigo-700 text-xs font-black tracking-widest uppercase mb-4">
                                        <Zap size={14} />
                                        <span>نظام pets ai المتكامل</span>
                                    </div>
                                    <h1 className="text-4xl md:text-5xl font-black text-slate-900 mb-4 leading-tight">
                                        أنشئ ملفاً <span className="text-transparent bg-clip-text bg-gradient-to-l from-indigo-600 to-purple-600">ذكياً</span> لحيوانك الأليف
                                    </h1>
                                    <p className="text-slate-600 text-lg leading-relaxed">
                                        هذا النظام مصمم لجمع بيانات فائقة الدقة تساعد خوارزمياتنا في تقديم الرعاية المخصصة، التوقعات الطبية، وفهم سلوك أصدقائك الصغار بشكل أعمق.
                                    </p>
                                </div>
                                <div className="hidden md:block w-48 h-48 relative">
                                    <div className="absolute inset-0 bg-indigo-500 rounded-3xl rotate-6 animate-pulse opacity-20"></div>
                                    <div className="absolute inset-0 bg-purple-500 rounded-3xl -rotate-3 animate-pulse delay-75 opacity-20"></div>
                                    <div className="relative z-10 w-full h-full bg-white rounded-3xl shadow-xl border border-indigo-100 flex items-center justify-center">
                                        <BrainCircuit size={64} className="text-indigo-600" />
                                    </div>
                                </div>
                            </div>

                            {/* Features Row */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-12">
                                {[
                                    { icon: CloudUpload, title: "مزامنة سحابية", desc: "بياناتك متوفرة دائماً" },
                                    { icon: Shield, title: "خصوصية تامة", desc: "بياناتك مشفرة بالكامل" },
                                    { icon: Zap, title: "تحليل فوري", desc: "نتائج ذكاء اصطناعي فورية" }
                                ].map((feat, i) => (
                                    <div key={i} className="bg-white/60 backdrop-blur-sm p-4 rounded-2xl border border-slate-200 flex items-center gap-4">
                                        <div className="w-10 h-10 bg-indigo-50 rounded-lg flex items-center justify-center text-indigo-600">
                                            <feat.icon size={20} />
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-slate-900 text-sm">{feat.title}</h4>
                                            <p className="text-xs text-slate-500">{feat.desc}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* The Form */}
                            <PetAIProfileForm onSubmit={handleFormSubmit} />

                            <div className="mt-12 text-center text-slate-400 text-sm flex flex-col items-center gap-4">
                                <p>بمشاركتك لهذه البيانات، أنت تساهم في تطوير أكبر قاعدة بيانات ذكاء اصطناعي لرعاية الحيوانات.</p>
                                <div className="flex gap-6 grayscale opacity-50">
                                    <img src="https://upload.wikimedia.org/wikipedia/commons/2/2d/TensorFlow_logo.svg" alt="TF" className="h-6" />
                                    <img src="https://upload.wikimedia.org/wikipedia/commons/1/10/PyTorch_logo_icon.svg" alt="Torch" className="h-6" />
                                    <img src="https://upload.wikimedia.org/wikipedia/commons/0/05/Scikit_learn_logo_small.svg" alt="Sklearn" className="h-6" />
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </Layout>
    );
};

export default PetAIBuilder;
