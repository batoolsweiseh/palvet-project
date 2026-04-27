// src/components/AdoptionFormModal.jsx
import React, { useState } from 'react';
import { useLockBodyScroll } from '../../hooks/useLockBodyScroll';

const AdoptionFormModal = ({ show, setShow, selectedPet }) => {
  useLockBodyScroll(show);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: ''
  });

  if (!show || !selectedPet) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('طلب التبني:', formData, 'للحيوان:', selectedPet);
    // هنا ممكن تعمل API call
    setShow(false);
  };

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-[2000]"
      onClick={(e) => { if (e.target === e.currentTarget) setShow(false); }}
    >
      <div className="bg-white rounded-xl max-w-md w-full p-6 max-h-[90vh] overflow-y-auto">
        <h2 className="text-xl font-bold mb-4">طلب تبني {selectedPet.name}</h2>
        <form className="flex flex-col gap-3" onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="الاسم"
            required
            value={formData.name}
            onChange={e => setFormData({ ...formData, name: e.target.value })}
            className="border p-2 rounded w-full"
          />
          <input
            type="email"
            placeholder="البريد الإلكتروني"
            required
            pattern="[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$"
            title="ادخل بريد إلكتروني صحيح"
            value={formData.email}
            onChange={e => setFormData({ ...formData, email: e.target.value })}
            className="border p-2 rounded w-full"
          />
          <input
            type="tel"
            placeholder="رقم الهاتف"
            required
            pattern="[0-9]{10,15}"
            title="ادخل رقم هاتف صحيح"
            value={formData.phone}
            onChange={e => setFormData({ ...formData, phone: e.target.value })}
            className="border p-2 rounded w-full"
          />
          <textarea
            placeholder="رسالة إضافية"
            value={formData.message}
            onChange={e => setFormData({ ...formData, message: e.target.value })}
            className="border p-2 rounded w-full"
          />
          <button type="submit" className="bg-green-500 text-white p-2 rounded hover:bg-green-600">
            إرسال الطلب
          </button>
        </form>
      </div>
    </div>
  );
};

export default AdoptionFormModal;
