import React, { useState } from 'react';
import { ShoppingCart, Plus, Minus, X, Loader, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';

const CartSidebar = React.memo(({
  isOpen,
  cart,
  onClose,
  onUpdateQuantity,
  onRemoveFromCart,
  onClearCart,
  totalPrice,
  totalItems
}) => {
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [showCheckoutForm, setShowCheckoutForm] = useState(false);
  const [formData, setFormData] = useState({
    address: '',
    city: '',
    phone: '',
    notes: ''
  });

  // Get user from auth context if needed, or rely on passed props if implemented. 
  // For now, we'll try to get user ID from localStorage directly or assumes the API handles auth via session/token headers managed globally.
  // Ideally, useAuth() hook should be used if available.
  const { user } = useAuth(); // Assuming useAuth is exported from context

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleCheckout = async (e) => {
    e.preventDefault();

    if (!formData.address || !formData.phone) {
      toast.error('يرجى تعبئة العنوان ورقم الهاتف');
      return;
    }

    setIsCheckingOut(true);

    try {
      const orderItems = cart.map(item => ({
        product_id: item.id,
        quantity: item.quantity
      }));

      const payload = {
        items: orderItems,
        shipping_address: formData.address,
        shipping_city: formData.city,
        shipping_phone: formData.phone,
        notes: formData.notes,
        payment_method: 'cash_on_delivery'
      };

      const response = await fetch('/api/petOwner/orders.php', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-User-Id': user?.id?.toString() // Send User ID if available
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'فشل في إنشاء الطلب');
      }

      toast.success(`تم استلام طلبك بنجاح! رقم الطلب: ${data.order_number || ''}`, {
        icon: '🎉',
        duration: 5000,
        style: {
          borderRadius: '10px',
          background: '#333',
          color: '#fff',
        },
      });

      onClearCart();
      setShowCheckoutForm(false);
      onClose();

    } catch (error) {
      console.error('Checkout error:', error);
      toast.error(error.message || 'حدث خطأ أثناء معالجة الطلب');
    } finally {
      setIsCheckingOut(false);
    }
  };

  const handleRemove = (itemId, clinicId) => {
    if (window.confirm('هل أنت متأكد من حذف هذا المنتج؟')) {
      onRemoveFromCart(itemId, clinicId);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed top-0 left-0 h-full w-full md:w-96 bg-white shadow-2xl transform transition-transform duration-300 z-[2000]">
      <div className="flex flex-col h-full">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <div className="flex items-center gap-2">
            {showCheckoutForm && (
              <button onClick={() => setShowCheckoutForm(false)} className="text-gray-500 hover:text-gray-700">
                <span className="text-xl">→</span>
              </button>
            )}
            <h2 className="text-xl font-bold text-gray-800">
              {showCheckoutForm ? 'معلومات الشحن' : `سلة التسوق (${totalItems})`}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4">
          {showCheckoutForm ? (
            <form id="checkout-form" onSubmit={handleCheckout} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">المدينة</label>
                <input
                  type="text"
                  name="city"
                  required
                  value={formData.city}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none text-right"
                  placeholder="مثال: نابلس"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">العنوان بالتفصيل</label>
                <textarea
                  name="address"
                  required
                  rows="2"
                  value={formData.address}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none text-right"
                  placeholder="الشارع، رقم البناية..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">رقم الهاتف</label>
                <input
                  type="tel"
                  name="phone"
                  required
                  value={formData.phone}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none text-right"
                  placeholder="059xxxxxxx"
                  dir="ltr"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">ملاحظات إضافية (اختياري)</label>
                <textarea
                  name="notes"
                  rows="2"
                  value={formData.notes}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none text-right"
                />
              </div>

              <div className="bg-gray-50 p-4 rounded-lg mt-4">
                <h4 className="font-bold text-gray-800 mb-2">ملخص الدفع</h4>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600">المجموع الفرعي</span>
                  <span>{totalPrice.toFixed(2)} شيكل</span>
                </div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600">التوصيل</span>
                  <span>10.00 شيكل</span>
                </div>
                <div className="border-t border-gray-200 my-2 pt-2 flex justify-between font-bold">
                  <span>الإجمالي</span>
                  <span className="text-blue-600">{(totalPrice + 10).toFixed(2)} شيكل</span>
                </div>
                <p className="text-xs text-gray-500 mt-2 text-center">الدفع عند الاستلام</p>
              </div>
            </form>
          ) : (
            <>
              {cart.length === 0 ? (
                <div className="text-center py-12">
                  <ShoppingCart size={64} className="text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">سلة التسوق فارغة</p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex justify-between items-center pb-2 border-b border-gray-100">
                    <span className="text-sm text-gray-500">المنتجات في السلة</span>
                    <button
                      onClick={() => {
                        toast((t) => (
                          <div className="flex flex-col gap-3 text-right" dir="rtl">
                            <p className="font-medium text-gray-800">هل أنت متأكد من إفراغ السلة؟</p>
                            <div className="flex gap-2 justify-end">
                              <button
                                onClick={() => {
                                  onClearCart();
                                  toast.dismiss(t.id);
                                  toast.success('تم إفراغ السلة');
                                }}
                                className="bg-green-600 text-white px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-green-700 transition-colors"
                              >
                                نعم، إفراغ
                              </button>
                              <button
                                onClick={() => toast.dismiss(t.id)}
                                className="bg-white text-green-600 border border-green-200 px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-green-50 transition-colors"
                              >
                                إلغاء
                              </button>
                            </div>
                          </div>
                        ), {
                          duration: 5000,
                          position: 'top-center',
                          style: {
                            borderRadius: '12px',
                            padding: '16px',
                            boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                            background: '#fff',
                            color: '#000',
                          },
                        });
                      }}
                      className="text-xs text-red-500 hover:text-red-700 font-medium flex items-center gap-1 transition-colors"
                    >
                      <Trash2 size={14} />
                      <span>إفراغ السلة</span>
                    </button>
                  </div>
                  {cart.map(item => (
                    <div key={item.id} className="flex items-center gap-3 bg-gray-50 p-3 rounded-lg">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-16 h-16 object-cover rounded"
                        loading="lazy"
                      />

                      <div className="flex-1 text-right">
                        <h4 className="font-medium text-gray-800 text-sm">{item.name}</h4>
                        <p className="text-blue-600 font-bold">{item.price} شيكل</p>
                        <p className="text-xs text-gray-500">{item.clinicName}</p>

                        <div className="flex items-center justify-between mt-2">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => onUpdateQuantity(item.id, item.clinicId, item.quantity - 1)}
                              className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center hover:bg-gray-300"
                            >
                              <Minus size={14} />
                            </button>
                            <span className="w-8 text-center font-medium">{item.quantity}</span>
                            <button
                              onClick={() => onUpdateQuantity(item.id, item.clinicId, item.quantity + 1)}
                              className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center hover:bg-gray-300"
                            >
                              <Plus size={14} />
                            </button>
                          </div>

                          <button
                            onClick={() => handleRemove(item.id, item.clinicId)}
                            className="text-red-500 hover:text-red-700 text-sm"
                          >
                            حذف
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div className="border-t border-gray-200 p-4">
            {!showCheckoutForm ? (
              <>
                <div className="flex justify-between items-center mb-4">
                  <span className="text-lg font-bold text-gray-800">المجموع</span>
                  <span className="text-xl font-bold text-blue-600">{totalPrice.toFixed(2)} شيكل</span>
                </div>
                <button
                  onClick={() => setShowCheckoutForm(true)}
                  className="w-full bg-blue-500 text-white py-3 rounded-lg hover:bg-blue-600 transition-colors font-medium flex items-center justify-center gap-2"
                >
                  التقدم لإتمام الشراء
                </button>
              </>
            ) : (
              <button
                type="submit"
                form="checkout-form"
                disabled={isCheckingOut}
                className="w-full bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 transition-colors font-medium flex items-center justify-center gap-2 disabled:bg-green-400 disabled:cursor-not-allowed"
              >
                {isCheckingOut ? (
                  <>
                    <Loader size={20} className="animate-spin" />
                    <span>جاري تأكيد الطلب...</span>
                  </>
                ) : (
                  'تأكيد الطلب'
                )}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
});

export default CartSidebar;
