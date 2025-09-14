import React, { useEffect, useState } from 'react';
import { CloseIcon, CheckCircleIcon, ErrorIcon } from '../../constants/icons';

export type ToastType = 'success' | 'error';

export interface ToastData {
    id: string;
    type: ToastType;
    title: string;
    message: string;
}

interface ToastComponentProps extends ToastData {
    onDismiss: (id: string) => void;
}

const toastConfig = {
    success: {
        icon: <CheckCircleIcon className="h-6 w-6" />,
        bg: 'bg-green-500',
        progress: 'bg-green-600',
    },
    error: {
        icon: <ErrorIcon className="h-6 w-6" />,
        bg: 'bg-red-500',
        progress: 'bg-red-600',
    },
};

const Toast: React.FC<ToastComponentProps> = ({ id, type, title, message, onDismiss }) => {
    const [exiting, setExiting] = useState(false);
    const [progress, setProgress] = useState(100);

    useEffect(() => {
        const duration = 5000;
        const interval = setInterval(() => {
            setProgress(prev => {
                if (prev <= 0) {
                    clearInterval(interval);
                    return 0;
                }
                return prev - (100 / (duration / 50));
            });
        }, 50);

        const timer = setTimeout(() => {
            setExiting(true);
            setTimeout(() => onDismiss(id), 300); // Wait for exit animation
        }, duration);

        return () => {
            clearTimeout(timer);
            clearInterval(interval);
        };
    }, [id, onDismiss]);

    const handleDismiss = () => {
        setExiting(true);
        setTimeout(() => onDismiss(id), 300);
    };

    const config = toastConfig[type];

    return (
        <div
            className={`relative flex items-start w-full max-w-sm p-4 text-white ${config.bg} rounded-xl shadow-lg overflow-hidden transition-all duration-300 transform ${exiting ? 'opacity-0 scale-95 translate-x-full' : 'opacity-100 scale-100 translate-x-0'}`}
            role="alert"
            aria-live="assertive"
            aria-atomic="true"
        >
            <div className="flex-shrink-0">{config.icon}</div>
            <div className="ml-3 flex-1">
                <p className="text-sm font-bold">{title}</p>
                <p className="mt-1 text-sm">{message}</p>
            </div>
            <button onClick={handleDismiss} className="ml-4 p-1 rounded-md hover:bg-white/20 focus:outline-none focus:ring-2 focus:ring-white" aria-label="Close notification">
                <CloseIcon className="h-5 w-5" />
            </button>
            <div className={`absolute bottom-0 left-0 h-1 ${config.progress}`} style={{ width: `${progress}%` }}></div>
        </div>
    );
};

export default Toast;
