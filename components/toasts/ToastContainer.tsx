import React from 'react';
import Toast, { ToastData } from './Toast';

interface ToastContainerProps {
    toasts: ToastData[];
    onDismiss: (id: string) => void;
}

const ToastContainer: React.FC<ToastContainerProps> = ({ toasts, onDismiss }) => {
    return (
        <div className="fixed top-24 right-4 z-[100] w-full max-w-sm space-y-3">
            {toasts.map((toast) => (
                <Toast key={toast.id} {...toast} onDismiss={onDismiss} />
            ))}
        </div>
    );
};

export default ToastContainer;
