// src/components/dashboard/RemindersCard.jsx
import React from 'react';
import { Bell, Syringe, Pill } from 'lucide-react';

const RemindersCard = () => {
  const reminders = [
    {
      id: 1,
      type: 'تطعيم',
      petName: 'ريكس',
      dueDate: '5 أيام',
      icon: Syringe,
      urgent: true
    },
    {
      id: 2,
      type: 'دواء', 
      petName: 'لونا',
      dueDate: 'غداً',
      icon: Pill,
      urgent: true
    }
  ];

  return (
    <div className="bg-white rounded-lg shadow-sm p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-bold text-gray-800">التذكيرات</h3>
        <Bell size={16} className="text-orange-500" />
      </div>

      <div className="space-y-2">
        {reminders.map((reminder) => {
          const IconComponent = reminder.icon;
          return (
            <div key={reminder.id} className={`flex items-center space-x-2 space-x-reverse p-2 rounded border ${
              reminder.urgent ? 'border-red-200 bg-red-50' : 'border-gray-200'
            }`}>
              <div className={`p-1.5 rounded-full ${
                reminder.urgent ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600'
              }`}>
                <IconComponent size={14} />
              </div>
              <div className="flex-1">
                <div className="text-xs font-medium">{reminder.type}</div>
                <div className="text-xs text-gray-600">{reminder.petName}</div>
              </div>
              <div className={`text-xs font-medium ${
                reminder.urgent ? 'text-red-600' : 'text-gray-600'
              }`}>
                {reminder.dueDate}
              </div>
            </div>
          );
        })}
      </div>

      <button className="w-full mt-3 bg-orange-500 text-white py-1.5 rounded text-xs hover:bg-orange-600">
        + تذكير جديد
      </button>
    </div>
  );
};

export default RemindersCard;
