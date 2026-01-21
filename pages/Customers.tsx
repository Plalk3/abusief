
import React, { useState, useEffect } from 'react';
import { Search, Trash2, Edit, ShoppingBag, Eye, X } from 'lucide-react';
import { Button, Input, Modal, Badge } from '../components/UI';
import { StorageService } from '../services/storage';
import { Customer, Sale } from '../types';
import { CURRENCY_SYMBOL } from '../constants';

export const Customers = () => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState('');
  const [selectedCustomerSales, setSelectedCustomerSales] = useState<Sale[]>([]);
  const [activeCustomer, setActiveCustomer] = useState<Customer | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  
  const [formData, setFormData] = useState<Customer>({ id: '', name: '', phone: '' });
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => { loadData(); }, []);

  const loadData = () => setCustomers(StorageService.getCustomers());

  const viewHistory = (customer: Customer) => {
    const sales = StorageService.getSalesByCustomer(customer.phone);
    setSelectedCustomerSales(sales);
    setActiveCustomer(customer);
    setIsHistoryOpen(true);
  };

  const filteredCustomers = customers.filter(c => c.name.toLowerCase().includes(search.toLowerCase()) || c.phone.includes(search));

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const customerToSave = { ...formData, id: isEditing ? formData.id : Date.now().toString() };
    StorageService.saveCustomer(customerToSave);
    loadData();
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex flex-col md:flex-row gap-4 justify-between items-center">
         <div className="relative w-full md:w-96">
            <Search className="absolute right-3 top-3 h-5 w-5 text-slate-400" />
            <input type="text" placeholder="بحث باسم العميل أو رقم الهاتف..." className="w-full pr-10 pl-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 transition-all font-bold" value={search} onChange={(e) => setSearch(e.target.value)} />
         </div>
         <Button onClick={() => { setFormData({id: '', name: '', phone: ''}); setIsEditing(false); setIsModalOpen(true); }} className="gap-2 bg-blue-600 shadow-lg px-8 h-12">
            إضافة عميل جديد
         </Button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full text-right text-sm">
          <thead className="bg-slate-50 text-slate-500 font-bold">
            <tr>
              <th className="px-6 py-4">اسم العميل</th><th className="px-6 py-4">الهاتف</th><th className="px-6 py-4 text-center">عدد الأوصال</th><th className="px-6 py-4 text-center">الإجراءات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {filteredCustomers.map(customer => (
              <tr key={customer.id} className="hover:bg-blue-50/30 transition-colors group">
                <td className="px-6 py-4">
                    <button onClick={() => viewHistory(customer)} className="font-black text-slate-900 hover:text-blue-600 hover:underline flex items-center gap-2">
                        {customer.name}
                        <Eye size={14} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                    </button>
                </td>
                <td className="px-6 py-4 text-slate-600 font-mono" dir="ltr" style={{textAlign: 'right'}}>{customer.phone}</td>
                <td className="px-6 py-4 text-center">
                    <span className="bg-blue-50 text-blue-700 px-3 py-1 rounded-lg font-black text-xs">
                        {StorageService.getSalesByCustomer(customer.phone).length} وصل
                    </span>
                </td>
                <td className="px-6 py-4">
                   <div className="flex justify-center gap-2">
                     <button onClick={() => { setFormData(customer); setIsEditing(true); setIsModalOpen(true); }} className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all border border-slate-100"><Edit size={16} /></button>
                     <button onClick={() => { if(confirm('حذف العميل؟')) { StorageService.deleteCustomer(customer.id); loadData(); }}} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all border border-slate-100"><Trash2 size={16} /></button>
                   </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* History Modal */}
      <Modal isOpen={isHistoryOpen} onClose={() => setIsHistoryOpen(false)} title={`سجل أوصال: ${activeCustomer?.name}`} className="max-w-4xl">
         <div className="space-y-4">
            {selectedCustomerSales.length === 0 ? (
                <div className="text-center py-12 text-slate-400">لا توجد سجلات بيع لهذا العميل</div>
            ) : (
                <div className="space-y-4">
                    {selectedCustomerSales.map(sale => (
                        <div key={sale.id} className="border-2 border-slate-100 rounded-2xl overflow-hidden shadow-sm">
                            <div className="bg-slate-50 p-3 flex justify-between items-center border-b border-slate-100">
                                <span className="font-mono font-bold text-blue-600">رقم الوصل #{sale.id}</span>
                                <span className="text-xs font-bold text-slate-500">{new Date(sale.date).toLocaleDateString('ar-EG')}</span>
                                <span className="font-black text-slate-900">{sale.totalAmount} {CURRENCY_SYMBOL}</span>
                            </div>
                            <div className="p-4 bg-white space-y-2">
                                {sale.items.map((item, idx) => (
                                    <div key={idx} className="flex flex-col border-b border-slate-50 pb-2 last:border-0">
                                        <div className="flex justify-between items-center">
                                            <span className="font-bold text-slate-800 text-sm">{item.description}</span>
                                            <span className="text-xs font-black">{item.total} {CURRENCY_SYMBOL}</span>
                                        </div>
                                        {item.linkedLensDetails && (
                                            <div className="text-[10px] bg-blue-50 text-blue-800 p-2 rounded-lg mt-1 font-bold">
                                                المقاسات: OD {item.linkedLensDetails.od.sph}/{item.linkedLensDetails.od.cyl}/{item.linkedLensDetails.od.axis} | OS {item.linkedLensDetails.os.sph}/{item.linkedLensDetails.os.cyl}/{item.linkedLensDetails.os.axis} | PD: {item.linkedLensDetails.pd}
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            )}
         </div>
      </Modal>

      {/* Add/Edit Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={isEditing ? "تعديل بيانات العميل" : "إضافة عميل جديد"}>
        <form onSubmit={handleSave} className="space-y-4">
          <Input label="اسم العميل" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required />
          <Input label="رقم الهاتف" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} required />
          <Button type="submit" className="w-full h-12 mt-4">{isEditing ? 'حفظ التغييرات' : 'إضافة العميل'}</Button>
        </form>
      </Modal>
    </div>
  );
};
