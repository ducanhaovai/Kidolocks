import React, { useEffect, useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';

const ErrorPopup = ({ isVisible, onClose, message, title }) => {
    const [showAnimation, setShowAnimation] = useState(false);
    const { t } = useLanguage();

    useEffect(() => {
        if (isVisible) {
            // Delay để animation chạy mượt
            setTimeout(() => setShowAnimation(true), 100);
        } else {
            setShowAnimation(false);
        }
    }, [isVisible]);

    const handleConfirm = () => {
        setShowAnimation(false);
        setTimeout(() => {
            onClose();
        }, 300);
    };

    if (!isVisible) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <div 
                className={`absolute inset-0 transition-opacity duration-300`}
                style={{backgroundColor: '#000000', opacity: showAnimation ? 0.5 : 0}}
                onClick={handleConfirm}
            />
            
            {/* Popup */}
            <div 
                className={`relative rounded-2xl shadow-2xl max-w-md w-full mx-4 transform transition-all duration-300 ${
                    showAnimation 
                        ? 'scale-100 opacity-100 translate-y-0' 
                        : 'scale-95 opacity-0 translate-y-4'
                }`}
                style={{backgroundColor: '#ffffff'}}
            >
                {/* Error Icon với animation */}
                <div className="flex justify-center pt-8 pb-4">
                    <div 
                        className={`w-20 h-20 rounded-full flex items-center justify-center transition-all duration-500 ${
                            showAnimation ? 'scale-100 rotate-0' : 'scale-0 rotate-180'
                        }`}
                        style={{backgroundColor: '#ef4444'}}
                    >
                        <svg 
                            className="w-10 h-10" 
                            fill="none" 
                            stroke="currentColor" 
                            viewBox="0 0 24 24"
                            style={{color: '#ffffff'}}
                        >
                            <path 
                                strokeLinecap="round" 
                                strokeLinejoin="round" 
                                strokeWidth={3} 
                                d="M6 18L18 6M6 6l12 12" 
                            />
                        </svg>
                    </div>
                </div>

                {/* Content */}
                <div className="px-8 pb-8 text-center">
                    <h2 className="text-2xl font-bold mb-2" style={{color: '#1f2937'}}>
                        {title || t('info')}
                    </h2>
                    
                    {message && (
                        <p className="mb-6" style={{color: '#4b5563'}}>
                            {message}
                        </p>
                    )}

                    {/* Confirmation Button */}
                    <button
                        onClick={handleConfirm}
                        className="w-full py-3 px-6 rounded-xl font-bold transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105"
                        style={{backgroundColor: '#ef4444', color: '#ffffff'}}
                    >
                        {t('close')}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ErrorPopup;

