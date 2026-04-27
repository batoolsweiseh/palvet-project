import React from 'react';

const ErrorFallback = ({ error, resetErrorBoundary }) => {
    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4" dir="rtl">
            <div className="bg-white rounded-2xl shadow-xl p-8 max-w-lg w-full text-center">
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
                    <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">عذراً، حدث خطأ غير متوقع</h2>
                <p className="text-gray-600 mb-6">حدثت مشكلة أثناء عرض الصفحة. يرجى المحاولة مرة أخرى أو الاتصال بالدعم الفني.</p>

                {error && (
                    <div className="bg-gray-50 p-4 rounded-xl text-left text-sm text-red-600 font-mono mb-6 overflow-auto max-h-40" dir="ltr">
                        {error.message}
                        <br />
                        {error.stack}
                    </div>
                )}

                <button
                    onClick={resetErrorBoundary}
                    className="bg-blue-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-blue-700 transition-colors w-full"
                >
                    إعادة تحميل الصفحة
                </button>
            </div>
        </div>
    );
};

export default ErrorFallback;
