import React from 'react';

interface StatCardProps {
    title: string;
    value: string;
    icon?: React.ReactNode;
    iconBgColor?: string;
    change?: string;
    changeType?: 'increase' | 'decrease';
}

const StatCard: React.FC<StatCardProps> = ({ 
    title, 
    value, 
    icon, 
    iconBgColor,
    change,
    changeType
}) => {
    return (
        <div className="bg-white dark:bg-gray-800 p-4 sm:p-6 rounded-xl sm:rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
            {icon ? (
                <div className="flex items-center gap-4">
                    <div className={`p-3 ${iconBgColor || 'bg-gray-100 dark:bg-gray-700'} rounded-full`}>
                        {icon}
                    </div>
                    <div className="flex-1">
                        <p className="text-sm text-gray-500 dark:text-gray-400">{title}</p>
                        <p className="text-xl sm:text-2xl font-bold text-gray-800 dark:text-gray-100 mt-1">{value}</p>
                        {change && (
                            <p className={`text-sm mt-2 ${changeType === 'increase' ? 'text-green-500' : 'text-red-500'}`}>
                                {change}
                            </p>
                        )}
                    </div>
                </div>
            ) : (
                <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{title}</p>
                    <p className="text-xl sm:text-2xl font-bold text-gray-800 dark:text-gray-100 mt-1">{value}</p>
                    {change && (
                        <p className={`text-sm mt-2 ${changeType === 'increase' ? 'text-green-500' : 'text-red-500'}`}>
                            {change}
                        </p>
                    )}
                </div>
            )}
        </div>
    );
};

export default StatCard;

