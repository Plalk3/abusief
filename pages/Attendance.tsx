
import React, { useEffect, useState } from 'react';
import { 
  Clock,
  LogIn,
  LogOut as LogOutIcon,
  Timer,
  History,
  Calendar
} from 'lucide-react';
import { StorageService } from '../services/storage';
import { AttendanceRecord, User } from '../types';

export const Attendance = () => {
  const currentUser = StorageService.getCurrentUser();
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [activeRecord, setActiveRecord] = useState<AttendanceRecord | null>(null);
  const [elapsed, setElapsed] = useState<string>('00:00:00');

  const refreshRecords = () => {
    if (!currentUser) return;
    const todayRecords = StorageService.getTodayAttendanceRecords(currentUser.id);
    setRecords(todayRecords);
    const active = todayRecords.find(r => r.checkOut === null);
    setActiveRecord(active || null);
  };

  useEffect(() => {
    refreshRecords();
    const timer = setInterval(() => {
      if (activeRecord && activeRecord.checkIn) {
        const start = new Date(activeRecord.checkIn).getTime();
        const now = new Date().getTime();
        const diff = now - start;
        const h = Math.floor(diff / 3600000);
        const m = Math.floor((diff % 3600000) / 60000);
        const s = Math.floor((diff % 60000) / 1000);
        setElapsed(`${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [currentUser?.id, activeRecord]);

  const handleCheckIn = () => {
    if (!currentUser) return;
    StorageService.checkIn(currentUser);
    refreshRecords();
  };

  const handleCheckOut = () => {
    if (!currentUser) return;
    const success = StorageService.checkOutLatest(currentUser.id);
    if (!success) {
      alert("لا يوجد تسجيل حضور مفتوح حالياً لإغلاقه!");
    }
    refreshRecords();
  };

  const formatTime = (iso: string | null) => {
    if (!iso) return '-';
    return new Date(iso).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  const calculateSessionDuration = (checkIn: string, checkOut: string | null) => {
    const start = new Date(checkIn).getTime();
    const end = checkOut ? new Date(checkOut).getTime() : new Date().getTime();
    const diff = end - start;
    const h = Math.floor(diff / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    return `${h} س و ${m} د`;
  };

  if (!currentUser) return null;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
        <div className="bg-gradient-to-l from-blue-600 to-indigo-700 p-8 rounded-[2rem] text-white shadow-xl flex flex-col md:flex-row justify-between items-center gap-6 overflow-hidden relative">
            <div className="relative z-10 text-center md:text-right">
                <h1 className="text-3xl font-black mb-2 flex items-center justify-center md:justify-start gap-3">
                    <Clock className="w-8 h-8" />
                    تسجيل الحضور والانصراف
                </h1>
                <p className="text-blue-100 font-medium">مرحباً {currentUser.name}، يمكنك تسجيل حضورك وانصرافك من هنا.</p>
                <div className="mt-4 flex items-center justify-center md:justify-start gap-2 bg-white/10 w-fit px-4 py-2 rounded-full border border-white/20">
                    <Calendar size={16} />
                    <span className="text-sm font-bold">{new Date().toLocaleDateString('ar-EG', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                </div>
            </div>
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-x-1/2 -translate-y-1/2 blur-3xl"></div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
                <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 p-8">
                    <h3 className="text-xl font-black text-slate-800 mb-8 flex items-center gap-3">
                        <Clock size={24} className="text-blue-600" />
                        لوحة التحكم في الوقت
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <button 
                            onClick={handleCheckIn}
                            className="group flex flex-col items-center justify-center gap-6 p-10 bg-emerald-50 hover:bg-emerald-100 border-2 border-emerald-200 rounded-[3rem] transition-all hover:scale-[1.03] active:scale-95 shadow-sm"
                        >
                            <div className="w-20 h-20 bg-emerald-500 text-white rounded-3xl flex items-center justify-center shadow-xl group-hover:shadow-emerald-200 transition-all rotate-3 group-hover:rotate-0">
                                <LogIn size={40} />
                            </div>
                            <div className="text-center">
                                <span className="block text-2xl font-black text-emerald-700">تسجيل حضور</span>
                                <span className="text-sm text-emerald-600 font-bold opacity-70">بداية فترة عمل جديدة</span>
                            </div>
                        </button>

                        <button 
                            onClick={handleCheckOut}
                            className="group flex flex-col items-center justify-center gap-6 p-10 bg-rose-50 hover:bg-rose-100 border-2 border-rose-200 rounded-[3rem] transition-all hover:scale-[1.03] active:scale-95 shadow-sm"
                        >
                            <div className="w-20 h-20 bg-rose-500 text-white rounded-3xl flex items-center justify-center shadow-xl group-hover:shadow-rose-200 transition-all -rotate-3 group-hover:rotate-0">
                                <LogOutIcon size={40} />
                            </div>
                            <div className="text-center">
                                <span className="block text-2xl font-black text-rose-700">تسجيل انصراف</span>
                                <span className="text-sm text-rose-600 font-bold opacity-70">إغلاق فترة العمل الحالية</span>
                            </div>
                        </button>
                    </div>
                </div>

                <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden">
                    <div className="p-8 border-b border-slate-50 flex items-center justify-between bg-slate-50/50">
                        <h3 className="font-black text-slate-800 flex items-center gap-3">
                            <History size={24} className="text-blue-600" />
                            سجل حركات اليوم
                        </h3>
                        <span className="bg-blue-100 text-blue-700 px-4 py-1.5 rounded-full text-xs font-black">
                            {records.length} حركات مسجلة
                        </span>
                    </div>
                    <div className="overflow-x-auto">
                        {records.length === 0 ? (
                            <div className="p-20 text-center text-slate-300 flex flex-col items-center gap-4">
                                <History size={64} className="opacity-20" />
                                <p className="font-bold text-lg">لا توجد حركات حضور مسجلة لليوم حتى الآن</p>
                            </div>
                        ) : (
                            <table className="w-full text-right text-sm">
                                <thead className="bg-slate-50/50 text-slate-400 font-black">
                                    <tr>
                                        <th className="px-8 py-5">الحالة</th>
                                        <th className="px-8 py-5">وقت الحضور</th>
                                        <th className="px-8 py-5">وقت الانصراف</th>
                                        <th className="px-8 py-5 text-center">المدة</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50">
                                    {records.slice().reverse().map((r) => (
                                        <tr key={r.id} className="hover:bg-slate-50/80 transition-colors">
                                            <td className="px-8 py-5">
                                                <div className="flex items-center gap-3">
                                                    {r.checkOut ? (
                                                        <div className="w-3 h-3 bg-slate-300 rounded-full"></div>
                                                    ) : (
                                                        <div className="w-3 h-3 bg-emerald-500 rounded-full animate-pulse shadow-sm shadow-emerald-200"></div>
                                                    )}
                                                    <span className={`font-black text-sm ${r.checkOut ? 'text-slate-400' : 'text-emerald-600'}`}>
                                                        {r.checkOut ? 'مكتملة' : 'قيد العمل'}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-8 py-5 font-mono font-bold text-slate-600 text-lg">{formatTime(r.checkIn)}</td>
                                            <td className="px-8 py-5 font-mono font-bold text-slate-600 text-lg">{formatTime(r.checkOut)}</td>
                                            <td className="px-8 py-5 text-center">
                                                <span className="bg-blue-50 text-blue-800 px-4 py-1.5 rounded-2xl font-black text-xs border border-blue-100 shadow-sm">
                                                    {calculateSessionDuration(r.checkIn, r.checkOut)}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>
            </div>

            <div className="space-y-6">
                <div className="bg-slate-900 rounded-[2.5rem] p-10 flex flex-col items-center justify-center text-center relative overflow-hidden shadow-2xl min-h-[400px]">
                    <div className="absolute top-0 right-0 w-48 h-48 bg-blue-500/20 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl"></div>
                    <div className="absolute bottom-0 left-0 w-32 h-32 bg-indigo-500/10 rounded-full translate-y-1/2 -translate-x-1/2 blur-2xl"></div>
                    
                    <div className={`w-24 h-24 mb-6 rounded-full flex items-center justify-center border-2 border-dashed ${activeRecord ? 'border-blue-400 animate-spin-slow' : 'border-slate-700'}`}>
                        <Timer className={`w-12 h-12 ${activeRecord ? 'text-blue-400' : 'text-slate-700'}`} />
                    </div>
                    
                    <p className="text-xs text-slate-500 font-black uppercase tracking-[0.2em] mb-4">عداد الفترة النشطة</p>
                    
                    <div className={`text-6xl font-black font-mono tracking-tighter mb-4 ${activeRecord ? 'text-white' : 'text-slate-800'}`}>
                        {activeRecord ? elapsed : '00:00:00'}
                    </div>
                    
                    {activeRecord ? (
                        <div className="bg-blue-500/10 px-6 py-3 rounded-2xl border border-blue-500/20 backdrop-blur-sm">
                            <p className="text-xs text-blue-300 font-bold mb-1">بدأت في</p>
                            <p className="text-xl font-black text-white font-mono">{formatTime(activeRecord.checkIn)}</p>
                        </div>
                    ) : (
                        <div className="bg-slate-800/50 px-6 py-3 rounded-2xl border border-slate-700">
                            <p className="text-xs text-slate-500 font-bold">لا توجد فترة عمل نشطة</p>
                        </div>
                    )}
                </div>

                <div className="bg-white rounded-[2.5rem] border border-slate-100 p-8 shadow-sm">
                    <h4 className="font-black text-slate-800 mb-4 flex items-center gap-2">
                        <Calendar size={18} className="text-blue-600" />
                        نصائح إدارة الوقت
                    </h4>
                    <ul className="space-y-4">
                        {[
                            'تأكد من تسجيل الانصراف عند الانتهاء من العمل لتنظيم ساعات العمل.',
                            'في حال الخروج بالخطأ، يمكنك تسجيل الدخول مرة أخرى فوراً.',
                            'سجل حركات الحضور متاح لمراجعة الأداء اليومي الخاص بك.'
                        ].map((tip, i) => (
                            <li key={i} className="flex gap-3 text-sm text-slate-500 font-medium">
                                <div className="w-1.5 h-1.5 bg-blue-600 rounded-full mt-1.5 shrink-0"></div>
                                {tip}
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </div>
    </div>
  );
};

// Add spinning animation
const style = document.createElement('style');
style.textContent = `
  @keyframes spin-slow {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }
  .animate-spin-slow {
    animation: spin-slow 8s linear infinite;
  }
`;
document.head.appendChild(style);
