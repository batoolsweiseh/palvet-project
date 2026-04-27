import React from 'react';
import { Bell, CheckCircle, AlertTriangle, Info } from 'lucide-react';

const NotificationsFeed = ({ notifications }) => {
    const getIcon = (type) => {
        switch (type) {
            case 'success': return <CheckCircle size={16} className="text-green-500" />;
            case 'warning': return <AlertTriangle size={16} className="text-yellow-500" />;
            default: return <Info size={16} className="text-green-500" />;
        }
    };

    return (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 h-full">
            <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-gray-900 flex items-center gap-2">
                    <Bell size={20} className="text-green-600" />
                    النشاط الأخير
                </h3>
            </div>

            <div className="space-y-4">
                {notifications.length > 0 ? (
                    notifications.map((notif) => (
                        <div key={notif.id} className="flex gap-3 items-start relative pb-4 border-b border-gray-50 last:border-0 last:pb-0">
                            <div className="mt-1 bg-gray-50 p-1.5 rounded-full">
                                {getIcon(notif.type)}
                            </div>
                            <div>
                                <p className="text-sm text-gray-800 font-medium leading-snug">{notif.message}</p>
                                <span className="text-xs text-gray-400 mt-1 block">{notif.time}</span>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="text-center py-8 text-gray-500 text-sm">
                        لا توجد إشعارات جديدة
                    </div>
                )}
            </div>
        </div>
    );
};

export default NotificationsFeed;

