
import React, { useState, useEffect } from 'react';
import { Plus, Search, Edit, Trash2, Upload, ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import { Button, Input, Modal, Select } from '../components/UI';
import { StorageService } from '../services/storage';
import { Product, ProductCategory } from '../types';
import { CATEGORY_LABELS, CURRENCY_SYMBOL } from '../constants';

export const Inventory = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' } | null>(null);
  
  const currentUser = StorageService.getCurrentUser();
  const isAdmin = currentUser?.role === 'admin';

  // Form State
  const initialFormState: Product = {
    code: '',
    description: '',
    category: ProductCategory.GLASSES,
    purchasePrice: 0,
    sellingPrice: 0,
    stock: 0
  };
  const [formData, setFormData] = useState<Product>(initialFormState);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = () => {
    setProducts(StorageService.getProducts());
  };

  // Search & Filter Logic
  const filteredProducts = products.filter(p => {
    const searchTerms = search.toLowerCase().trim().split(/\s+/);
    const matchesSearch = searchTerms.every(term => 
      p.description.toLowerCase().includes(term) || 
      p.code.toLowerCase().includes(term)
    );
    const matchesCategory = filterCategory === 'all' || p.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  // Sorting Logic
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (!sortConfig) return 0;
    const { key, direction } = sortConfig;
    
    let aValue: any;
    let bValue: any;

    aValue = a[key as keyof Product];
    bValue = b[key as keyof Product];

    if (typeof aValue === 'string') {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
    }

    if (aValue < bValue) return direction === 'asc' ? -1 : 1;
    if (aValue > bValue) return direction === 'asc' ? 1 : -1;
    return 0;
  });

  const handleSort = (key: string) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    StorageService.saveProduct(formData);
    loadProducts();
    setIsModalOpen(false);
    setFormData(initialFormState);
  };

  const handleEdit = (product: Product) => {
    setFormData(product);
    setIsEditing(true);
    setIsModalOpen(true);
  };

  const handleDelete = (code: string) => {
    if (confirm('هل أنت متأكد من حذف هذا المنتج؟')) {
      StorageService.deleteProduct(code);
      loadProducts();
    }
  };

  const openNewModal = () => {
    setFormData(initialFormState);
    setIsEditing(false);
    setIsModalOpen(true);
  };

  // Stats for tabs
  const getCategoryCount = (cat: string) => {
    if (cat === 'all') return products.length;
    return products.filter(p => p.category === cat).length;
  };

  const SortableHeader = ({ label, sortKey, align = 'right' }: { label: string, sortKey: string, align?: 'right' | 'center' | 'left' }) => (
    <th 
      className={`px-6 py-4 font-semibold text-slate-600 cursor-pointer hover:bg-slate-100 transition-colors select-none text-${align}`}
      onClick={() => handleSort(sortKey)}
    >
      <div className={`flex items-center gap-2 ${align === 'center' ? 'justify-center' : align === 'left' ? 'justify-end' : 'justify-start'}`}>
        {label}
        {sortConfig?.key === sortKey ? (
           sortConfig.direction === 'asc' ? <ArrowUp size={14} className="text-blue-600" /> : <ArrowDown size={14} className="text-blue-600" />
        ) : (
           <ArrowUpDown size={14} className="text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity" />
        )}
      </div>
    </th>
  );

  return (
    <div className="space-y-6">
      {/* Filters and Actions Bar */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100">
         <div className="flex flex-col md:flex-row gap-4 justify-between items-center mb-6">
             {/* Filter Tabs */}
             <div className="flex gap-2 overflow-x-auto w-full md:w-auto pb-2 md:pb-0">
               {['all', ProductCategory.GLASSES, ProductCategory.LENSES, ProductCategory.ACCESSORY].map((cat) => (
                 <button
                   key={cat}
                   onClick={() => setFilterCategory(cat)}
                   className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 whitespace-nowrap
                     ${filterCategory === cat 
                       ? 'bg-blue-600 text-white shadow-blue-200 shadow-md' 
                       : 'bg-slate-50 text-slate-600 hover:bg-slate-100'}`}
                 >
                   {cat === 'all' ? 'الكل' : CATEGORY_LABELS[cat as ProductCategory] || cat}
                   <span className={`px-1.5 py-0.5 rounded-md text-xs ${filterCategory === cat ? 'bg-white/20' : 'bg-slate-200'}`}>
                     {getCategoryCount(cat)}
                   </span>
                 </button>
               ))}
             </div>

             <div className="flex gap-2 w-full md:w-auto">
                <Button variant="secondary" className="gap-2">
                  <Upload className="w-4 h-4" />
                  استيراد CSV
                </Button>
                <Button onClick={openNewModal} className="gap-2">
                  <Plus className="w-4 h-4" />
                  إضافة منتج
                </Button>
             </div>
         </div>

         {/* Search */}
         <div className="relative">
            <Search className="absolute right-3 top-3 h-5 w-5 text-slate-400" />
            <input
              type="text"
              placeholder="بحث بالرمز أو الوصف... (مثال: نظارة شمس)"
              className="w-full pr-10 pl-4 py-2.5 bg-slate-50 text-slate-900 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
         </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right text-sm">
            <thead className="bg-slate-50/50 border-b border-slate-100">
              <tr className="group">
                <SortableHeader label="الرمز" sortKey="code" />
                <SortableHeader label="الوصف" sortKey="description" />
                <SortableHeader label="التصنيف" sortKey="category" />
                <SortableHeader label="المخزون" sortKey="stock" align="center" />
                {isAdmin && <SortableHeader label="سعر الشراء" sortKey="purchasePrice" align="left" />}
                <SortableHeader label="سعر البيع" sortKey="sellingPrice" align="left" />
                <th className="px-6 py-4 font-semibold text-slate-600 text-center">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {sortedProducts.map(p => {
                return (
                  <tr key={p.code} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 font-mono text-slate-500">{p.code}</td>
                    <td className="px-6 py-4 font-medium text-slate-900">{p.description}</td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700">
                        {CATEGORY_LABELS[p.category] || p.category}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center font-bold text-slate-800">{p.stock}</td>
                    {isAdmin && (
                      <td className="px-6 py-4 text-left font-medium text-slate-500">
                        {p.purchasePrice} {CURRENCY_SYMBOL}
                      </td>
                    )}
                    <td className="px-6 py-4 text-left font-bold text-slate-700">
                      {p.sellingPrice} {CURRENCY_SYMBOL}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex justify-center gap-2">
                        <button onClick={() => handleEdit(p)} className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors border border-slate-200">
                          <Edit className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleDelete(p.code)} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors border border-slate-200">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {sortedProducts.length === 0 && (
                <tr>
                  <td colSpan={isAdmin ? 7 : 6} className="px-6 py-12 text-center text-slate-500 bg-slate-50/30">
                    <div className="flex flex-col items-center justify-center">
                       <Search className="w-12 h-12 text-slate-200 mb-2" />
                       <p>لا توجد منتجات تطابق بحثك</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Modal */}
      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title={isEditing ? "تعديل المنتج" : "إضافة منتج جديد"}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input 
              label="رمز المنتج / SKU" 
              value={formData.code} 
              onChange={e => setFormData({...formData, code: e.target.value})}
              disabled={isEditing}
              required 
            />
            <Select 
              label="الفئة"
              value={formData.category}
              onChange={e => setFormData({...formData, category: e.target.value as ProductCategory})}
              options={Object.entries(CATEGORY_LABELS).map(([v, l]) => ({value: v, label: l}))}
            />
          </div>
          
          <Input 
            label="الوصف" 
            value={formData.description} 
            onChange={e => setFormData({...formData, description: e.target.value})}
            required 
          />

          <div className={`grid ${isAdmin ? 'grid-cols-3' : 'grid-cols-2'} gap-4`}>
            {isAdmin && (
              <Input 
                label={`سعر الشراء`}
                type="number"
                value={formData.purchasePrice} 
                onChange={e => setFormData({...formData, purchasePrice: Number(e.target.value)})}
                required 
              />
            )}
            <Input 
              label={`سعر البيع`}
              type="number"
              value={formData.sellingPrice} 
              onChange={e => setFormData({...formData, sellingPrice: Number(e.target.value)})}
              required 
            />
            <Input 
              label="الكمية" 
              type="number"
              value={formData.stock} 
              onChange={e => setFormData({...formData, stock: Number(e.target.value)})}
              required
            />
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>إلغاء</Button>
            <Button type="submit">{isEditing ? 'حفظ التغييرات' : 'إنشاء المنتج'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
