import React from 'react';

interface EmptyStateProps {
    icon?: React.ReactNode;
    title: string;
    message?: string;
    action?: React.ReactNode;
}

const EmptyState: React.FC<EmptyStateProps> = ({ icon, title, message, action }) => {
    return (
        <div className="text-center py-12 sm:py-16 text-gray-500 dark:text-gray-400 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
            {icon && (
                <div className="flex justify-center mb-4">
                    {icon}
                </div>
            )}
            <h4 className="mt-4 text-lg font-semibold">{title}</h4>
            {message && <p className="text-sm mt-2">{message}</p>}
            {action && (
                <div className="mt-6">
                    {action}
                </div>
            )}
        </div>
    );
};

export default EmptyState;

