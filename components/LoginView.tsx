import React, { useState } from 'react';
import { Hexagon, Mail, Lock, ArrowRight, AlertCircle, User } from 'lucide-react';
import { UserRole } from '../types';

interface LoginViewProps {
  onLogin: (email: string, pass: string) => void;
  onRegister?: (name: string, email: string, pass: string) => void;
}

const LoginView: React.FC<LoginViewProps> = ({ onLogin, onRegister }) => {
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('ahmet@email.com');
  const [password, setPassword] = useState('student123');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    // Simulate network delay
    setTimeout(() => {
      if (isRegisterMode) {
        // Registration validation
        if (!name || !email || !password || !confirmPassword) {
          setError('Lütfen tüm alanları doldurun.');
          setIsLoading(false);
          return;
        }
        if (password !== confirmPassword) {
          setError('Şifreler eşleşmiyor.');
          setIsLoading(false);
          return;
        }
        if (password.length < 6) {
          setError('Şifre en az 6 karakter olmalıdır.');
          setIsLoading(false);
          return;
        }
        if (onRegister) {
          onRegister(name, email, password);
        }
      } else {
        // Login validation
        if (!email || !password) {
          setError('Lütfen tüm alanları doldurun.');
          setIsLoading(false);
          return;
        }
        onLogin(email, password);
      }
      setIsLoading(false);
    }, 800);
  };

  const toggleMode = () => {
    setIsRegisterMode(!isRegisterMode);
    setError('');
    setName('');
    setEmail('');
    setPassword('');
    setConfirmPassword('');
  };

  // Helper to set demo credentials
  const fillCredentials = (role: UserRole) => {
    if (role === 'admin') {
      setEmail('admin@platform.com');
      setPassword('admin123');
    } else {
      setEmail('ahmet@email.com');
      setPassword('student123');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4 font-sans">
      <div className="max-w-4xl w-full bg-white dark:bg-gray-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col md:flex-row animate-fadeIn">
        
        {/* Left Side - Branding */}
        <div className="md:w-1/2 bg-gradient-to-br from-blue-600 to-indigo-800 p-12 text-white flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
          <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-blue-500 rounded-full mix-blend-multiply filter blur-xl opacity-70"></div>
          <div className="absolute -top-24 -right-24 w-64 h-64 bg-indigo-500 rounded-full mix-blend-multiply filter blur-xl opacity-70"></div>
          
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-8">
              <div className="bg-white dark:bg-gray-800/20 p-2 rounded-xl backdrop-blur-sm">
                <Hexagon className="w-8 h-8 text-white fill-white" />
              </div>
              <span className="text-2xl font-bold tracking-tight">Eğitim Platformu</span>
            </div>
            
            <h1 className="text-4xl font-bold mb-6 leading-tight">
              Geleceğinize <br/>
              <span className="text-blue-200">Bugün Hazırlanın.</span>
            </h1>
            <p className="text-blue-100 text-lg leading-relaxed opacity-90">
              Komiser Yardımcılığı ve PAEM sınavlarına yönelik en kapsamlı hazırlık platformuna hoş geldiniz.
            </p>
          </div>

          <div className="relative z-10 mt-12">
            <div className="flex items-center gap-4 text-sm font-medium text-blue-200">
              <div className="flex -space-x-2">
                {[1,2,3,4].map(i => (
                  <img key={i} className="w-8 h-8 rounded-full border-2 border-indigo-800" src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${i*123}`} alt="User" />
                ))}
              </div>
              <p>5.000+ Aday Hazırlanıyor</p>
            </div>
          </div>
        </div>

        {/* Right Side - Login/Register Form */}
        <div className="md:w-1/2 p-12 flex flex-col justify-center">
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">
              {isRegisterMode ? 'Kayıt Ol' : 'Giriş Yap'}
            </h2>
            <p className="text-gray-500">
              {isRegisterMode 
                ? 'Yeni hesap oluşturmak için bilgilerinizi girin.' 
                : 'Hesabınıza erişmek için bilgilerinizi girin.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="p-4 bg-red-50 border border-red-100 rounded-xl flex items-start gap-3 text-red-700 text-sm">
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                <p>{error}</p>
              </div>
            )}

            {isRegisterMode && (
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700 ml-1">Ad Soyad</label>
                <div className="relative">
                  <User className="absolute left-4 top-3.5 w-5 h-5 text-gray-400" />
                  <input 
                    type="text" 
                    className="w-full pl-12 pr-4 py-3 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-4 focus:ring-blue-50 focus:border-blue-500 outline-none transition-all"
                    placeholder="Adınız Soyadınız"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
              </div>
            )}

            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-700 ml-1">E-posta Adresi</label>
              <div className="relative">
                <Mail className="absolute left-4 top-3.5 w-5 h-5 text-gray-400" />
                <input 
                  type="email" 
                  className="w-full pl-12 pr-4 py-3 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-4 focus:ring-blue-50 focus:border-blue-500 outline-none transition-all"
                  placeholder="ornek@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center ml-1">
                <label className="text-sm font-bold text-gray-700">Şifre</label>
                {!isRegisterMode && (
                  <a href="#" className="text-xs font-bold text-blue-600 hover:underline">Şifremi Unuttum?</a>
                )}
              </div>
              <div className="relative">
                <Lock className="absolute left-4 top-3.5 w-5 h-5 text-gray-400" />
                <input 
                  type="password" 
                  className="w-full pl-12 pr-4 py-3 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-4 focus:ring-blue-50 focus:border-blue-500 outline-none transition-all"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            {isRegisterMode && (
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700 ml-1">Şifre Tekrar</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-3.5 w-5 h-5 text-gray-400" />
                  <input 
                    type="password" 
                    className="w-full pl-12 pr-4 py-3 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-4 focus:ring-blue-50 focus:border-blue-500 outline-none transition-all"
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                </div>
              </div>
            )}

            <button 
              type="submit"
              disabled={isLoading}
              className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-blue-700 transition-all shadow-lg hover:shadow-blue-200 active:scale-[0.98] flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  {isRegisterMode ? 'Kayıt Ol' : 'Giriş Yap'} <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </form>

          {/* Toggle Login/Register */}
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {isRegisterMode ? 'Zaten hesabınız var mı?' : 'Hesabınız yok mu?'}
              {' '}
              <button 
                onClick={toggleMode}
                className="font-bold text-blue-600 hover:underline"
              >
                {isRegisterMode ? 'Giriş Yap' : 'Kayıt Ol'}
              </button>
            </p>
          </div>

          {/* Demo Login Helpers - Only show in login mode */}
          {!isRegisterMode && (
            <div className="mt-8 pt-6 border-t border-gray-100">
              <p className="text-xs text-gray-400 text-center mb-4 font-bold uppercase tracking-wider">Hızlı Giriş (Demo)</p>
              <div className="grid grid-cols-2 gap-3">
                <button 
                  onClick={() => fillCredentials('student')}
                  className="py-2 px-4 bg-gray-50 hover:bg-gray-100 border border-gray-200 dark:border-gray-700 rounded-lg text-xs font-bold text-gray-600 dark:text-gray-400 transition-colors"
                >
                  Öğrenci Girişi
                </button>
                <button 
                  onClick={() => fillCredentials('admin')}
                  className="py-2 px-4 bg-purple-50 hover:bg-purple-100 border border-purple-200 rounded-lg text-xs font-bold text-purple-600 transition-colors"
                >
                  Yönetici Girişi
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default LoginView;
