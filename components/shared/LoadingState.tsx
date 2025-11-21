import React from 'react';
import { ArrowPathIcon } from '../../constants';

interface LoadingStateProps {
    title?: string;
    message?: string;
    icon?: React.ReactNode;
}

const LoadingState: React.FC<LoadingStateProps> = ({ 
    title = 'Loading...', 
    message = 'Fetching data from the server.',
    icon
}) => {
    return (
        <div className="flex items-center justify-center min-h-[60vh]">
            <div className="text-center text-gray-500 dark:text-gray-400">
                {icon || <ArrowPathIcon className="w-12 h-12 mx-auto text-cyan-500 animate-spin" />}
                <h4 className="mt-4 text-lg font-semibold">{title}</h4>
                {message && <p className="text-sm">{message}</p>}
            </div>
        </div>
    );
};

export default LoadingState;

