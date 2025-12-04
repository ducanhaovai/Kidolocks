import React, { useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import kilovia from '../assets/kilovia.png';
import kidolocks from '../assets/kidolocks.png';
import huce from '../assets/huce.png';
import rdsic from '../assets/rdsic.png';
import footerBg from '../assets/footer.png';

const ContactSection = () => {
    const [email, setEmail] = useState('');
    const { t } = useLanguage();

    const handleSubmit = (e) => {
        e.preventDefault();
        // Handle email submission
        console.log('Email submitted:', email);
        setEmail('');
    };

    return (
        <div className="relative flex items-center justify-center" style={{
            backgroundImage: `url(${footerBg})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center -20%',
            backgroundRepeat: 'no-repeat',
            minHeight: '60vh'
        }}>
            <div className="relative z-10 pt-56 sm:pt-48 md:pt-52 lg:pt-48 xl:pt-52 pb-12 px-10 sm:px-16 lg:px-28 w-full">
                <div className="mx-auto">
                    {/* Header Section */}
                    <div className="flex flex-col lg:flex-row items-center justify-between mb-16">
                    </div>

                    {/* Main Content */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 mb-16 text-center lg:text-left">
                        {/* Left Section - RDSIC Training System */}
                        <div className="flex flex-col items-center lg:items-start lg:col-span-2">
                            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold uppercase mb-4" style={{color: 'white'}}>
                                {t('rdsicTitle')}
                            </h2>
                            
                            <div className="space-y-2 mt-4">
                                <div className="text-center lg:text-left" style={{color: 'white'}}>
                                    <span className="font-medium">{t('mainOffice')}</span>
                                    <span> {t('addressMainValue')}</span>
                                </div>
                            </div>
                        </div>

                        {/* Right Section - Contact Information */}
                        <div className="flex flex-col items-center lg:items-start">
                            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold uppercase mb-8" style={{color: 'white'}}>
                                {t('contactInfo')}
                            </h2>
                            
                            <div className="space-y-2">
                                <div className="flex flex-col sm:flex-row justify-center sm:justify-start" style={{color: 'white'}}>
                                    <span className="font-medium w-auto sm:w-24 mb-1 sm:mb-0">
                                        <span className="sm:hidden">{t('hotline')}</span>
                                        <span className="hidden sm:inline">{t('hotline')}</span>
                                    </span>
                                    <span>0989 427 809</span>
                                </div>
                                <div className="flex flex-col sm:flex-row justify-center sm:justify-start" style={{color: 'white'}}>
                                    <span className="w-auto sm:w-24 mb-1 sm:mb-0"></span>
                                    <span>0914 388 841</span>
                                </div>
                                <div className="flex flex-row sm:flex-row justify-center sm:justify-start" style={{color: 'white'}}>
                                    <span className="font-medium w-auto sm:w-24 mb-1 sm:mb-0 mr-2 sm:mr-0">
                                        <span className="sm:hidden">{t('email')}</span>
                                        <span className="hidden sm:inline">{t('email')}</span>
                                    </span>
                                    <span>admin@rdsic.edu.vn</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Bottom Section */}
                    <div className="flex flex-col lg:flex-row items-center justify-between">
                        {/* Left - Products */}
                        

                        {/* Right - Logos and Copyright */}
                       
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ContactSection;
