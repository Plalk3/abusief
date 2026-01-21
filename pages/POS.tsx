
import React, { useState, useEffect } from 'react';
import { Search, ShoppingCart, Trash2, Check, Settings, User } from 'lucide-react';
import { Button, Input, Card, Modal, Select } from '../components/UI';
import { StorageService } from '../services/storage';
import { Product, ProductCategory, SaleItem, LensDetails, Sale } from '../types';
import { DEFAULT_LENS_PRESCRIPTION, CURRENCY_SYMBOL } from '../constants';

export const POS = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<SaleItem[]>([]);
  const [search, setSearch] = useState('');
  
  // Lens Config Modal State
  const [isLensModalOpen, setIsLensModalOpen] = useState(false);
  const [selectedFrame, setSelectedFrame] = useState<Product | null>(null);
  const [lensConfig, setLensConfig] = useState<LensDetails>({
    od: { ...DEFAULT_LENS_PRESCRIPTION },
    os: { ...DEFAULT_LENS_PRESCRIPTION },
    pd: '',
    lensType: 'Distance',
    price: 0
  });

  // Checkout State
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [customerInfo, setCustomerInfo] = useState({ name: '', phone: '' });
  const [paymentInfo, setPaymentInfo] = useState({ method: 'cash', paid: 0 });

  useEffect(() => {
    setProducts(StorageService.getProducts());
  }, []);

  const addToCart = (product: Product) => {
    if (product.category === ProductCategory.GLASSES) {
      setSelectedFrame(product);
      setLensConfig({
         od: { ...DEFAULT_LENS_PRESCRIPTION },
         os: { ...DEFAULT_LENS_PRESCRIPTION },
         pd: '',
         lensType: 'Distance',
         price: 0
      });
      setIsLensModalOpen(true);
    } else {
      // Direct add for non-frame items
      const newItem: SaleItem = {
        id: Date.now().toString(),
        productCode: product.code,
        description: product.description,
        quantity: 1,
        unitPrice: product.sellingPrice,
        total: product.sellingPrice,
        isFrame: false
      };
      setCart([...cart, newItem]);
    }
  };

  const confirmFrameWithLenses = () => {
    if (!selectedFrame) return;
    
    // Add Frame
    const frameItem: SaleItem = {
      id: Date.now().toString(),
      productCode: selectedFrame.code,
      description: selectedFrame.description,
      quantity: 1,
      unitPrice: selectedFrame.sellingPrice,
      total: selectedFrame.sellingPrice,
      isFrame: true,
      linkedLensDetails: lensConfig
    };

    // Add Lens Cost if any
    const totalItemPrice = frameItem.total + (lensConfig.price || 0);
    frameItem.total = totalItemPrice;
    
    setCart([...cart, frameItem]);
    setIsLensModalOpen(false);
    setSelectedFrame(null);
  };

  const removeFromCart = (itemId: string) => {
    setCart(cart.filter(item => item.id !== itemId));
  };

  const cartTotal = cart.reduce((sum, item) => sum + item.total, 0);

  const handleCheckout = () => {
    const sale: Sale = {
      id: Date.now().toString(),
      date: new Date().toISOString(),
      customerId: Date.now().toString(), // Simple mock ID
      customerName: customerInfo.name,
      customerPhone: customerInfo.phone,
      paymentMethod: paymentInfo.method as any,
      totalAmount: cartTotal,
      paidAmount: paymentInfo.paid,
      remainingAmount: cartTotal - paymentInfo.paid,
      items: cart,
      status: 'completed'
    };

    StorageService.addSale(sale);
    // Add customer if new
    if (customerInfo.name) {
      StorageService.saveCustomer({ id: sale.customerId, name: customerInfo.name, phone: customerInfo.phone });
    }

    setCart([]);
    setIsCheckoutOpen(false);
    setCustomerInfo({ name: '', phone: '' });
    setPaymentInfo({ method: 'cash', paid: 0 });
    alert("تمت عملية البيع بنجاح!");
  };

  const filteredProducts = products.filter(p => 
    p.description.toLowerCase().includes(search.toLowerCase()) || 
    p.code.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="h-[calc(100vh-100px)] flex flex-col md:flex-row gap-6">
      
      {/* Product Catalog */}
      <div className="flex-1 flex flex-col min-h-0 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-100 bg-white z-10">
          <div className="relative">
            <Search className="absolute right-3 top-3 h-5 w-5 text-slate-400" />
            <input
              className="w-full pr-10 pl-4 py-3 bg-slate-50 text-slate-900 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="بحث عن منتجات..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4">
          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredProducts.map(product => (
              <button 
                key={product.code}
                onClick={() => addToCart(product)}
                className="flex flex-col items-start p-4 bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-200 rounded-xl transition-all text-right w-full"
              >
                <div className="w-full aspect-video bg-white rounded-lg mb-3 flex items-center justify-center text-slate-300">
                  <span className="text-xs">IMG</span>
                </div>
                <h3 className="font-semibold text-slate-900 text-sm line-clamp-2 mb-1 w-full">{product.description}</h3>
                <p className="text-xs text-slate-500 mb-2">{product.code}</p>
                <div className="mt-auto w-full flex justify-between items-center">
                  <span className="font-bold text-blue-600">{product.sellingPrice} {CURRENCY_SYMBOL}</span>
                  <div className="text-[10px] px-2 py-0.5 bg-slate-200 rounded-full text-slate-600">
                    {/* Fix: Using 'stock' property instead of non-existent stockDrawer/stockStock/stockStand */}
                    الكمية: {product.stock}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Cart */}
      <div className="w-full md:w-96 flex flex-col bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
          <h2 className="font-bold text-slate-800 flex items-center gap-2">
            <ShoppingCart className="w-5 h-5" /> البيع الحالي
          </h2>
          <span className="bg-blue-600 text-white text-xs px-2 py-1 rounded-full">{cart.length} عناصر</span>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-400">
              <ShoppingCart className="w-12 h-12 mb-2 opacity-20" />
              <p>السلة فارغة</p>
            </div>
          ) : (
            cart.map(item => (
              <div key={item.id} className="p-3 bg-slate-50 rounded-lg border border-slate-100 group relative">
                <div className="flex justify-between items-start mb-1">
                  <span className="font-medium text-slate-900 text-sm pl-6">{item.description}</span>
                  <span className="font-bold text-slate-900 text-sm">{item.total} {CURRENCY_SYMBOL}</span>
                </div>
                {item.linkedLensDetails && (
                  <div className="text-[10px] text-slate-500 bg-white p-2 rounded border border-slate-100 mt-2">
                    <p className="font-semibold mb-1 border-b border-slate-100 pb-1">العدسة: {item.linkedLensDetails.lensType === 'Distance' ? 'مسافات' : item.linkedLensDetails.lensType === 'Reading' ? 'قراءة' : item.linkedLensDetails.lensType}</p>
                    <div className="grid grid-cols-2 gap-2">
                      <div><span className="font-bold">OD:</span> {item.linkedLensDetails.od.sph} / {item.linkedLensDetails.od.cyl} / {item.linkedLensDetails.od.axis}</div>
                      <div><span className="font-bold">OS:</span> {item.linkedLensDetails.os.sph} / {item.linkedLensDetails.os.cyl} / {item.linkedLensDetails.os.axis}</div>
                    </div>
                  </div>
                )}
                <button 
                  onClick={() => removeFromCart(item.id)}
                  className="absolute top-2 left-2 p-1.5 text-slate-400 hover:text-red-500 rounded-md transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>

        <div className="p-4 bg-slate-50 border-t border-slate-200">
          <div className="flex justify-between items-center mb-4">
            <span className="text-slate-600">المجموع</span>
            <span className="text-2xl font-bold text-slate-900">{cartTotal.toFixed(2)} {CURRENCY_SYMBOL}</span>
          </div>
          <Button 
            className="w-full py-3 text-lg" 
            disabled={cart.length === 0}
            onClick={() => {
                setPaymentInfo({ ...paymentInfo, paid: cartTotal });
                setIsCheckoutOpen(true);
            }}
          >
            الدفع
          </Button>
        </div>
      </div>

      {/* Lens Configuration Modal */}
      <Modal isOpen={isLensModalOpen} onClose={() => setIsLensModalOpen(false)} title="تكوين العدسات">
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
             <div>
               <h4 className="text-sm font-bold text-slate-900 mb-2">العين اليمنى (OD)</h4>
               <div className="grid grid-cols-2 gap-2">
                 <Input placeholder="SPH" value={lensConfig.od.sph} onChange={e => setLensConfig({...lensConfig, od: {...lensConfig.od, sph: e.target.value}})} />
                 <Input placeholder="CYL" value={lensConfig.od.cyl} onChange={e => setLensConfig({...lensConfig, od: {...lensConfig.od, cyl: e.target.value}})} />
                 <Input placeholder="AXIS" value={lensConfig.od.axis} onChange={e => setLensConfig({...lensConfig, od: {...lensConfig.od, axis: e.target.value}})} />
                 <Input placeholder="ADD" value={lensConfig.od.add} onChange={e => setLensConfig({...lensConfig, od: {...lensConfig.od, add: e.target.value}})} />
               </div>
             </div>
             <div>
               <h4 className="text-sm font-bold text-slate-900 mb-2">العين اليسرى (OS)</h4>
               <div className="grid grid-cols-2 gap-2">
                 <Input placeholder="SPH" value={lensConfig.os.sph} onChange={e => setLensConfig({...lensConfig, os: {...lensConfig.os, sph: e.target.value}})} />
                 <Input placeholder="CYL" value={lensConfig.os.cyl} onChange={e => setLensConfig({...lensConfig, os: {...lensConfig.os, cyl: e.target.value}})} />
                 <Input placeholder="AXIS" value={lensConfig.os.axis} onChange={e => setLensConfig({...lensConfig, os: {...lensConfig.os, axis: e.target.value}})} />
                 <Input placeholder="ADD" value={lensConfig.os.add} onChange={e => setLensConfig({...lensConfig, os: {...lensConfig.os, add: e.target.value}})} />
               </div>
             </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
             <Input label="PD (mm)" value={lensConfig.pd} onChange={e => setLensConfig({...lensConfig, pd: e.target.value})} />
             <Select 
                label="نوع العدسة"
                value={lensConfig.lensType}
                onChange={e => setLensConfig({...lensConfig, lensType: e.target.value as any})}
                options={[
                  {value: 'Distance', label: 'مسافات'},
                  {value: 'Reading', label: 'قراءة'},
                  {value: 'Bifocal', label: 'ثنائية البؤرة'},
                  {value: 'Progressive', label: 'متدرجة'}
                ]}
             />
          </div>

          <Input 
            label={`سعر عدسة إضافي (${CURRENCY_SYMBOL})`}
            type="number"
            value={lensConfig.price} 
            onChange={e => setLensConfig({...lensConfig, price: Number(e.target.value)})}
          />

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
             <Button variant="ghost" onClick={() => setIsLensModalOpen(false)}>إلغاء</Button>
             <Button onClick={confirmFrameWithLenses}>تأكيد وإضافة للسلة</Button>
          </div>
        </div>
      </Modal>

      {/* Checkout Modal */}
      <Modal isOpen={isCheckoutOpen} onClose={() => setIsCheckoutOpen(false)} title="إتمام البيع">
        <div className="space-y-4">
          <div className="bg-blue-50 p-4 rounded-lg flex justify-between items-center">
            <span className="font-semibold text-blue-900">المبلغ المستحق</span>
            <span className="text-2xl font-bold text-blue-700">{cartTotal.toFixed(2)} {CURRENCY_SYMBOL}</span>
          </div>

          <div className="space-y-3">
            <h4 className="font-medium text-slate-700">بيانات العميل</h4>
            <div className="grid grid-cols-2 gap-3">
              <Input 
                placeholder="الاسم" 
                value={customerInfo.name} 
                onChange={e => setCustomerInfo({...customerInfo, name: e.target.value})} 
              />
              <Input 
                placeholder="رقم الهاتف" 
                value={customerInfo.phone} 
                onChange={e => setCustomerInfo({...customerInfo, phone: e.target.value})} 
              />
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="font-medium text-slate-700">الدفع</h4>
            <Select 
              label="طريقة الدفع"
              value={paymentInfo.method}
              onChange={e => setPaymentInfo({...paymentInfo, method: e.target.value})}
              options={[
                {value: 'cash', label: 'نقدي'},
                {value: 'card', label: 'بطاقة ائتمان'},
                {value: 'transfer', label: 'تحويل بنكي'}
              ]}
            />
            <Input 
              label="المبلغ المدفوع" 
              type="number"
              value={paymentInfo.paid} 
              onChange={e => setPaymentInfo({...paymentInfo, paid: Number(e.target.value)})}
            />
            <div className="flex justify-between text-sm px-1">
              <span className="text-slate-500">المبلغ المتبقي:</span>
              <span className={`font-bold ${cartTotal - paymentInfo.paid > 0 ? 'text-red-600' : 'text-green-600'}`}>
                {Math.max(0, cartTotal - paymentInfo.paid).toFixed(2)} {CURRENCY_SYMBOL}
              </span>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4">
             <Button variant="ghost" onClick={() => setIsCheckoutOpen(false)}>رجوع</Button>
             <Button onClick={handleCheckout} className="w-full">إتمام العملية</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
