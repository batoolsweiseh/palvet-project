import React, { useState } from 'react';
import { X, Upload, Image as ImageIcon } from 'lucide-react';

const ImageUploadPreview = ({ images, setImages, maxImages = 3, compact = false }) => {
    const [error, setError] = useState('');

    const handleImageUpload = (e) => {
        const files = Array.from(e.target.files);
        setError('');

        if (images.length + files.length > maxImages) {
            setError(`يمكنك تحميل ${maxImages} صور كحد أقصى`);
            return;
        }

        const validFiles = [];
        for (const file of files) {
            if (file.size > 5 * 1024 * 1024) {
                setError('حجم الصورة يجب أن يكون أقل من 5 ميجابايت');
                continue;
            }
            if (!file.type.startsWith('image/')) {
                setError('يرجى تحميل صور فقط');
                continue;
            }
            validFiles.push(file);
        }

        if (validFiles.length > 0) {
            setImages([...images, ...validFiles]);
        }
    };

    const removeImage = (index) => {
        setImages(images.filter((_, i) => i !== index));
        setError('');
    };

    return (
        <div className="space-y-3">
            {!compact && (
                <label className="block text-sm font-bold text-gray-700">
                    صور الحالة الطارئة (اختياري)
                    <span className="text-gray-500 font-normal mr-2">
                        - حتى {maxImages} صور
                    </span>
                </label>
            )}

            {/* Upload Button */}
            {images.length < maxImages && (
                <label className={`flex flex-col items-center justify-center w-full ${compact ? 'h-24' : 'h-32'} border-2 border-dashed border-gray-200 rounded-2xl cursor-pointer hover:border-red-400 hover:bg-red-50/30 transition-all duration-300 group`}>
                    <div className="flex flex-col items-center justify-center px-4">
                        <Upload className={`w-6 h-6 text-gray-400 ${compact ? 'mb-1' : 'mb-2'} group-hover:text-red-500 transition-colors`} />
                        <p className={`${compact ? 'text-[11px]' : 'text-sm'} text-gray-500 text-center`}>
                            <span className="font-bold text-gray-700">انقر للتحميل</span> {!compact && 'أو اسحب الصور هنا'}
                        </p>
                        {!compact && <p className="text-xs text-gray-400 mt-1">PNG, JPG (MAX 5MB)</p>}
                    </div>
                    <input
                        type="file"
                        className="hidden"
                        accept="image/*"
                        multiple
                        onChange={handleImageUpload}
                    />
                </label>
            )}

            {/* Error Message */}
            {error && (
                <div className="bg-red-50 border border-red-100 text-red-600 px-4 py-2 rounded-xl text-[11px] font-bold">
                    {error}
                </div>
            )}

            {/* Image Previews */}
            {images.length > 0 && (
                <div className="grid grid-cols-2 xs:grid-cols-3 gap-3">
                    {images.map((image, index) => (
                        <div key={index} className="relative group animate-in fade-in scale-in-95 duration-200">
                            <div className="aspect-square rounded-xl overflow-hidden border border-gray-100 shadow-sm">
                                <img
                                    src={URL.createObjectURL(image)}
                                    alt={`Preview ${index + 1}`}
                                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                />
                            </div>
                            <button
                                type="button"
                                onClick={() => removeImage(index)}
                                className="absolute -top-1.5 -right-1.5 bg-red-500 text-white rounded-full p-1 shadow-lg hover:bg-red-600 transition-all hover:scale-110 active:scale-95"
                            >
                                <X size={14} />
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default ImageUploadPreview;
