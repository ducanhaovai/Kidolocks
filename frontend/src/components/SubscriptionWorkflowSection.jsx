import React, { useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';

const SubscriptionWorkflowSection = () => {
    const { t } = useLanguage();
    const [expandedSections, setExpandedSections] = useState({
        pricingLevels: true,
        autoRenewal: true,
        cancelAutoRenewal: true
    });

    const toggleSection = (section) => {
        setExpandedSections(prev => ({
            ...prev,
            [section]: !prev[section]
        }));
    };

    return (
        <section className="relative align-center w-full bg-white py-16">
        {/* Content Container */}
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-8xl mx-auto">
            <div className="pt-8">
              <div 
                className="text-xl sm:text-base md:text-lg lg:text-xl font-medium mb-4 text-center"
                style={{ color: '#6b7280', fontFamily: 'Myriad Pro, sans-serif' }}
              >
                {t('finalSessionCopyright')}
              </div>
              
              <div className="space-y-2 text-center">
                <p 
                  className="text-xl sm:text-base md:text-lg lg:text-xl leading-relaxed"
                  style={{ color: '#6b7280', fontFamily: 'Myriad Pro, sans-serif' }}
                >
                  {t('finalSessionCopyrightText1')}
                </p>
                <p 
                  className="text-xl sm:text-base md:text-lg lg:text-xl leading-relaxed"
                  style={{ color: '#6b7280', fontFamily: 'Myriad Pro, sans-serif' }}
                >
                  {t('finalSessionCopyrightText2')}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
};

export default SubscriptionWorkflowSection;
