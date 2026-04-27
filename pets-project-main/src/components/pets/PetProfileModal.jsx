import React, { useState, useEffect, useRef } from 'react';
import { X, Camera, Edit3, Save, Trash2, Calendar, MapPin, Scale, Palette, FileText } from 'lucide-react';
import { toast } from 'react-hot-toast';

import { api } from '../../utils/api';

const PetProfileModal = ({ pet, onClose, onSave, onDelete }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedPet, setEditedPet] = useState(pet);
  const [modalTop, setModalTop] = useState('50%');
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const fileInputRef = useRef(null);
  const modalRef = useRef(null);

  // حساب الموضع المناسب للمودال
  useEffect(() => {
    const calculateModalPosition = () => {
      const screenHeight = window.innerHeight;
      const headerHeight = 80; // ارتفاع الهيدر
      const modalHeight = modalRef.current?.offsetHeight || 600;

      // حساب الـ top بحيث لا يختفي المحتوى تحت الهيدر
      const calculatedTop = Math.max(headerHeight + 20, (screenHeight - modalHeight) / 2);
      setModalTop(`${calculatedTop}px`);
    };

    calculateModalPosition();
    window.addEventListener('resize', calculateModalPosition);

    return () => window.removeEventListener('resize', calculateModalPosition);
  }, []);

  // اكتشاف التغييرات غير المحفوظة
  useEffect(() => {
    const hasChanges = JSON.stringify(editedPet) !== JSON.stringify(pet);
    setHasUnsavedChanges(hasChanges);
  }, [editedPet, pet]);

  const handleSave = () => {
    onSave(editedPet);
    setIsEditing(false);
    setHasUnsavedChanges(false);
    toast.success('تم حفظ التغييرات بنجاح');
  };

  const handleCancel = () => {
    setEditedPet(pet);
    setIsEditing(false);
    setHasUnsavedChanges(false);
    toast.info('تم إلغاء التعديلات');
  };

  const handleChange = (field, value) => {
    setEditedPet(prev => ({ ...prev, [field]: value }));
  };

  const handleDeleteClick = () => {
    toast.custom((t) => (
      <div className={`bg-white rounded-lg shadow-lg border border-gray-200 p-4 max-w-sm mx-auto ${t.visible ? 'animate-enter' : 'animate-leave'
        }`}>
        <div className="text-center">
          <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-blue-50 mb-4">
            <Trash2 className="h-6 w-6 text-blue-600" />
          </div>
          <h3 className="text-lg font-bold text-gray-900 mb-2">تأكيد الحذف</h3>
          <p className="text-sm text-gray-500 mb-4">
            هل أنت متأكد من حذف {pet.name}؟ هذا الإجراء لا يمكن التراجع عنه.
          </p>
          <div className="flex gap-3 justify-center">
            <button
              onClick={() => {
                onDelete(pet.id);
                toast.dismiss(t.id);
                toast.success(`تم حذف ${pet.name} بنجاح`);
              }}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm"
            >
              نعم، احذف
            </button>
            <button
              onClick={() => toast.dismiss(t.id)}
              className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition-colors text-sm"
            >
              إلغاء
            </button>
          </div>
        </div>
      </div>
    ));
  };

  const handleImageChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('حجم الصورة يجب أن يكون أقل من 5MB');
        return;
      }

      if (!file.type.startsWith('image/')) {
        toast.error('الملف يجب أن يكون صورة');
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const newImage = e.target.result;
        setEditedPet(prev => ({
          ...prev,
          image: newImage
        }));

        // تحديث الصورة فقط دون إغلاق المودال
        toast.success('تم تغيير صورة الحيوان بنجاح');

        // لا نستدعي onSave هنا حتى لا يغلق المودال
        // يمكن للمستخدم حفظ التغييرات لاحقاً
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCameraClick = () => {
    fileInputRef.current?.click();
  };

  const handleViewMedicalRecords = () => {
    toast.success('سيتم فتح السجل الطبي قريباً');
    console.log('Navigating to medical records for pet:', pet.id);
  };

  const handleClose = () => {
    if (hasUnsavedChanges) {
      toast.custom((t) => (
        <div className={`bg-white rounded-lg shadow-lg border border-gray-200 p-4 max-w-sm mx-auto ${t.visible ? 'animate-enter' : 'animate-leave'
          }`}>
          <div className="text-center">
            <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-blue-50 mb-4">
              <Save className="h-6 w-6 text-blue-600" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">تغييرات غير محفوظة</h3>
            <p className="text-sm text-gray-500 mb-4">
              لديك تغييرات غير محفوظة. هل تريد حفظها قبل المغادرة؟
            </p>
            <div className="flex gap-3 justify-center">
              <button
                onClick={() => {
                  handleSave();
                  toast.dismiss(t.id);
                  onClose();
                }}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm"
              >
                حفظ ومغادرة
              </button>
              <button
                onClick={() => {
                  toast.dismiss(t.id);
                  onClose();
                }}
                className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition-colors text-sm"
              >
                مغادرة دون حفظ
              </button>
              <button
                onClick={() => toast.dismiss(t.id)}
                className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors text-sm"
              >
                البقاء
              </button>
            </div>
          </div>
        </div>
      ));
    } else {
      onClose();
    }
  };

  // بيانات السجل الطبي الوهمية
  const medicalRecords = [
    {
      id: 1,
      date: '2024-01-10',
      type: 'تطعيم سنوي',
      clinic: 'عيادة رويال البيطرية',
      doctor: 'د. أحمد محمد',
      notes: 'تطعيم ضد الأمراض الموسمية - الحالة جيدة',
      medications: ['لقاح الكلاب الشامل']
    },
    {
      id: 2,
      date: '2024-01-05',
      type: 'فحص دوري',
      clinic: 'عيادة رويال البيطرية',
      doctor: 'د. أحمد محمد',
      notes: 'فحص شامل - الوزن مثالي، الأسنان سليمة',
      medications: []
    }
  ];

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex justify-center p-4 z-50 overflow-y-auto"
      dir="rtl"
      style={{ alignItems: 'flex-start' }} // بدلاً من center
    >
      <div
        ref={modalRef}
        className="bg-white rounded-xl w-full max-w-2xl overflow-hidden flex flex-col border border-gray-200 my-8" // my-8 لإضافة مسافة
        style={{
          marginTop: modalTop,
          maxHeight: 'calc(100vh - 100px)' // ارتفاع أقصى مع مسافة من الأعلى والأسفل
        }}
      >
        {/* Header - ثابت في الأعلى */}
        <div className="relative flex-shrink-0">
          <div className="h-48 bg-gradient-to-br from-blue-50 to-blue-100 relative border-b border-blue-200">
            <img
              src={api.getImageUrl(editedPet.image)}
              alt={editedPet.name}
              className="w-full h-full object-cover"
            />
            <button
              onClick={handleClose}
              className="absolute top-4 right-4 bg-white rounded-full p-2 shadow-lg hover:bg-blue-50 transition-colors z-10 border border-blue-200"
            >
              <X size={20} className="text-blue-600" />
            </button>
            <button
              onClick={handleCameraClick}
              className="absolute top-4 left-4 bg-white rounded-full p-2 shadow-lg hover:bg-blue-50 transition-colors z-10 border border-blue-200"
            >
              <Camera size={20} className="text-blue-600" />
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleImageChange}
              accept="image/*"
              className="hidden"
            />

            {/* مؤشر التغييرات غير المحفوظة */}
            {hasUnsavedChanges && (
              <div className="absolute bottom-4 left-4 bg-blue-500 text-white px-3 py-1 rounded-full text-xs font-medium">
                تغييرات غير محفوظة
              </div>
            )}
          </div>
        </div>

        {/* Content - قابل للتمرير */}
        <div className="flex-1 overflow-y-auto">
          <div className="p-6">
            {/* Header Actions */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                {isEditing ? (
                  <input
                    type="text"
                    value={editedPet.name}
                    onChange={(e) => handleChange('name', e.target.value)}
                    className="text-2xl font-bold text-gray-800 bg-blue-50 rounded-lg px-4 py-2 text-right w-48 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 border border-blue-200"
                    placeholder="اسم الحيوان"
                  />
                ) : (
                  <h2 className="text-2xl font-bold text-gray-800">{editedPet.name}</h2>
                )}
                <span className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-sm font-medium border border-blue-200">
                  {editedPet.kind}
                </span>
              </div>

              <div className="flex gap-2">
                {!isEditing ? (
                  <>
                    <button
                      onClick={handleViewMedicalRecords}
                      className="flex items-center gap-2 bg-blue-50 text-blue-700 px-4 py-2 rounded-lg hover:bg-blue-100 transition-colors text-sm border border-blue-200"
                    >
                      <FileText size={16} />
                      <span>عرض السجل</span>
                    </button>
                    <button
                      onClick={() => setIsEditing(true)}
                      className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm border border-blue-700"
                    >
                      <Edit3 size={16} />
                      <span>تعديل</span>
                    </button>
                    <button
                      onClick={handleDeleteClick}
                      className="flex items-center gap-2 bg-white text-blue-600 px-4 py-2 rounded-lg hover:bg-blue-50 transition-colors text-sm border border-blue-600"
                    >
                      <Trash2 size={16} />
                      <span>حذف</span>
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={handleSave}
                      className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm border border-blue-700"
                    >
                      <Save size={16} />
                      <span>حفظ</span>
                    </button>
                    <button
                      onClick={handleCancel}
                      className="flex items-center gap-2 bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition-colors text-sm"
                    >
                      <X size={16} />
                      <span>إلغاء</span>
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Pet Details Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              {/* Basic Information */}
              <div className="space-y-4">
                <h3 className="font-semibold text-gray-800 border-b border-blue-200 pb-2 text-right">المعلومات الأساسية</h3>

                <div className="flex items-center gap-3">
                  <div className="flex-1 text-right">
                    <label className="block text-sm text-gray-600 mb-1">العمر</label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={editedPet.age}
                        onChange={(e) => handleChange('age', e.target.value)}
                        className="w-full px-3 py-2 border border-blue-200 rounded-lg text-right focus:border-blue-500 focus:ring-2 focus:ring-blue-200 bg-blue-50"
                        placeholder="أدخل العمر"
                      />
                    ) : (
                      <span className="font-medium text-gray-800 bg-blue-50 rounded-lg px-3 py-2 block">{editedPet.age}</span>
                    )}
                  </div>
                  <Calendar className="text-blue-400 flex-shrink-0" size={20} />
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex-1 text-right">
                    <label className="block text-sm text-gray-600 mb-1">الوزن</label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={editedPet.weight || ''}
                        onChange={(e) => handleChange('weight', e.target.value)}
                        className="w-full px-3 py-2 border border-blue-200 rounded-lg text-right focus:border-blue-500 focus:ring-2 focus:ring-blue-200 bg-blue-50"
                        placeholder="أدخل الوزن"
                      />
                    ) : (
                      <span className="font-medium text-gray-800 bg-blue-50 rounded-lg px-3 py-2 block">{editedPet.weight || 'غير محدد'}</span>
                    )}
                  </div>
                  <Scale className="text-blue-400 flex-shrink-0" size={20} />
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex-1 text-right">
                    <label className="block text-sm text-gray-600 mb-1">اللون</label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={editedPet.color || ''}
                        onChange={(e) => handleChange('color', e.target.value)}
                        className="w-full px-3 py-2 border border-blue-200 rounded-lg text-right focus:border-blue-500 focus:ring-2 focus:ring-blue-200 bg-blue-50"
                        placeholder="أدخل اللون"
                      />
                    ) : (
                      <span className="font-medium text-gray-800 bg-blue-50 rounded-lg px-3 py-2 block">{editedPet.color || 'غير محدد'}</span>
                    )}
                  </div>
                  <Palette className="text-blue-400 flex-shrink-0" size={20} />
                </div>

                {editedPet.location && (
                  <div className="flex items-center gap-3">
                    <div className="flex-1 text-right">
                      <label className="block text-sm text-gray-600 mb-1">الموقع</label>
                      <span className="font-medium text-gray-800 bg-blue-50 rounded-lg px-3 py-2 block">{editedPet.location}</span>
                    </div>
                    <MapPin className="text-blue-400 flex-shrink-0" size={20} />
                  </div>
                )}
              </div>

              {/* Health Information */}
              <div className="space-y-4">
                <h3 className="font-semibold text-gray-800 border-b border-blue-200 pb-2 text-right">الحالة الصحية</h3>

                <div className="flex items-center justify-between">
                  <div className="text-right">
                    <label className="block text-sm text-gray-600 mb-1">الحالة الصحية</label>
                    {isEditing ? (
                      <select
                        value={editedPet.healthStatus}
                        onChange={(e) => handleChange('healthStatus', e.target.value)}
                        className="px-3 py-2 border border-blue-200 rounded-lg text-right focus:border-blue-500 focus:ring-2 focus:ring-blue-200 bg-blue-50 w-full"
                      >
                        <option value="healthy">صحي</option>
                        <option value="needs-care">يحتاج رعاية</option>
                        <option value="critical">حالة خطرة</option>
                      </select>
                    ) : (
                      <span className={`px-3 py-2 rounded-lg text-sm font-medium border ${editedPet.healthStatus === 'healthy' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                        editedPet.healthStatus === 'needs-care' ? 'bg-blue-100 text-blue-800 border-blue-300' :
                          'bg-blue-200 text-blue-900 border-blue-400'
                        }`}>
                        {editedPet.healthStatusText}
                      </span>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm text-gray-600 mb-2 text-right">ملاحظات صحية</label>
                  {isEditing ? (
                    <textarea
                      value={editedPet.healthNotes || ''}
                      onChange={(e) => handleChange('healthNotes', e.target.value)}
                      className="w-full px-3 py-2 border border-blue-200 rounded-lg text-right focus:border-blue-500 focus:ring-2 focus:ring-blue-200 resize-none bg-blue-50"
                      placeholder="أدخل الملاحظات الصحية..."
                      rows="3"
                    />
                  ) : (
                    <p className="text-gray-700 text-right leading-relaxed bg-blue-50 rounded-lg p-3 min-h-[80px] border border-blue-200">
                      {editedPet.healthNotes || 'لا توجد ملاحظات صحية'}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Additional Notes */}
            <div>
              <h3 className="font-semibold text-gray-800 border-b border-blue-200 pb-2 mb-3 text-right">ملاحظات إضافية</h3>
              {isEditing ? (
                <textarea
                  value={editedPet.notes || ''}
                  onChange={(e) => handleChange('notes', e.target.value)}
                  className="w-full px-3 py-2 border border-blue-200 rounded-lg text-right focus:border-blue-500 focus:ring-2 focus:ring-blue-200 resize-none bg-blue-50"
                  placeholder="أدخل أي ملاحظات إضافية..."
                  rows="3"
                />
              ) : (
                <p className="text-gray-700 text-right leading-relaxed bg-blue-50 rounded-lg p-3 min-h-[80px] border border-blue-200">
                  {editedPet.notes || 'لا توجد ملاحظات إضافية'}
                </p>
              )}
            </div>

            {/* Medical Records Preview */}
            {medicalRecords.length > 0 && (
              <div className="mt-6">
                <h3 className="font-semibold text-gray-800 border-b border-blue-200 pb-2 mb-3 text-right">آخر السجلات الطبية</h3>
                <div className="space-y-3">
                  {medicalRecords.slice(0, 2).map((record) => (
                    <div key={record.id} className="border border-blue-200 rounded-lg p-3 text-right bg-blue-50">
                      <div className="flex justify-between items-center mb-2">
                        <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-xs font-medium">
                          {record.type}
                        </span>
                        <span className="text-sm text-blue-600">{record.date}</span>
                      </div>
                      <p className="text-sm text-gray-700">{record.notes}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Last Updated */}
            {editedPet.addedDate && (
              <div className="mt-6 pt-4 border-t border-blue-200">
                <p className="text-sm text-blue-600 text-right">
                  تم الإضافة: {editedPet.addedDate}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PetProfileModal;