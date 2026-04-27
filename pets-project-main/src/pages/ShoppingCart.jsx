// src/pages/ShoppingCart.jsx
import React from 'react';
import { api } from '../utils/api';
import Layout from '../components/Layout';
import { ShoppingCart, Plus, Minus, X, ArrowLeft } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { Link } from 'react-router-dom';

const Cart = () => {
  const {
    cart,
    removeFromCart,
    updateQuantity,
    cartTotal,
    cartItemsCount,
    clearCart
  } = useCart();

  if (cart.length === 0) {
    return (
      <Layout>
        <div className="min-h-screen bg-gray-50 py-8 sm:py-12" dir="rtl">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <ShoppingCart size={64} className="mx-auto text-gray-300 mb-6" />
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-4">سلة التسوق فارغة</h1>
              <p className="text-gray-600 mb-8">ابدأ التسوق لإضافة منتجات إلى سلة التسوق</p>
              <Link
                to="/store"
                className="inline-flex items-center space-x-2 space-x-reverse bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                <span>مواصلة التسوق</span>
                <ArrowLeft className="w-5 h-5" />
              </Link>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="min-h-screen bg-gray-50 py-6 sm:py-8" dir="rtl">
        <div className="max-w-4xl mx-auto px-3 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 sm:mb-8 gap-4">
            <div className="flex items-center space-x-3 space-x-reverse">
              <ShoppingCart size={32} className="text-blue-600" />
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">سلة التسوق</h1>
                <p className="text-gray-600">{cartItemsCount} عنصر في السلة</p>
              </div>
            </div>
            <button
              onClick={clearCart}
              className="text-red-600 hover:text-red-700 font-medium text-sm sm:text-base"
            >
              إفراغ السلة
            </button>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            {/* Cart Items */}
            <div className="divide-y divide-gray-200">
              {cart.map(item => (
                <div key={`${item.id}-${item.clinicId}`} className="p-4 sm:p-6">
                  <div className="flex flex-col sm:flex-row sm:space-x-4 space-x-reverse gap-4">
                    {/* Product Image */}
                    <div className="w-full sm:w-20 h-20 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0 flex items-center justify-center">
                      <img
                        src={api.getImageUrl(item.image)}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    {/* Product Details */}
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start mb-2 gap-2">
                        <div className="flex-1">
                          <h3 className="text-lg font-semibold text-gray-900 text-right">{item.name}</h3>
                          <p className="text-sm text-gray-500 text-right">{item.clinicName}</p>
                        </div>
                        <button
                          onClick={() => removeFromCart(item.id, item.clinicId)}
                          className="self-end sm:self-start text-gray-400 hover:text-gray-600 transition-colors"
                        >
                          <X size={20} />
                        </button>
                      </div>

                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <span className="text-xl font-bold text-gray-900">{item.price} د.إ</span>

                        <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto space-x-4 space-x-reverse">
                          <div className="flex items-center space-x-2 space-x-reverse bg-gray-100 rounded-lg px-3 py-1">
                            <button
                              onClick={() => updateQuantity(item.id, item.clinicId, item.quantity - 1)}
                              className="p-1 hover:bg-gray-200 rounded transition-colors"
                            >
                              <Minus size={16} />
                            </button>
                            <span className="w-8 text-center font-medium">{item.quantity}</span>
                            <button
                              onClick={() => updateQuantity(item.id, item.clinicId, item.quantity + 1)}
                              className="p-1 hover:bg-gray-200 rounded transition-colors"
                            >
                              <Plus size={16} />
                            </button>
                          </div>

                          <div className="text-left sm:text-right">
                            <p className="text-lg font-semibold text-gray-900">
                              {(item.price * item.quantity).toFixed(2)} د.إ
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Cart Summary */}
            <div className="border-t border-gray-200 p-4 sm:p-6 bg-gray-50">
              <div className="flex justify-between items-center mb-4">
                <span className="text-lg font-semibold text-gray-900">المجموع:</span>
                <span className="text-2xl font-bold text-gray-900">{cartTotal.toFixed(2)} د.إ</span>
              </div>

              <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-4 space-x-reverse">
                <Link
                  to="/store"
                  className="flex-1 text-center bg-white text-gray-700 border border-gray-300 py-3 px-4 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                >
                  مواصلة التسوق
                </Link>
                <button className="flex-1 bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors font-medium">
                  إتمام الشراء
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Cart;
