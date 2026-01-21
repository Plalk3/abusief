
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Glasses, Lock, User as UserIcon, AlertCircle } from 'lucide-react';
import { Input, Button } from '../components/UI';
import { StorageService } from '../services/storage';
import { User } from '../types';

interface LoginProps {
  onLogin: (user: User) => void;
}

export const LoginPage = ({ onLogin }: LoginProps) => {
  const navigate = useNavigate();
  const [userCode, setUserCode] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Simulate network delay for effect
    setTimeout(() => {
      const user = StorageService.login(userCode, password);
      if (user) {
        onLogin(user);
        navigate('/');
      } else {
        setError('اسم المستخدم أو كلمة المرور غير صحيحة');
        setLoading(false);
      }
    }, 600);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden">
        <div className="bg-blue-600 px-8 py-8 text-center">
          <div className="mx-auto w-16 h-16 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm mb-4">
            <Glasses className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-1">مدير متجر البصريات</h1>
          <p className="text-blue-100 text-sm">سجل الدخول لإدارة متجرك</p>
        </div>
        
        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center text-sm">
              <AlertCircle className="w-4 h-4 ml-2" />
              {error}
            </div>
          )}

          <div className="space-y-4">
            <div className="relative">
              <UserIcon className="absolute right-3 top-3.5 h-5 w-5 text-slate-400" />
              <input
                type="text"
                value={userCode}
                onChange={(e) => setUserCode(e.target.value)}
                placeholder="اسم المستخدم"
                className="w-full pr-10 pl-4 py-3 bg-slate-50 text-slate-900 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                required
              />
            </div>
            <div className="relative">
              <Lock className="absolute right-3 top-3.5 h-5 w-5 text-slate-400" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="كلمة المرور"
                className="w-full pr-10 pl-4 py-3 bg-slate-50 text-slate-900 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                required
              />
            </div>
          </div>

          <Button 
            type="submit" 
            className="w-full py-3 text-lg shadow-lg shadow-blue-500/30" 
            loading={loading}
          >
            تسجيل الدخول
          </Button>
        </form>
      </div>
    </div>
  );
};
