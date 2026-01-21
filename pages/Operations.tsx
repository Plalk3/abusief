
import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  ShoppingCart, 
  Trash2, 
  PlusCircle, 
  Truck,
  Wallet,
  ClipboardList,
  Edit2,
  Check,
  Search,
  Eye,
  Info,
  Calendar,
  User as UserIcon,
  Tag,
  Coins,
  PackagePlus,
  XCircle,
  AlertTriangle
} from 'lucide-react';
import { Button, Modal, Input, Select } from '../components/UI';
import { StorageService } from '../services/storage';
import { Sale, Product, SaleItem, Purchase, PurchaseItem, Expense, ProductCategory, LensDetails, CancelledSale } from '../types';
import { CURRENCY_SYMBOL, EXPENSE_TEMPLATES } from '../constants';

const LensPrescriptionInput = ({ value, onChange, label, showSign = true }: any) => {
  const currentSign = value?.startsWith('-') ? '-' : '+';
  const currentNumeric = value?.replace(/^[+-]/, '') || '';
  const updateParent = (s: string, v: string) => onChange(v ? `${s}${v}` : '');
  
  return (
    <div className="flex flex-col gap-1 w-full">
      {label && <label className="text-[10px] text-slate-500 font-bold text-right mr-1">{label}</label>}
      <div className="flex items-center rounded-lg border-2 border-slate-200 bg-white overflow-hidden shadow-sm focus-within:border-blue-500 transition-all" dir="ltr">
         {showSign && (
           <select 
             className={`w-12 h-10 bg-slate-50 border-r border-slate-200 text-center font-black outline-none cursor-pointer ${currentSign === '+' ? 'text-emerald-600' : 'text-rose-600'}`}
             value={currentSign} 
             onChange={(e) => updateParent(e.target.value, currentNumeric)}
           >
             <option value="+" className="text-emerald-600 font-black bg-white">+</option>
             <option value="-" className="text-rose-600 font-black bg-white">-</option>
           </select>
         )}
         <input 
           className="w-full h-10 text-center outline-none text-slate-900 font-mono font-bold bg-transparent" 
           value={currentNumeric} 
           onChange={(e) => updateParent(currentSign, e.target.value.replace(/[^0-9.]/g, ''))} 
           placeholder="0.00" 
         />
      </div>
    </div>
  );
};

export const Operations = () => {
  const [activeTab, setActiveTab] = useState<'sales' | 'purchases' | 'expenses' | 'cancelled'>('sales');
  const [sales, setSales] = useState<Sale[]>([]);
  const [cancelledSales, setCancelledSales] = useState<CancelledSale[]>([]);
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [products, setProducts] = useState<Product[]>([]);

  // Modals
  const [isSaleModalOpen, setIsSaleModalOpen] = useState(false);
  const [isPurchaseModalOpen, setIsPurchaseModalOpen] = useState(false);
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
  const [isLensModalOpen, setIsLensModalOpen] = useState(false);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isCancelPromptOpen, setIsCancelPromptOpen] = useState(false);

  // Auth
  const currentUser = StorageService.getCurrentUser();
  const isAdmin = currentUser?.role === 'admin';

  // --- Common Entry State ---
  const [editingId, setEditingId] = useState<string | null>(null);
  const [manualId, setManualId] = useState('');
  const [selectedProductCode, setSelectedProductCode] = useState('');
  const [qty, setQty] = useState(1);
  const [price, setPrice] = useState(0);
  const [editingCartItemId, setEditingCartItemId] = useState<string | null>(null);

  // --- Sale Form State ---
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [cartItems, setCartItems] = useState<SaleItem[]>([]);
  const [paidAmount, setPaidAmount] = useState(0);
  const [isManualFrameMode, setIsManualFrameMode] = useState(false);
  const [manualFrameDesc, setManualFrameDesc] = useState('');
  const [cancellationReason, setCancellationReason] = useState('');
  const [targetCancelSaleId, setTargetCancelSaleId] = useState<string | null>(null);
  
  // Lens Config State - Modified for manual input
  const [lensConfig, setLensConfig] = useState<{description: string, price: number, details: LensDetails}>({
    description: '', price: 0,
    details: { od: { sph: '+0.00', cyl: '+0.00', axis: '' }, os: { sph: '+0.00', cyl: '+0.00', axis: '' }, pd: '', lensType: 'Distance' }
  });

  // --- Purchase Form State ---
  const [supplierName, setSupplierName] = useState('');
  const [purchaseItems, setPurchaseItems] = useState<PurchaseItem[]>([]);

  // --- Details Modal State ---
  const [detailsObject, setDetailsObject] = useState<any>(null);

  // --- Payment settlement State ---
  const [settlingSale, setSettlingSale] = useState<Sale | null>(null);
  const [settlementAmount, setSettlementAmount] = useState(0);

  // --- Expense Form State ---
  const [expenseData, setExpenseData] = useState({ description: '', amount: 0, date: new Date().toISOString().split('T')[0], category: 'other' as Expense['category'] });
  const [expenseSelectValue, setExpenseSelectValue] = useState('');

  useEffect(() => { refreshData(); }, [activeTab]);

  const refreshData = () => {
    setSales(StorageService.getSales());
    setCancelledSales(StorageService.getCancelledSales());
    setPurchases(StorageService.getPurchases());
    setExpenses(StorageService.getExpenses());
    setProducts(StorageService.getProducts());
  };

  const handleProductChange = (code: string) => {
    setSelectedProductCode(code);
    const prod = products.find(p => p.code === code);
    if (prod) {
        // In purchases tab: if user, show selling price. if admin, show purchase price.
        if (activeTab === 'purchases') {
            setPrice(isAdmin ? prod.purchasePrice : prod.sellingPrice);
        } else {
            setPrice(prod.sellingPrice);
        }
    }
  };

  // --- Sales Logics ---
  const openNewSale = () => {
    setEditingId(null); 
    setManualId(Date.now().toString().slice(-6)); 
    setCustomerName(''); setCustomerPhone(''); setCartItems([]); setPaidAmount(0);
    setIsManualFrameMode(false); setManualFrameDesc('');
    setIsSaleModalOpen(true);
  };

  const handleEditSavedSale = (sale: Sale) => {
    setEditingId(sale.id);
    setManualId(sale.id);
    setCustomerName(sale.customerName);
    setCustomerPhone(sale.customerPhone);
    setCartItems(JSON.parse(JSON.stringify(sale.items)));
    setPaidAmount(sale.paidAmount);
    setIsManualFrameMode(false);
    setIsSaleModalOpen(true);
  };

  const handleAddOrUpdateCartItem = () => {
    let newItem: SaleItem;
    
    if (isManualFrameMode) {
      if (!manualFrameDesc.trim()) return alert("يرجى كتابة وصف النظارة");
      newItem = {
        id: editingCartItemId || Math.random().toString(),
        productCode: 'MANUAL-FRAME',
        description: manualFrameDesc,
        quantity: qty,
        unitPrice: price,
        total: price * qty,
        isFrame: true
      };
    } else {
      const prod = products.find(p => p.code === selectedProductCode);
      if (!prod) return;
      newItem = { 
        id: editingCartItemId || Math.random().toString(), 
        productCode: prod.code, 
        description: prod.description, 
        quantity: qty, 
        unitPrice: price, 
        total: price * qty, 
        isFrame: prod.category === ProductCategory.GLASSES 
      };
    }

    if (editingCartItemId) {
      setCartItems(cartItems.map(i => i.id === editingCartItemId ? newItem : i));
      setEditingCartItemId(null);
    } else {
      setCartItems([...cartItems, newItem]);
    }
    
    setSelectedProductCode(''); setQty(1); setPrice(0); setManualFrameDesc(''); setIsManualFrameMode(false);
  };

  const saveSaleFinal = () => {
    if (cartItems.length === 0) return alert("الفاتورة فارغة");
    const total = cartItems.reduce((s, i) => s + i.total, 0);
    const saleData: Sale = {
        id: manualId || Date.now().toString().slice(-8), 
        date: editingId ? (sales.find(s=>s.id===editingId)?.date || new Date().toISOString()) : new Date().toISOString(),
        customerId: Date.now().toString(), customerName, customerPhone, paymentMethod: 'cash', 
        totalAmount: total, paidAmount: paidAmount, remainingAmount: Math.max(0, total - paidAmount), items: cartItems, status: 'completed'
    };
    
    if (editingId) StorageService.updateSale(saleData); 
    else StorageService.addSale(saleData);

    if (customerName.trim() || customerPhone.trim()) {
      StorageService.saveCustomer({
        id: saleData.customerId,
        name: customerName || 'عميل بدون اسم',
        phone: customerPhone || 'بدون رقم'
      });
    }

    setIsSaleModalOpen(false); refreshData();
  };

  const handlePaymentSettlement = () => {
    if (!settlingSale) return;
    StorageService.updateSalePayment(settlingSale.id, settlementAmount);
    setIsPaymentModalOpen(false);
    refreshData();
  };

  const openCancelPrompt = (id: string) => {
    setTargetCancelSaleId(id);
    setCancellationReason('');
    setIsCancelPromptOpen(true);
  };

  const handleConfirmCancel = () => {
    if (!cancellationReason.trim()) return alert("يرجى كتابة سبب الإلغاء");
    if (targetCancelSaleId) {
        StorageService.cancelSale(targetCancelSaleId, cancellationReason);
        setIsCancelPromptOpen(false);
        refreshData();
        alert("تم إلغاء العملية ونقلها لسجل الملغيات وإرجاع المخزون.");
    }
  };

  // --- Purchase Logics ---
  const openNewPurchase = () => { 
    setEditingId(null); setManualId(Date.now().toString().slice(-6));
    setSupplierName(''); setPurchaseItems([]); 
    setIsPurchaseModalOpen(true); 
  };
  const handleEditPurchase = (p: Purchase) => { 
    setEditingId(p.id); setManualId(p.id); setSupplierName(p.supplierName); setPurchaseItems(JSON.parse(JSON.stringify(p.items))); setIsPurchaseModalOpen(true); 
  };
  const addPurchaseItem = () => {
    const prod = products.find(p => p.code === selectedProductCode);
    if (!prod) return;
    
    // If not admin, 'price' is actually the selling price from the input
    // We store it as purchasePrice in the DB per user request "خليه سعر البيع"
    // but the system will use it for stock calculations.
    setPurchaseItems([...purchaseItems, { 
        productCode: prod.code, 
        description: prod.description, 
        quantity: qty, 
        purchasePrice: price || (isAdmin ? prod.purchasePrice : prod.sellingPrice), 
        total: (price || (isAdmin ? prod.purchasePrice : prod.sellingPrice)) * qty 
    }]);
    setSelectedProductCode(''); setQty(1); setPrice(0);
  };
  const savePurchaseFinal = () => {
    const total = purchaseItems.reduce((s,i) => s + i.total, 0);
    const pData: Purchase = { id: manualId || editingId || Date.now().toString().slice(-8), date: new Date().toISOString(), supplierName, items: purchaseItems, totalAmount: total };
    if (editingId) StorageService.updatePurchase(pData); else StorageService.addPurchase(pData);
    setIsPurchaseModalOpen(false); refreshData();
  };

  // --- Lens Logics ---
  const handleConfirmLens = () => {
    if (!lensConfig.description.trim()) return alert("يرجى إدخال وصف العدسة");
    
    const newItem: SaleItem = {
      id: editingCartItemId || Math.random().toString(),
      productCode: 'LENS-MANUAL', // Manual entry code
      description: lensConfig.description, 
      quantity: 1, 
      unitPrice: lensConfig.price, 
      total: lensConfig.price, 
      isFrame: false, 
      linkedLensDetails: lensConfig.details
    };
    
    if (editingCartItemId) { 
      setCartItems(cartItems.map(i => i.id === editingCartItemId ? newItem : i)); 
      setEditingCartItemId(null); 
    } else { 
      setCartItems([...cartItems, newItem]); 
    }
    
    setIsLensModalOpen(false);
    setLensConfig({ 
      description: '', price: 0, 
      details: { od: { sph: '+0.00', cyl: '+0.00', axis: '' }, os: { sph: '+0.00', cyl: '+0.00', axis: '' }, pd: '', lensType: 'Distance' } 
    });
  };

  // --- Expense Logics ---
  const handleSaveExpense = () => {
    const finalDescription = expenseSelectValue === 'manual' ? expenseData.description : expenseSelectValue;
    if (!finalDescription) return alert("يرجى إدخال بيان المصروف");
    
    const finalData = { ...expenseData, description: finalDescription };
    
    if (editingId) StorageService.updateExpense({ ...finalData, id: editingId } as any);
    else StorageService.addExpense({ ...finalData, id: Date.now().toString() } as any);
    
    setIsExpenseModalOpen(false); refreshData();
  };

  const showDetails = (obj: any) => {
    setDetailsObject(obj);
    setIsDetailsModalOpen(true);
  };

  const openSettlement = (sale: Sale) => {
    setSettlingSale(sale);
    setSettlementAmount(sale.totalAmount); // الافتراضي دفع الكل
    setIsPaymentModalOpen(true);
  };

  const openExpenseModal = (exp?: Expense) => {
    if (exp) {
        setEditingId(exp.id);
        setExpenseData(exp as any);
        if (EXPENSE_TEMPLATES.includes(exp.description)) {
            setExpenseSelectValue(exp.description);
        } else {
            setExpenseSelectValue('manual');
        }
    } else {
        setEditingId(null);
        setExpenseData({description:'', amount:0, date: new Date().toISOString().split('T')[0], category:'other'});
        setExpenseSelectValue('');
    }
    setIsExpenseModalOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Tabs */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
         <div className="flex gap-2 w-full md:w-auto overflow-x-auto bg-white p-1 rounded-2xl shadow-sm border border-slate-100">
            {[
                { id: 'sales', icon: ShoppingCart, label: 'المبيعات' }, 
                { id: 'purchases', icon: Truck, label: 'المشتريات' }, 
                { id: 'expenses', icon: Wallet, label: 'المصروفات' },
                { id: 'cancelled', icon: XCircle, label: 'العمليات الملغية' }
            ].map(t => (
               <button key={t.id} onClick={() => setActiveTab(t.id as any)} className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold transition-all whitespace-nowrap ${activeTab === t.id ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-500 hover:bg-slate-50'}`}>
                 <t.icon size={16} /> <span>{t.label}</span>
               </button>
            ))}
         </div>
         {activeTab !== 'cancelled' && (
             <Button onClick={() => activeTab === 'sales' ? openNewSale() : activeTab === 'purchases' ? openNewPurchase() : openExpenseModal()} className="gap-2 bg-blue-600 text-white h-12 px-8 shadow-lg border-none">
                <Plus size={18} /> <span className="font-bold">{activeTab === 'sales' ? 'وصل بيع جديد' : activeTab === 'purchases' ? 'فاتورة شراء' : 'صرف مصروف'}</span>
             </Button>
         )}
      </div>

      {/* Main Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-5 border-b border-slate-50 bg-slate-50/50 font-black text-slate-800">
           <span>سجل {activeTab === 'sales' ? 'المبيعات' : activeTab === 'purchases' ? 'المشتريات' : activeTab === 'expenses' ? 'المصروفات' : 'العمليات الملغية'}</span>
        </div>
        <div className="overflow-x-auto">
           <table className="w-full text-right text-sm">
             <thead className="bg-slate-50 text-slate-500 font-bold">
               <tr>
                 <th className="px-6 py-4">رقم الوصل / التاريخ</th>
                 <th className="px-6 py-4">البيان (العميل/المورد)</th>
                 <th className="px-6 py-4 text-center">الإجمالي ({activeTab === 'purchases' ? (isAdmin ? 'شراء' : 'بيع') : 'إجمالي'})</th>
                 {activeTab === 'sales' && <th className="px-6 py-4 text-center">المدفوع / المتبقي</th>}
                 {activeTab === 'cancelled' && <th className="px-6 py-4">سبب الإلغاء</th>}
                 <th className="px-6 py-4 text-center">الإجراءات</th>
               </tr>
             </thead>
             <tbody className="divide-y divide-slate-50">
               {activeTab === 'sales' && sales.map(s => (
                 <tr key={s.id} className="hover:bg-slate-50 group">
                   <td className="px-6 py-4"><span className="font-mono font-bold text-blue-600 block">#{s.id}</span><span className="text-[10px] text-slate-400">{new Date(s.date).toLocaleDateString('ar-EG')}</span></td>
                   <td className="px-6 py-4 font-bold text-slate-900">{s.customerName || 'عميل نقدي'}<span className="block text-[10px] text-slate-400 font-normal">{s.customerPhone}</span></td>
                   <td className="px-6 py-4 text-center font-black text-slate-900">{s.totalAmount}</td>
                   <td className="px-6 py-4 text-center">
                      <div className="flex flex-col items-center">
                        <span className="text-emerald-600 font-bold">{s.paidAmount}</span>
                        <button 
                          onClick={() => openSettlement(s)}
                          className={`text-xs font-black px-2 py-0.5 rounded-full mt-1 border transition-colors ${s.remainingAmount > 0 ? 'text-red-600 bg-red-50 border-red-200 hover:bg-red-100' : 'text-emerald-600 bg-emerald-50 border-emerald-200 cursor-default'}`}
                        >
                          {s.remainingAmount > 0 ? `متبقي: ${s.remainingAmount}` : 'خالص'}
                        </button>
                      </div>
                   </td>
                   <td className="px-6 py-4"><div className="flex justify-center gap-2"><button onClick={() => showDetails(s)} className="p-2 text-slate-400 hover:text-emerald-600 rounded-lg border border-slate-100 bg-white"><Eye size={14}/></button><button onClick={() => handleEditSavedSale(s)} className="p-2 text-slate-400 hover:text-blue-600 rounded-lg border border-slate-100 bg-white"><Edit2 size={14}/></button><button onClick={() => openCancelPrompt(s.id)} className="p-2 text-slate-400 hover:text-red-600 rounded-lg border border-slate-100 bg-white"><Trash2 size={14}/></button></div></td>
                 </tr>
               ))}
               {activeTab === 'purchases' && purchases.map(p => {
                 const displayTotal = isAdmin ? p.totalAmount : p.items.reduce((sum, item) => {
                    const prod = products.find(prod => prod.code === item.productCode);
                    return sum + (prod ? prod.sellingPrice * item.quantity : item.purchasePrice * item.quantity);
                 }, 0);

                 return (
                    <tr key={p.id} className="hover:bg-slate-50 group">
                      <td className="px-6 py-4"><span className="font-mono font-bold text-blue-600 block">#{p.id}</span><span className="text-[10px] text-slate-400">{new Date(p.date).toLocaleDateString('ar-EG')}</span></td>
                      <td className="px-6 py-4 font-bold text-slate-900">{p.supplierName}</td>
                      <td className="px-6 py-4 text-center font-black text-slate-900">
                        {displayTotal} {CURRENCY_SYMBOL}
                        {isAdmin && <span className="block text-[9px] text-slate-400 font-normal">إجمالي تكلفة الشراء</span>}
                      </td>
                      <td className="px-6 py-4"><div className="flex justify-center gap-2"><button onClick={() => showDetails(p)} className="p-2 text-slate-400 hover:text-emerald-600 rounded-lg border border-slate-100 bg-white"><Eye size={14}/></button><button onClick={() => handleEditPurchase(p)} className="p-2 text-slate-400 hover:text-blue-600 rounded-lg border border-slate-100 bg-white"><Edit2 size={14}/></button><button onClick={() => { if(confirm('حذف التوريد؟')) { StorageService.deletePurchase(p.id); refreshData(); } }} className="p-2 text-slate-400 hover:text-red-600 rounded-lg border border-slate-100 bg-white"><Trash2 size={14}/></button></div></td>
                    </tr>
                 );
               })}
               {activeTab === 'expenses' && expenses.map(e => (
                 <tr key={e.id} className="hover:bg-slate-50 group">
                   <td className="px-6 py-4 text-slate-500 font-bold">{new Date(e.date).toLocaleDateString('ar-EG')}</td>
                   <td className="px-6 py-4 font-bold text-slate-900">{e.description}</td>
                   <td className="px-6 py-4 text-center font-black text-rose-600">{e.amount} {CURRENCY_SYMBOL}</td>
                   <td className="px-6 py-4"><div className="flex justify-center gap-2"><button onClick={() => openExpenseModal(e)} className="p-2 text-slate-400 hover:text-blue-600 rounded-lg border border-slate-100 bg-white"><Edit2 size={14}/></button><button onClick={() => { if(confirm('حذف المصروف؟')) { StorageService.deleteExpense(e.id); refreshData(); } }} className="p-2 text-slate-400 hover:text-red-600 rounded-lg border border-slate-100 bg-white"><Trash2 size={14}/></button></div></td>
                 </tr>
               ))}
               {activeTab === 'cancelled' && cancelledSales.map(c => (
                 <tr key={c.id} className="hover:bg-red-50/50 group border-r-4 border-red-500">
                   <td className="px-6 py-4"><span className="font-mono font-bold text-slate-400 block line-through">#{c.id}</span><span className="text-[10px] text-slate-400">{new Date(c.cancelledAt).toLocaleDateString('ar-EG')}</span></td>
                   <td className="px-6 py-4 font-bold text-slate-600">{c.customerName || 'عميل نقدي'}</td>
                   <td className="px-6 py-4 text-center font-black text-slate-500">{c.totalAmount}</td>
                   <td className="px-6 py-4 text-red-600 font-bold italic">{c.cancellationReason}</td>
                   <td className="px-6 py-4"><div className="flex justify-center"><button onClick={() => showDetails(c)} className="p-2 text-slate-400 hover:text-emerald-600 rounded-lg border border-slate-100 bg-white"><Eye size={14}/></button></div></td>
                 </tr>
               ))}
             </tbody>
           </table>
        </div>
      </div>

      {/* Cancellation Prompt */}
      <Modal isOpen={isCancelPromptOpen} onClose={() => setIsCancelPromptOpen(false)} title="إلغاء العملية">
        <div className="space-y-4">
            <div className="bg-red-50 p-4 rounded-xl border border-red-100 flex items-start gap-3">
                <AlertTriangle className="text-red-600 shrink-0 mt-1" size={20} />
                <p className="text-sm text-red-800 leading-relaxed font-bold">
                    بإلغاء هذه العملية سيتم إرجاع كميات المخزون المحجوزة لهذه الفاتورة تلقائياً. يرجى ذكر سبب الإلغاء للرجوع إليه لاحقاً.
                </p>
            </div>
            <Input 
                label="سبب الإلغاء" 
                placeholder="مثال: مرتجع - خطأ في المقاس - رغبة العميل..."
                value={cancellationReason} 
                onChange={e => setCancellationReason(e.target.value)} 
                required
            />
            <div className="flex gap-3">
                <Button variant="ghost" onClick={() => setIsCancelPromptOpen(false)} className="flex-1">تراجع</Button>
                <Button onClick={handleConfirmCancel} className="flex-1 bg-red-600 text-white font-black shadow-lg shadow-red-100 border-none">إلغاء ونقل للسجل</Button>
            </div>
        </div>
      </Modal>

      {/* Sale Modal */}
      <Modal isOpen={isSaleModalOpen} onClose={() => setIsSaleModalOpen(false)} title={editingId ? `تعديل الوصل #${editingId}` : "إصدار وصل بيع جديد"} className="max-w-4xl">
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100 shadow-inner">
              <Input label="رقم الوصل (يدوي)" value={manualId} onChange={e => setManualId(e.target.value)} />
              <Input label="اسم العميل" value={customerName} onChange={e => setCustomerName(e.target.value)} />
              <Input label="رقم الهاتف" value={customerPhone} onChange={e => setCustomerPhone(e.target.value)} />
          </div>
          <div className="p-5 border-2 border-slate-100 rounded-2xl bg-white shadow-sm">
              <div className="flex flex-col md:flex-row gap-3 items-end mb-6">
                   <div className="flex-1 w-full">
                     {isManualFrameMode ? (
                        <Input label="وصف نظارة العميل (مانيوال)" value={manualFrameDesc} onChange={e => setManualFrameDesc(e.target.value)} placeholder="مثال: نظارة ريبان عميل..." />
                     ) : (
                        <Select label="الصنف من المخزن" value={selectedProductCode} onChange={e => handleProductChange(e.target.value)} options={[{value: '', label: '-- اختر صنف --'}, ...products.filter(p => p.category !== ProductCategory.LENSES).map(p => ({value: p.code, label: p.description}))]} />
                     )}
                   </div>
                   <div className="w-full md:w-24"><Input label="سعر البيع" type="number" value={price} onChange={e => setPrice(Number(e.target.value))} /></div>
                   <div className="w-full md:w-20"><Input label="الكمية" type="number" value={qty} onChange={e => setQty(Number(e.target.value))} /></div>
                   <Button onClick={handleAddOrUpdateCartItem} className={`h-11 px-8 text-white font-black border-none w-full md:w-auto ${editingCartItemId ? 'bg-orange-500' : 'bg-blue-600'}`}>{editingCartItemId ? 'تحديث' : 'إضافة'}</Button>
              </div>
              
              <div className="flex justify-center gap-4 mb-6">
                 <button onClick={() => { setIsManualFrameMode(!isManualFrameMode); setSelectedProductCode(''); setPrice(0); setManualFrameDesc(''); }} className={`flex items-center gap-2 px-6 py-2.5 rounded-xl shadow-md font-black border-2 transition-all ${isManualFrameMode ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-blue-600 border-blue-600 hover:bg-blue-50'}`}>
                    <PackagePlus size={18}/>
                    <span>{isManualFrameMode ? 'العودة للمخزن' : 'نظارة عميل (مانيوال)'}</span>
                 </button>
                 <button onClick={() => { setEditingCartItemId(null); setIsLensModalOpen(true); }} className="flex items-center gap-2 px-6 py-2.5 bg-emerald-600 text-white rounded-xl shadow-md font-black border-none hover:scale-105 transition-transform">
                    <PlusCircle size={18}/>
                    <span>إضافة عدسة بمقاسات</span>
                 </button>
              </div>

              <table className="w-full text-sm">
                  <thead className="text-slate-500 font-bold border-b border-slate-100 text-right"><tr><th className="py-2">المنتج</th><th className="py-2 text-center">السعر</th><th className="py-2 text-center">الكمية</th><th className="py-2 text-center">الإجمالي</th><th className="py-2 w-20 text-center">الإجراءات</th></tr></thead>
                  <tbody className="divide-y divide-slate-50">
                      {cartItems.map(i => (
                          <React.Fragment key={i.id}>
                            <tr className={editingCartItemId === i.id ? 'bg-orange-50' : ''}>
                                <td className="py-3 font-bold text-slate-900">
                                  {i.productCode === 'MANUAL-FRAME' && <span className="bg-blue-100 text-blue-700 text-[10px] px-1.5 py-0.5 rounded ml-2">نظارة عميل</span>}
                                  {i.description}
                                </td>
                                <td className="py-3 text-center text-slate-800 font-bold">{i.unitPrice}</td>
                                <td className="py-3 text-center text-slate-800 font-bold">{i.quantity}</td>
                                <td className="py-3 text-center font-black text-slate-900">{i.total}</td>
                                <td className="py-3 text-center"><div className="flex justify-center gap-2"><button onClick={() => { setEditingCartItemId(i.id); if(i.linkedLensDetails){ setLensConfig({description: i.description, price: i.unitPrice, details: JSON.parse(JSON.stringify(i.linkedLensDetails))}); setIsLensModalOpen(true); } else { if(i.productCode === 'MANUAL-FRAME') { setIsManualFrameMode(true); setManualFrameDesc(i.description); } else { setIsManualFrameMode(false); setSelectedProductCode(i.productCode); } setPrice(i.unitPrice); setQty(i.quantity); } }} className="text-blue-500 p-1 hover:bg-blue-50 rounded"><Edit2 size={16}/></button><button onClick={() => setCartItems(cartItems.filter(x => x.id !== i.id))} className="text-red-400 p-1 hover:bg-red-50 rounded"><Trash2 size={16}/></button></div></td>
                            </tr>
                            {i.linkedLensDetails && (
                                <tr className="bg-blue-50/30"><td colSpan={5} className="p-3 rounded-lg border border-blue-100"><div className="flex flex-wrap items-center gap-4 px-2 font-bold text-blue-900"><ClipboardList size={14} className="text-blue-600"/><span>المقاسات:</span><span>OD: {i.linkedLensDetails.od.sph} / {i.linkedLensDetails.od.cyl} / {i.linkedLensDetails.od.axis}</span><span className="text-blue-200">|</span><span>OS: {i.linkedLensDetails.os.sph} / {i.linkedLensDetails.os.cyl} / {i.linkedLensDetails.os.axis}</span><span className="text-blue-200">|</span><span>PD: {i.linkedLensDetails.pd}</span></div></td></tr>
                            )}
                          </React.Fragment>
                      ))}
                  </tbody>
              </table>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-slate-900 text-white p-6 rounded-2xl shadow-xl flex justify-between items-center">
                  <div><span className="block text-[10px] text-slate-400 font-bold mb-1 uppercase tracking-wider">إجمالي الوصل</span><div className="text-3xl font-black text-white">{cartItems.reduce((s,i) => s + i.total, 0)} {CURRENCY_SYMBOL}</div></div>
                  <div className="text-right">
                    <span className="block text-[10px] text-red-400 font-bold mb-1 uppercase tracking-wider">المتبقي</span>
                    <div className="text-xl font-black text-red-400">{Math.max(0, cartItems.reduce((s,i) => s + i.total, 0) - paidAmount)} {CURRENCY_SYMBOL}</div>
                  </div>
              </div>
              <div className="bg-white p-5 rounded-2xl border-2 border-blue-100 flex flex-col justify-center gap-3 shadow-sm">
                  <Input label="المبلغ المدفوع حالياً" type="number" value={paidAmount} onChange={e => setPaidAmount(Number(e.target.value))} className="text-lg font-black text-emerald-600" />
                  <Button onClick={saveSaleFinal} className="bg-blue-600 text-white h-12 font-black shadow-lg border-none text-lg">حفظ العملية</Button>
              </div>
          </div>
        </div>
      </Modal>

      {/* Details Modal */}
      <Modal isOpen={isDetailsModalOpen} onClose={() => setIsDetailsModalOpen(false)} title={detailsObject?.status === 'cancelled' ? "تفاصيل الوصل (ملغي)" : "تفاصيل الوصل"} className="max-w-2xl">
         {detailsObject && (
           <div className="space-y-6 text-slate-900">
              {detailsObject.status === 'cancelled' && (
                <div className="bg-red-50 p-5 rounded-2xl border-2 border-red-200 shadow-sm">
                    <h4 className="text-red-700 font-black mb-2 flex items-center gap-2">
                        <XCircle size={18} />
                        تم إلغاء هذا الوصل
                    </h4>
                    <p className="text-red-900 font-bold text-sm bg-white p-3 rounded-lg border border-red-100">
                        السبب: {detailsObject.cancellationReason}
                    </p>
                    <p className="text-[10px] text-red-400 mt-2 text-left">تاريخ الإلغاء: {new Date(detailsObject.cancelledAt).toLocaleString('ar-EG')}</p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-6 bg-slate-100 p-6 rounded-2xl border border-slate-200 shadow-inner">
                  <div className="flex items-start gap-3">
                    <Tag className="w-5 h-5 text-blue-600 mt-1" />
                    <div><p className="text-[10px] text-slate-500 font-black uppercase mb-1">رقم الوصل</p><p className={`font-black font-mono text-lg ${detailsObject.status === 'cancelled' ? 'text-slate-400 line-through' : 'text-slate-900'}`}>#{detailsObject.id}</p></div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Calendar className="w-5 h-5 text-blue-600 mt-1" />
                    <div><p className="text-[10px] text-slate-500 font-black uppercase mb-1">تاريخ العملية</p><p className="font-black text-slate-900 text-lg">{new Date(detailsObject.date).toLocaleDateString('ar-EG')}</p></div>
                  </div>
                  <div className="flex items-start gap-3 col-span-2">
                    <UserIcon className="w-5 h-5 text-blue-600 mt-1" />
                    <div><p className="text-[10px] text-slate-500 font-black uppercase mb-1">الطرف الثاني</p><p className="font-black text-slate-900 text-lg">{detailsObject.customerName || detailsObject.supplierName || '---'}</p></div>
                  </div>
              </div>

              <div className="bg-white border-2 border-slate-100 rounded-2xl overflow-hidden shadow-sm">
                  <div className="p-4 bg-slate-100 border-b border-slate-200 font-black text-slate-800 text-sm">قائمة الأصناف</div>
                  <table className="w-full text-right text-sm">
                    <thead className="bg-slate-50 font-black text-slate-400">
                        <tr>
                            <th className="p-4">الصنف</th>
                            <th className="p-4 text-center">الكمية</th>
                            <th className="p-4 text-center">{activeTab === 'purchases' ? (isAdmin ? 'تكلفة/بيع' : 'سعر البيع') : 'السعر'}</th>
                            <th className="p-4 text-center">الإجمالي</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {detailsObject.items?.map((item:any, idx:number) => {
                          const prod = products.find(p => p.code === item.productCode);
                          return (
                            <React.Fragment key={idx}>
                                <tr className="hover:bg-slate-50 transition-colors">
                                <td className="p-4 font-black text-slate-900">
                                    {item.productCode === 'MANUAL-FRAME' && <span className="bg-blue-100 text-blue-700 text-[10px] px-1.5 py-0.5 rounded ml-2">نظارة عميل</span>}
                                    {item.description}
                                </td>
                                <td className="p-4 text-center font-bold text-slate-800">{item.quantity}</td>
                                <td className="p-4 text-center font-bold text-slate-800">
                                    {activeTab === 'purchases' ? (
                                        isAdmin ? (
                                            <div>
                                                <span className="text-blue-600">{item.purchasePrice}</span>
                                                <span className="mx-1">/</span>
                                                <span className="text-emerald-600">{prod?.sellingPrice || '-'}</span>
                                            </div>
                                        ) : (
                                            <span className="text-emerald-600">{prod?.sellingPrice || item.purchasePrice}</span>
                                        )
                                    ) : (
                                        item.unitPrice || item.purchasePrice
                                    )}
                                </td>
                                <td className="p-4 text-center font-black text-slate-900">
                                    {activeTab === 'purchases' && !isAdmin ? (
                                        (prod?.sellingPrice || item.purchasePrice) * item.quantity
                                    ) : (
                                        item.total
                                    )} {CURRENCY_SYMBOL}
                                </td>
                                </tr>
                                {item.linkedLensDetails && (
                                    <tr className="bg-blue-50/50"><td colSpan={4} className="p-3 text-[11px] font-black text-blue-900 border-t border-blue-100">
                                        مقاسات العدسة: OD {item.linkedLensDetails.od.sph}/{item.linkedLensDetails.od.cyl}/{item.linkedLensDetails.od.axis} | OS {item.linkedLensDetails.os.sph}/{item.linkedLensDetails.os.cyl}/{item.linkedLensDetails.os.axis} | PD: {item.linkedLensDetails.pd}
                                    </td></tr>
                                )}
                            </React.Fragment>
                          );
                        })}
                    </tbody>
                  </table>
              </div>

              <div className={`p-6 rounded-2xl flex justify-between items-center text-white shadow-2xl ${detailsObject.status === 'cancelled' ? 'bg-slate-700' : 'bg-slate-900'}`}>
                 <div>
                    <span className="text-slate-400 font-bold block text-xs uppercase mb-1">المبلغ الإجمالي ({activeTab === 'purchases' && !isAdmin ? 'بيع' : 'شراء'})</span>
                    <span className="text-3xl font-black text-white">
                        {activeTab === 'purchases' && !isAdmin ? (
                            detailsObject.items?.reduce((sum: number, item: any) => {
                                const prod = products.find(p => p.code === item.productCode);
                                return sum + (prod ? prod.sellingPrice * item.quantity : item.purchasePrice * item.quantity);
                            }, 0)
                        ) : (
                            detailsObject.totalAmount
                        )} {CURRENCY_SYMBOL}
                    </span>
                 </div>
                 {detailsObject.remainingAmount > 0 && detailsObject.status !== 'cancelled' && (
                   <div className="text-right">
                      <span className="text-red-400 font-bold block text-xs uppercase mb-1">متبقي عليه</span>
                      <span className="text-2xl font-black text-red-400">{detailsObject.remainingAmount} {CURRENCY_SYMBOL}</span>
                   </div>
                 )}
                 {detailsObject.status === 'cancelled' && (
                    <div className="text-right">
                        <span className="text-red-300 font-bold block text-xs uppercase mb-1">المبلغ المرتجع للعميل</span>
                        <span className="text-2xl font-black text-red-300">{detailsObject.paidAmount} {CURRENCY_SYMBOL}</span>
                    </div>
                 )}
              </div>
              
              <Button onClick={() => setIsDetailsModalOpen(false)} className="w-full h-12 text-white font-black bg-blue-600 border-none rounded-xl">إغلاق</Button>
           </div>
         )}
      </Modal>

      {/* Settlement (Pay Debt) Modal */}
      <Modal isOpen={isPaymentModalOpen} onClose={() => setIsPaymentModalOpen(false)} title="تسوية مبلغ متبقي">
         {settlingSale && (
           <div className="space-y-6 text-slate-900">
             <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
               <p className="text-sm font-bold text-slate-500 mb-1">العميل: {settlingSale.customerName}</p>
               <p className="text-lg font-black text-slate-800">إجمالي الوصل: {settlingSale.totalAmount} {CURRENCY_SYMBOL}</p>
               <p className="text-lg font-black text-emerald-600">المدفوع سابقاً: {settlingSale.paidAmount} {CURRENCY_SYMBOL}</p>
               <div className="mt-4 p-3 bg-red-50 rounded-lg border border-red-100 flex justify-between items-center">
                  <span className="text-red-700 font-black">المبلغ المتبقي:</span>
                  <span className="text-2xl font-black text-red-600">{settlingSale.remainingAmount} {CURRENCY_SYMBOL}</span>
               </div>
             </div>
             
             <Input 
                label="تحديث إجمالي المبلغ المدفوع (القيمة الجديدة)" 
                type="number" 
                value={settlementAmount} 
                onChange={e => setSettlementAmount(Number(e.target.value))} 
                placeholder="ادخل المبلغ المدفوع الكلي"
             />
             
             <div className="flex gap-3">
                <Button variant="ghost" onClick={() => setIsPaymentModalOpen(false)} className="flex-1">إلغاء</Button>
                <Button onClick={handlePaymentSettlement} className="flex-1 bg-emerald-600 text-white font-black shadow-lg shadow-emerald-200 border-none">تأكيد السداد</Button>
             </div>
           </div>
         )}
      </Modal>

      {/* Purchase Modal */}
      <Modal isOpen={isPurchaseModalOpen} onClose={() => setIsPurchaseModalOpen(false)} title={editingId ? `تعديل توريد #${editingId}` : "فاتورة شراء جديدة (توريد)"} className="max-w-4xl">
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100 shadow-inner">
              <Input label="رقم الفاتورة (يدوي)" value={manualId} onChange={e => setManualId(e.target.value)} />
              <Input label="اسم المورد" value={supplierName} onChange={e => setSupplierName(e.target.value)} />
          </div>
          <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200">
              <div className="flex flex-col md:flex-row gap-4 items-end mb-6">
                   <div className="flex-1 w-full"><Select label="الصنف المورد" value={selectedProductCode} onChange={e => handleProductChange(e.target.value)} options={[{value: '', label: '-- اختر صنف --'}, ...products.map(p => ({value: p.code, label: p.description}))]} /></div>
                   <div className="w-full md:w-24"><Input label="الكمية" type="number" value={qty} onChange={e => setQty(Number(e.target.value))} /></div>
                   <div className="w-full md:w-32"><Input label={isAdmin ? "سعر الشراء" : "سعر البيع"} type="number" value={price} onChange={e => setPrice(Number(e.target.value))} /></div>
                   <Button onClick={addPurchaseItem} className="h-11 px-8 bg-blue-600 text-white font-bold border-none w-full md:w-auto">إضافة</Button>
              </div>
              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
                <table className="w-full text-right text-sm">
                    <thead className="bg-slate-100 border-b border-slate-200 text-slate-600 font-black">
                        <tr>
                            <th className="p-3">المنتج</th>
                            <th className="p-3 text-center">الكمية</th>
                            <th className="p-3 text-center">{isAdmin ? 'التكلفة' : 'سعر البيع'}</th>
                            <th className="p-3 w-12 text-center"></th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-900">
                        {purchaseItems.map((i, idx) => (
                            <tr key={idx} className="hover:bg-slate-50">
                                <td className="p-3 font-black">{i.description}</td>
                                <td className="p-3 text-center font-bold">{i.quantity}</td>
                                <td className="p-3 text-center font-black">{i.total} {CURRENCY_SYMBOL}</td>
                                <td className="p-3 text-center"><button onClick={() => setPurchaseItems(purchaseItems.filter((_, x) => x !== idx))} className="text-red-400 p-1 hover:bg-red-50 rounded"><Trash2 size={16}/></button></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
              </div>
          </div>
          <div className="flex justify-between items-center bg-blue-600 text-white p-6 rounded-2xl shadow-xl">
              <div className="flex flex-col">
                <div className="text-3xl font-black">{purchaseItems.reduce((s,i) => s + i.total, 0)} {CURRENCY_SYMBOL}</div>
                <div className="text-[10px] opacity-70">إجمالي ({isAdmin ? 'شراء' : 'بيع'})</div>
              </div>
              <Button onClick={savePurchaseFinal} className="px-12 h-14 text-xl font-black bg-slate-900 text-white border-none shadow-lg">حفظ التوريد</Button>
          </div>
        </div>
      </Modal>

      {/* Lens Config Modal */}
      <Modal isOpen={isLensModalOpen} onClose={() => setIsLensModalOpen(false)} title="تخصيص مقاسات العدسة" className="max-w-2xl">
         <div className="space-y-6">
            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 grid grid-cols-2 gap-4 shadow-inner">
                <Input 
                  label="نوع/وصف العدسة" 
                  placeholder="مثال: عدسة بلو كات فرنسي"
                  value={lensConfig.description} 
                  onChange={e => setLensConfig({...lensConfig, description: e.target.value})} 
                />
                <Input 
                  label="سعر البيع" 
                  type="number" 
                  value={lensConfig.price} 
                  onChange={e => setLensConfig({...lensConfig, price: Number(e.target.value)})} 
                />
            </div>
            <div className="grid grid-cols-2 gap-6 p-6 border-2 border-slate-100 rounded-3xl bg-white shadow-sm">
                <div className="space-y-4"><h4 className="font-black text-blue-600 text-xs border-b pb-2 uppercase">OD (اليمنى)</h4><LensPrescriptionInput label="SPH" value={lensConfig.details.od.sph} onChange={(v:any) => setLensConfig({...lensConfig, details: {...lensConfig.details, od: {...lensConfig.details.od, sph: v}}})} /><LensPrescriptionInput label="CYL" value={lensConfig.details.od.cyl} onChange={(v:any) => setLensConfig({...lensConfig, details: {...lensConfig.details, od: {...lensConfig.details.od, cyl: v}}})} /><LensPrescriptionInput label="AXIS" showSign={false} value={lensConfig.details.od.axis} onChange={(v:any) => setLensConfig({...lensConfig, details: {...lensConfig.details, od: {...lensConfig.details.od, axis: v}}})} /></div>
                <div className="space-y-4"><h4 className="font-black text-blue-600 text-xs border-b pb-2 uppercase">OS (اليسرى)</h4><LensPrescriptionInput label="SPH" value={lensConfig.details.os.sph} onChange={(v:any) => setLensConfig({...lensConfig, details: {...lensConfig.details, os: {...lensConfig.details.os, sph: v}}})} /><LensPrescriptionInput label="CYL" value={lensConfig.details.os.cyl} onChange={(v:any) => setLensConfig({...lensConfig, details: {...lensConfig.details, os: {...lensConfig.details.os, cyl: v}}})} /><LensPrescriptionInput label="AXIS" showSign={false} value={lensConfig.details.os.axis} onChange={(v:any) => setLensConfig({...lensConfig, details: {...lensConfig.details, os: {...lensConfig.details.os, axis: v}}})} /></div>
            </div>
            <div className="grid grid-cols-2 gap-4 bg-slate-50 p-5 rounded-2xl border border-slate-100"><Input label="PD" value={lensConfig.details.pd} onChange={e => setLensConfig({...lensConfig, details: {...lensConfig.details, pd: e.target.value}})} /><Select label="تصنيف" value={lensConfig.details.lensType} onChange={e => setLensConfig({...lensConfig, details: {...lensConfig.details, lensType: e.target.value as any}})} options={[{value: 'Distance', label: 'مسافات'},{value: 'Reading', label: 'قراءة'}]} /></div>
            <Button onClick={handleConfirmLens} className="w-full h-14 text-white font-black text-lg bg-emerald-600 shadow-xl border-none">تأكيد العدسة</Button>
         </div>
      </Modal>

      {/* Expense Modal */}
      <Modal isOpen={isExpenseModalOpen} onClose={() => setIsExpenseModalOpen(false)} title={editingId ? "تعديل المصروف" : "تسجيل مصروف جديد"}>
         <div className="space-y-5 text-slate-900">
           <Select 
             label="بيان المصروف (اختر من القائمة)" 
             value={expenseSelectValue} 
             onChange={e => setExpenseSelectValue(e.target.value)} 
             options={[
               {value: '', label: '-- اختر بيان المصروف --'},
               ...EXPENSE_TEMPLATES.map(t => ({value: t, label: t})),
               {value: 'manual', label: 'أخرى (إدخال يدوي)'}
             ]}
           />
           
           {expenseSelectValue === 'manual' && (
             <Input 
               label="اكتب البيان بالتفصيل" 
               placeholder="مثال: شراء كراسي جديدة..."
               value={expenseData.description} 
               onChange={e => setExpenseData({...expenseData, description: e.target.value})} 
             />
           )}

           <div className="grid grid-cols-2 gap-4">
             <Input label="المبلغ" type="number" value={expenseData.amount} onChange={e => setExpenseData({...expenseData, amount: Number(e.target.value)})} />
             <Input label="التاريخ" type="date" value={expenseData.date} onChange={e => setExpenseData({...expenseData, date: e.target.value})} />
           </div>
           
           <Button onClick={handleSaveExpense} className="w-full h-14 text-white font-black bg-blue-600 shadow-lg border-none text-lg">حفظ المصروف</Button>
         </div>
      </Modal>
    </div>
  );
};
