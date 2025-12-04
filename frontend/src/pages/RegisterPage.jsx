import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { Eye, EyeOff, CheckCircle, XCircle } from 'lucide-react';
import LoadingOverlay from '../components/LoadingOverlay';
import ErrorPopup from '../components/ErrorPopup';

const RegisterPage = () => {
  const navigate = useNavigate();
  const { sendRegistrationOTP, register } = useAuth();
  const { t } = useLanguage();
  const [step, setStep] = useState(1); // 1: Form info, 2: OTP verification
  const [loading, setLoading] = useState(false);
  const [redirecting, setRedirecting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showErrorPopup, setShowErrorPopup] = useState(false);
  const [errorPopupMessage, setErrorPopupMessage] = useState('');
  const [errorPopupTitle, setErrorPopupTitle] = useState('');

  // Form states
  const [formData, setFormData] = useState({
    email: '',
    phone: '',
    name: '',
    password: '',
    confirmPassword: '',
    otp: ''
  });

  // Password requirements state
  const [passwordRequirements, setPasswordRequirements] = useState({
    length: false,
    uppercase: false,
    lowercase: false,
    number: false,
    specialChar: false
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    setError('');
    setMessage('');

    // Validate password requirements when password changes
    if (name === 'password') {
      validatePasswordRequirements(value);
    }
  };

  const validatePasswordRequirements = (password) => {
    setPasswordRequirements({
      length: password.length >= 6,
      uppercase: /[A-Z]/.test(password),
      lowercase: /[a-z]/.test(password),
      number: /[0-9]/.test(password),
      specialChar: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)
    });
  };

  const isPasswordValid = () => {
    return Object.values(passwordRequirements).every(requirement => requirement);
  };

  const showError = (title, message) => {
    setErrorPopupTitle(title);
    setErrorPopupMessage(message);
    setShowErrorPopup(true);
  };

  const validateForm = () => {
    if (!formData.email || !formData.phone || !formData.name || !formData.password) {
      showError(t('fillAllFields'), '');
      return false;
    }

    if (!isPasswordValid()) {
      showError(t('pwdNotMeet'), '');
      return false;
    }

    if (formData.password !== formData.confirmPassword) {
      showError(t('confirmPwdNotMatch'), '');
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      showError(t('invalidEmail'), '');
      return false;
    }

    const phoneRegex = /^[0-9]{10,11}$/;
    if (!phoneRegex.test(formData.phone)) {
      showError(t('invalidPhone'), '');
      return false;
    }

    return true;
  };

  const handleSendOTP = async () => {
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setError('');
    setMessage('');

    try {
      const result = await sendRegistrationOTP(formData.phone);
      
      if (result.success) {
        setMessage(t('otpSent'));
        setStep(2);
      } else {
        setError(result.message);
      }
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    
    if (!formData.otp) {
      setError(t('enterOTP'));
      return;
    }

    setLoading(true);
    setError('');
    setMessage('');

    try {
      const result = await register({
        email_phu_huynh: formData.email,
        sdt: formData.phone,
        ten_phu_huynh: formData.name,
        mat_khau: formData.password,
        otp: formData.otp
      });
      
      if (result.success) {
        setMessage(t('registerSuccess'));
        setLoading(false);
        setRedirecting(true);
        setTimeout(() => {
          navigate('/admin');
        }, 2000);
      } else {
        setError(result.message);
      }
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const RequirementItem = ({ met, text }) => (
    <div className={`flex items-center space-x-2 text-sm ${met ? 'text-green-600' : 'text-gray-500'}`}>
      {met ? (
        <CheckCircle className="h-4 w-4" />
      ) : (
        <XCircle className="h-4 w-4" />
      )}
      <span>{text}</span>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col justify-center py-12 sm:px-6 lg:px-8" style={{backgroundColor: '#f9fafb'}}>
      {/* Back to Home Button */}
      <div className="absolute top-4 left-4">
        <button
          onClick={() => navigate('/')}
          className="flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors"
          style={{backgroundColor: '#ffffff', color: '#374151', border: '1px solid #d1d5db', cursor: 'pointer'}}
          onMouseEnter={(e) => {
            e.target.style.backgroundColor = '#f9fafb';
            e.target.style.borderColor = '#2563eb';
          }}
          onMouseLeave={(e) => {
            e.target.style.backgroundColor = '#ffffff';
            e.target.style.borderColor = '#d1d5db';
          }}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          <span className="text-sm font-medium">{t('backToHome')}</span>
        </button>
      </div>
      
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="text-center">
          <img 
            src="/logo.png" 
            alt="KidsLock" 
            className="mx-auto h-16 w-auto"
          />
          <h2 className="mt-6 text-center text-3xl font-extrabold" style={{color: '#111827'}}>
            {t('registerTitle')}
          </h2>
          <p className="mt-2 text-center text-sm" style={{color: '#4b5563'}}>
            {t('alreadyHaveAccount')}{' '}
            <button
              onClick={() => navigate('/login')}
              className="font-medium"
              style={{color: '#2563eb'}}
              onMouseEnter={(e) => e.target.style.color = '#1d4ed8'}
              onMouseLeave={(e) => e.target.style.color = '#2563eb'}
            >
              {t('loginHere')}
            </button>
          </p>
        </div>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="py-8 px-4 shadow sm:rounded-lg sm:px-10" style={{backgroundColor: '#ffffff'}}>
          {/* Progress Steps */}
          <div className="flex items-center justify-center space-x-4 mb-6">
            <div className={`flex items-center ${step >= 1 ? '' : ''}`} style={{color: step >= 1 ? '#2563eb' : '#9ca3af'}}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                step >= 1 ? '' : ''
              }`} style={{
                backgroundColor: step >= 1 ? '#2563eb' : '#e5e7eb',
                color: step >= 1 ? '#ffffff' : '#4b5563'
              }}>
                1
              </div>
              <span className="ml-2 text-sm font-medium">{t('infoStep')}</span>
            </div>
            <div className={`w-8 h-0.5 ${step >= 2 ? '' : ''}`} style={{backgroundColor: step >= 2 ? '#2563eb' : '#e5e7eb'}}></div>
            <div className={`flex items-center ${step >= 2 ? '' : ''}`} style={{color: step >= 2 ? '#2563eb' : '#9ca3af'}}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                step >= 2 ? '' : ''
              }`} style={{
                backgroundColor: step >= 2 ? '#2563eb' : '#e5e7eb',
                color: step >= 2 ? '#ffffff' : '#4b5563'
              }}>
                2
              </div>
              <span className="ml-2 text-sm font-medium">{t('verifyStep')}</span>
            </div>
          </div>

          {/* Messages */}
          {message && (
            <div className="mb-4 px-4 py-3 rounded-md" style={{backgroundColor: '#f0fdf4', borderColor: '#bbf7d0', borderWidth: '1px', color: '#166534'}}>
              {message}
            </div>
          )}
          
          {error && (
            <div className="mb-4 px-4 py-3 rounded-md" style={{backgroundColor: '#fef2f2', borderColor: '#fecaca', borderWidth: '1px', color: '#dc2626'}}>
              {error}
            </div>
          )}

          {/* Step 1: Registration Form */}
          {step === 1 && (
            <form className="space-y-6" onSubmit={(e) => { e.preventDefault(); handleSendOTP(); }}>
              <div>
                <label htmlFor="email" className="block text-sm font-medium" style={{color: '#374151'}}>
                  Email
                </label>
                <div className="mt-1">
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={formData.email}
                    onChange={handleInputChange}
                    className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    placeholder={t('emailPlaceholder')}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="phone" className="block text-sm font-medium" style={{color: '#374151'}}>
                  {t('phoneLabel')}
                </label>
                <div className="mt-1">
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    placeholder={t('phonePlaceholder')}
                  />
                </div>
                <p className="mt-1 text-xs" style={{color: '#6b7280'}}>
                  {t('weWillSendOTP')}
                </p>
              </div>

              <div>
                <label htmlFor="name" className="block text-sm font-medium" style={{color: '#374151'}}>
                  {t('fullNameLabel')}
                </label>
                <div className="mt-1">
                  <input
                    id="name"
                    name="name"
                    type="text"
                    required
                    value={formData.name}
                    onChange={handleInputChange}
                    className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    placeholder={t('fullNamePlaceholder')}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-medium" style={{color: '#374151'}}>
                  {t('passwordLabel')}
                </label>
                <div className="mt-1 relative">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    required
                    value={formData.password}
                    onChange={handleInputChange}
                    className="appearance-none block w-full px-3 py-2 pr-10 border border-gray-300 rounded-md placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    placeholder={t('passwordPlaceholder')}
                  />
                  <button
                    type="button"
                    tabIndex="-1"
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4 text-gray-400 hover:text-gray-600" />
                    ) : (
                      <Eye className="h-4 w-4 text-gray-400 hover:text-gray-600" />
                    )}
                  </button>
                </div>
                
                {/* Password Requirements */}
                <div className="mt-3 p-3 rounded-md space-y-2" style={{backgroundColor: '#f9fafb'}}>
                  <p className="text-sm font-medium" style={{color: '#374151'}}>{t('passwordRequirementsTitle')}</p>
                    <RequirementItem 
                      met={passwordRequirements.length} 
                      text={t('reqAtLeast6')} 
                    />
                  <RequirementItem 
                    met={passwordRequirements.uppercase} 
                    text={t('reqUpper')} 
                  />
                  <RequirementItem 
                    met={passwordRequirements.lowercase} 
                    text={t('reqLower')} 
                  />
                  <RequirementItem 
                    met={passwordRequirements.number} 
                    text={t('reqNumber')} 
                  />
                  <RequirementItem 
                    met={passwordRequirements.specialChar} 
                    text={t('reqSpecial')} 
                  />
                </div>
              </div>

              <div>
                <label htmlFor="confirmPassword" className="block text-sm font-medium" style={{color: '#374151'}}>
                  {t('confirmPasswordLabel')}
                </label>
                <div className="mt-1 relative">
                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    autoComplete="new-password"
                    required
                    value={formData.confirmPassword}
                    onChange={handleInputChange}
                    className={`appearance-none block w-full px-3 py-2 pr-10 border rounded-md placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm ${
                      formData.confirmPassword && formData.password !== formData.confirmPassword
                        ? 'border-red-300'
                        : formData.confirmPassword && formData.password === formData.confirmPassword
                        ? 'border-green-300'
                        : 'border-gray-300'
                    }`}
                    placeholder={t('confirmPasswordPlaceholder')}
                  />
                  <button
                    type="button"
                    tabIndex="-1"
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-4 w-4 text-gray-400 hover:text-gray-600" />
                    ) : (
                      <Eye className="h-4 w-4 text-gray-400 hover:text-gray-600" />
                    )}
                  </button>
                </div>
                {formData.confirmPassword && formData.password !== formData.confirmPassword && (
                  <p className="mt-1 text-sm text-red-600">{t('confirmPwdMismatch')}</p>
                )}
                {formData.confirmPassword && formData.password === formData.confirmPassword && isPasswordValid() && (
                  <p className="mt-1 text-sm text-green-600">{t('confirmPwdOk')}</p>
                )}
              </div>

              <div>
                <button
                  type="submit"
                  disabled={loading}
                  className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{backgroundColor: '#2563eb', color: '#ffffff'}}
                  onMouseEnter={(e) => !loading && (e.target.style.backgroundColor = '#1d4ed8')}
                  onMouseLeave={(e) => !loading && (e.target.style.backgroundColor = '#2563eb')}
                >
                  {loading ? t('sendingOTP') : t('sendOTP')}
                </button>
              </div>
            </form>
          )}

          {/* Step 2: OTP Verification */}
          {step === 2 && (
            <form className="space-y-6" onSubmit={handleRegister}>
              <div className="text-center mb-6">
                <h3 className="text-lg font-medium" style={{color: '#111827'}}>{t('verifyingPhone')}</h3>
                <p className="mt-2 text-sm" style={{color: '#4b5563'}}>
                  {t('otpSentTo')} <strong>{formData.phone}</strong>
                </p>
              </div>

              <div>
                <label htmlFor="otp" className="block text-sm font-medium" style={{color: '#374151'}}>
                  {t('otp')}
                </label>
                <div className="mt-1">
                  <input
                    id="otp"
                    name="otp"
                    type="text"
                    required
                    value={formData.otp}
                    onChange={handleInputChange}
                    className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm text-center text-lg tracking-widest"
                    placeholder={t('otpPlaceholder')}
                    maxLength="6"
                  />
                </div>
                <p className="mt-1 text-xs" style={{color: '#6b7280'}}>
                  {t('otpValid5Min')}
                </p>
              </div>

              <div className="flex space-x-3">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="flex-1 py-2 px-4 border rounded-md text-sm font-medium transition-colors"
                  style={{borderColor: '#d1d5db', color: '#374151', backgroundColor: '#ffffff'}}
                  onMouseEnter={(e) => e.target.style.backgroundColor = '#f9fafb'}
                  onMouseLeave={(e) => e.target.style.backgroundColor = '#ffffff'}
                >
                  {t('back')}
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 py-2 px-4 border border-transparent text-sm font-medium rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{backgroundColor: '#2563eb', color: '#ffffff'}}
                  onMouseEnter={(e) => !e.target.disabled && (e.target.style.backgroundColor = '#1d4ed8')}
                  onMouseLeave={(e) => !e.target.disabled && (e.target.style.backgroundColor = '#2563eb')}
                >
                  {loading ? t('completingRegister') : t('completeRegister')}
                </button>
              </div>
            </form>
          )}

          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2" style={{backgroundColor: '#ffffff', color: '#6b7280'}}>{t('orText')}</span>
              </div>
            </div>

            <div className="mt-6">
              <button
                onClick={() => navigate('/login')}
                className="w-full inline-flex justify-center py-2 px-4 border rounded-md shadow-sm text-sm font-medium transition-colors"
                style={{borderColor: '#d1d5db', color: '#6b7280', backgroundColor: '#ffffff'}}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#f9fafb'}
                onMouseLeave={(e) => e.target.style.backgroundColor = '#ffffff'}
                >
                {t('loginWithExisting')}
              </button>
            </div>
          </div>
        </div>
      </div>
      
      {/* Loading Overlay */}
      <LoadingOverlay 
        isVisible={redirecting} 
        message={t('registerSuccess')} 
      />

      {/* Error Popup */}
      <ErrorPopup
        isVisible={showErrorPopup}
        onClose={() => setShowErrorPopup(false)}
        message={errorPopupMessage}
        title={errorPopupTitle}
      />
    </div>
  );
};

export default RegisterPage;