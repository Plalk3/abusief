
import React, { useRef } from 'react';
import { Database, HardDrive, Upload, AlertTriangle, Download } from 'lucide-react';
import { Button } from '../components/UI';
import { StorageService } from '../services/storage';

export const Settings = () => {
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleBackup = () => {
        const data = StorageService.exportData();
        const blob = new Blob([data], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `optics_backup_${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    const handleRestoreClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            const content = event.target?.result as string;
            if (StorageService.importData(content)) {
                alert('تمت استعادة البيانات بنجاح. سيتم تحديث الصفحة.');
                window.location.reload();
            } else {
                alert('فشلت عملية الاستعادة. يرجى التأكد من صحة الملف.');
            }
        };
        reader.readAsText(file);
    };

    const handleClearAll = () => {
        if (confirm('هل أنت متأكد من حذف كافة البيانات؟ لا يمكن التراجع عن هذا الإجراء.')) {
            StorageService.clearAllData();
        }
    };

    return (
        <div className="space-y-6">
            {/* Storage Info */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center">
                        <HardDrive className="w-6 h-6" />
                    </div>
                    <div>
                        <h3 className="font-bold text-slate-800">إدارة البيانات</h3>
                        <p className="text-sm text-slate-500">تحكم في النسخ الاحتياطي واستعادة البيانات الخاصة بالمتجر.</p>
                    </div>
                </div>
            </div>

            {/* Backup & Restore */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex flex-col items-center justify-center text-center gap-4">
                    <Download className="w-10 h-10 text-blue-500" />
                    <h3 className="font-bold text-slate-700">نسخ احتياطي</h3>
                    <p className="text-xs text-slate-400">تحميل كافة البيانات في ملف JSON خارجي للمحافظة عليها.</p>
                    <Button variant="secondary" className="w-full" onClick={handleBackup}>تحميل نسخة الآن</Button>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex flex-col items-center justify-center text-center gap-4">
                    <Upload className="w-10 h-10 text-emerald-500" />
                    <h3 className="font-bold text-slate-700">استعادة البيانات</h3>
                    <p className="text-xs text-slate-400">رفع ملف نسخة احتياطية سابق لاستعادة كافة البيانات.</p>
                    <input 
                        type="file" 
                        ref={fileInputRef} 
                        onChange={handleFileChange} 
                        className="hidden" 
                        accept=".json"
                    />
                    <Button variant="secondary" className="w-full" onClick={handleRestoreClick}>استيراد ملف نسخة</Button>
                </div>
            </div>

            {/* Danger Zone */}
            <div className="bg-red-50 p-6 rounded-xl border border-red-100">
                <h3 className="font-bold text-red-800 mb-4 flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5" />
                    منطقة الخطر
                </h3>
                <div className="flex items-center justify-between">
                    <div>
                        <p className="font-bold text-slate-800">حذف كافة البيانات</p>
                        <p className="text-sm text-slate-500">سيتم مسح كافة سجلات المبيعات والمخزون والعملاء. لا يمكن التراجع.</p>
                    </div>
                    <Button variant="danger" onClick={handleClearAll}>حذف الكل</Button>
                </div>
            </div>
        </div>
    );
};
