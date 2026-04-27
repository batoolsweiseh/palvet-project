// src/components/clinics/ServicesDisplay.jsx
import React from 'react';
import { Home } from 'lucide-react';

const ServicesDisplay = ({ services }) => {
  const popularServices = services.filter(service => service.popular);
  const otherServices = services.filter(service => !service.popular);
  const homeVisitService = services.find(service => service.isHomeVisit);

  return (
    <div className="space-y-4">


      {/* الخدمات المتوفرة */}
      {popularServices.length > 0 && (
        <div>
          <h4 className="text-sm font-medium text-gray-700 mb-3 text-right">الخدمات المتوفرة </h4>
          <div className="grid grid-cols-1 gap-2">
            {popularServices.filter(service => !service.isHomeVisit).map((service, index) => (
              <div key={index} className="bg-gradient-to-l from-green-50 to-green-100 border border-green-200 rounded-lg p-3 flex justify-between items-center">
                <span className="font-medium text-green-800">{service.name}</span>
                <span className="bg-green-500 text-white px-2 py-1 rounded-full text-sm font-bold">
                  {service.price} شيكل
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* باقي الخدمات */}
      {otherServices.length > 0 && (
        <div>
          <h4 className="text-sm font-medium text-gray-700 mb-3 text-right">خدمات أخرى</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {otherServices.filter(service => !service.isHomeVisit).map((service, index) => (
              <div key={index} className="bg-gray-50 border border-gray-200 rounded-lg p-3 flex justify-between items-center hover:bg-gray-100 transition-colors">
                <span className="font-medium text-gray-700">{service.name}</span>
                <span className="bg-gray-500 text-white px-2 py-1 rounded-full text-sm font-bold">
                  {service.price} شيكل
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ServicesDisplay;
