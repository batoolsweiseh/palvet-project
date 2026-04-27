// src/components/dashboard/DiscountsBanner.jsx
import React from 'react';
import { Tag, ArrowLeft } from 'lucide-react';

const DiscountsBanner = () => {
  const offers = [
    {
      id: 1,
      title: 'ألعاب القطط',
      discount: '50%',
      coupon: 'TOYS50',
      expiration: '3 أيام'
    },
    {
      id: 2,
      title: 'منتجات الحيوانات',
      discount: '20%',
      coupon: 'PET20', 
      expiration: '7 أيام'
    }
  ];

  return (
    <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg shadow-sm p-4 text-white">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-2 space-x-reverse">
          <Tag size={16} />
          <span className="text-sm font-medium">عروض</span>
        </div>
        <span className="text-xs bg-white bg-opacity-20 px-2 py-0.5 rounded">{offers.length} عروض</span>
      </div>

      <div className="space-y-2">
        {offers.map((offer) => (
          <div key={offer.id} className="bg-white bg-opacity-15 rounded-lg p-2 text-center">
            <div className="text-xs text-orange-100 mb-1">{offer.title}</div>
            <div className="text-lg font-black text-yellow-300 mb-1">{offer.discount}</div>
            <div className="flex items-center justify-center space-x-1 space-x-reverse">
              <code className="font-mono text-sm font-bold bg-white bg-opacity-20 px-2 py-0.5 rounded">
                {offer.coupon}
              </code>
              <button className="p-0.5 bg-white bg-opacity-20 rounded">
                <ArrowLeft size={12} />
              </button>
            </div>
            <div className="text-xs text-orange-100 mt-1">{offer.expiration}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default DiscountsBanner;
