
import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Clock, Calendar, Timer, User as UserIcon, Lock, ShieldCheck } from 'lucide-react';
import { Button, Modal, Input, Select } from '../components/UI';
import { User, Role, AttendanceRecord } from '../types';
import { StorageService } from '../services/storage';

export const Users = () => {
    const [users, setUsers] = useState<User[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isAttendanceModalOpen, setIsAttendanceModalOpen] = useState(false);
    const [selectedUserAttendance, setSelectedUserAttendance] = useState<AttendanceRecord[]>([]);
    const [activeUser, setActiveUser] = useState<User | null>(null);
    
    // Form State
    const initialFormState: User = { id: '', userCode: '', password: '', name: '', role: 'user' };
    const [formData, setFormData] = useState<User>(initialFormState);
    const [isEditing, setIsEditing] = useState(false);

    const currentUser = StorageService.getCurrentUser();
    const isAdmin = currentUser?.role === 'admin';

    useEffect(() => {
        loadUsers();
    }, []);

    const loadUsers = () => {
        setUsers(StorageService.getUsers());
    };

    const handleViewAttendance = (user: User) => {
        const records = StorageService.getAttendanceByUserId(user.id);
        setSelectedUserAttendance(records);
        setActiveUser(user);
        setIsAttendanceModalOpen(true);
    };

    const calculateHours = (checkIn: string | null, checkOut: string | null) => {
        if (!checkIn || !checkOut) return '-';
        const diff = new Date(checkOut).getTime() - new Date(checkIn).getTime();
        return (diff / (1000 * 60 * 60)).toFixed(2) + ' ساعة';
    };

    const handleSaveUser = (e: React.FormEvent) => {
        e.preventDefault();
        const userToSave = { 
            ...formData, 
            id: isEditing ? formData.id : Math.random().toString(36).substr(2, 9) 
        };
        StorageService.saveUser(userToSave);
        loadUsers();
        setIsModalOpen(false);
        setFormData(initialFormState);
    };

    const handleEdit = (user: User) => {
        setFormData({ ...user, password: '' }); // Don't show password for security, leave empty to keep existing
        setIsEditing(true);
        setIsModalOpen(true);
    };

    const handleDelete = (id: string) => {
        if (id === currentUser?.id) {
            alert('لا يمكنك حذف حسابك الحالي!');
            return;
        }
        if (confirm('هل أنت متأكد من حذف هذا المستخدم؟')) {
            StorageService.deleteUser(id);
            loadUsers();
        }
    };

    const openAddModal = () => {
        setFormData(initialFormState);
        setIsEditing(false);
        setIsModalOpen(true);
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                 <div>
                    <h2 className="text-xl font-black text-slate-800">قائمة المستخدمين</h2>
                    <p className="text-sm text-slate-500">إدارة حسابات الموظفين وصلاحيات الوصول</p>
                 </div>
                 <Button onClick={openAddModal} className="gap-2 bg-blue-600 shadow-blue-200 shadow-lg">
                    <Plus className="w-4 h-4" />
                    إضافة مستخدم جديد
                 </Button>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
                <table className="w-full text-right text-sm">
                    <thead className="bg-slate-50/50 border-b border-slate-100">
                        <tr>
                            <th className="px-6 py-4 font-semibold text-slate-600">الموظف</th>
                            <th className="px-6 py-4 font-semibold text-slate-600 text-center">رمز الدخول</th>
                            <th className="px-6 py-4 font-semibold text-slate-600 text-center">الصلاحية</th>
                            <th className="px-6 py-4 font-semibold text-slate-600 text-center">الإجراءات</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                        {users.map(user => (
                            <tr key={user.id} className="hover:bg-slate-50/50 group transition-colors">
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 font-bold border border-slate-200">
                                            {user.name.charAt(0)}
                                        </div>
                                        <span className="font-bold text-slate-800">{user.name}</span>
                                    </div>
                                </td>
                                <td className="px-6 py-4 text-center">
                                    <span className="font-mono text-slate-500 bg-slate-50 px-2 py-1 rounded border border-slate-100">
                                        {user.userCode}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-center">
                                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black ${user.role === 'admin' ? 'bg-purple-50 text-purple-700 border border-purple-100' : 'bg-blue-50 text-blue-700 border border-blue-100'}`}>
                                        <ShieldCheck size={12} />
                                        {user.role === 'admin' ? 'مدير نظام' : 'موظف'}
                                    </span>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="flex justify-center gap-2">
                                        {isAdmin && (
                                            <button 
                                                onClick={() => handleViewAttendance(user)}
                                                className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors border border-slate-200 flex items-center gap-1"
                                                title="سجل الحضور"
                                            >
                                                <Clock className="w-4 h-4" />
                                                <span className="hidden lg:inline text-[10px] font-bold">سجل الحضور</span>
                                            </button>
                                        )}
                                        <button 
                                            onClick={() => handleEdit(user)}
                                            className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors border border-slate-200"
                                            title="تعديل"
                                        >
                                            <Edit className="w-4 h-4" />
                                        </button>
                                        <button 
                                            onClick={() => handleDelete(user.id)}
                                            className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors border border-slate-200"
                                            title="حذف"
                                            disabled={user.id === currentUser?.id}
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            
            {/* User Addition/Edit Modal */}
            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={isEditing ? "تعديل بيانات المستخدم" : "إضافة مستخدم جديد"}>
                <form onSubmit={handleSaveUser} className="space-y-4">
                    <Input 
                        label="اسم الموظف" 
                        placeholder="الاسم الكامل"
                        value={formData.name}
                        onChange={e => setFormData({ ...formData, name: e.target.value })}
                        required
                    />
                    
                    <div className="grid grid-cols-2 gap-4">
                        <Input 
                            label="رمز الدخول (اسم المستخدم)" 
                            placeholder="user_code"
                            value={formData.userCode}
                            onChange={e => setFormData({ ...formData, userCode: e.target.value })}
                            required
                        />
                        <Select 
                            label="الصلاحية"
                            value={formData.role}
                            onChange={e => setFormData({ ...formData, role: e.target.value as Role })}
                            options={[
                                { value: 'user', label: 'موظف' },
                                { value: 'admin', label: 'مدير نظام' }
                            ]}
                        />
                    </div>

                    <div className="relative">
                        <Input 
                            label={isEditing ? "كلمة المرور الجديدة (اتركها فارغة للمحافظة على القديمة)" : "كلمة المرور"}
                            type="password"
                            placeholder="••••••••"
                            value={formData.password}
                            onChange={e => setFormData({ ...formData, password: e.target.value })}
                            required={!isEditing}
                        />
                        <Lock size={16} className="absolute left-3 top-10 text-slate-300" />
                    </div>

                    <div className="flex gap-3 pt-4 border-t border-slate-50 mt-6">
                        <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)} className="flex-1">
                            إلغاء
                        </Button>
                        <Button type="submit" className="flex-1 bg-blue-600 text-white font-bold">
                            {isEditing ? 'حفظ التغييرات' : 'إنشاء الحساب'}
                        </Button>
                    </div>
                </form>
            </Modal>

            {/* Attendance History Modal for Admin */}
            <Modal isOpen={isAttendanceModalOpen} onClose={() => setIsAttendanceModalOpen(false)} title={`سجل حضور وانصراف: ${activeUser?.name}`} className="max-w-3xl">
                <div className="space-y-4">
                    {selectedUserAttendance.length === 0 ? (
                        <div className="p-12 text-center text-slate-400 flex flex-col items-center gap-2">
                            <Clock size={48} className="text-slate-200" />
                            <p>لا توجد سجلات حضور مسجلة لهذا المستخدم</p>
                        </div>
                    ) : (
                        <div className="overflow-hidden rounded-xl border border-slate-200 shadow-sm bg-white">
                            <table className="w-full text-right text-sm">
                                <thead className="bg-slate-100 border-b border-slate-200 font-black text-slate-700">
                                    <tr>
                                        <th className="p-4">التاريخ</th>
                                        <th className="p-4 text-center">الحضور</th>
                                        <th className="p-4 text-center">الانصراف</th>
                                        <th className="p-4 text-center">ساعات العمل</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {selectedUserAttendance.map(record => (
                                        <tr key={record.id} className="hover:bg-slate-50 transition-colors">
                                            <td className="p-4 font-black text-slate-800 flex items-center gap-2">
                                                <Calendar size={14} className="text-blue-600" />
                                                {record.date}
                                            </td>
                                            <td className="p-4 text-center text-emerald-700 font-black">
                                                {record.checkIn ? new Date(record.checkIn).toLocaleTimeString('ar-EG', {hour:'2-digit', minute:'2-digit'}) : '-'}
                                            </td>
                                            <td className="p-4 text-center text-rose-700 font-black">
                                                {record.checkOut ? new Date(record.checkOut).toLocaleTimeString('ar-EG', {hour:'2-digit', minute:'2-digit'}) : '-'}
                                            </td>
                                            <td className="p-4 text-center font-black bg-blue-50/30">
                                                <div className="flex items-center justify-center gap-1 text-blue-800">
                                                    <Timer size={14} />
                                                    {calculateHours(record.checkIn, record.checkOut)}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                    <Button onClick={() => setIsAttendanceModalOpen(false)} className="w-full h-12 bg-blue-600 text-white font-black border-none">إغلاق</Button>
                </div>
            </Modal>
        </div>
    );
};
