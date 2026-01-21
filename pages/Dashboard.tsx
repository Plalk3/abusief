
import React, { useEffect, useState, useMemo } from 'react';
import { 
  TrendingUp, 
  CreditCard, 
  ShoppingCart, 
  DollarSign,
  Calendar,
  Filter,
  Download,
  Search,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import { StorageService } from '../services/storage';
import { DashboardStats, Sale, Product } from '../types';
import { Button, Input, Select } from '../components/UI';
import { CURRENCY_SYMBOL } from '../constants';
import * as XLSX from 'xlsx';

const DashboardCard = ({ title, value, icon: Icon, bgClass, iconBgClass }: any) => (
  <div className={`rounded-xl p-6 text-white shadow-lg ${bgClass} relative overflow-hidden transition-transform hover:scale-[1.02]`}>
    <div className="relative z-10">
      <div className="flex justify-between items-start mb-4">
        <h3 className="font-bold text-white text-sm uppercase tracking-wider">{title}</h3>
        <div className={`p-2 rounded-lg ${iconBgClass}`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
      <div className="flex items-baseline gap-1">
         <span className="text-3xl font-black text-white">{value}</span>
      </div>
    </div>
    <div className="absolute -bottom-6 -left-6 w-24 h-24 bg-white opacity-10 rounded-full"></div>
    <div className="absolute top-0 right-0 w-20 h-20 bg-white opacity-5 rounded-full transform translate-x-1/2 -translate-y-1/2"></div>
  </div>
);

type FilterPeriod = 'all' | 'custom' | 'today' | 'week' | 'month' | 'quarter' | 'half' | 'year';

export const Dashboard = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [sales, setSales] = useState<Sale[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  
  // Filter States
  const [period, setPeriod] = useState<FilterPeriod>('all');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    setStats(StorageService.getStats());
    setSales(StorageService.getSales());
    setProducts(StorageService.getProducts());
  }, []);

  // Filtering Logic
  const filteredSales = useMemo(() => {
    const now = new Date();
    let start = new Date(0); // Default to beginning of time
    let end = new Date();

    if (period === 'all') {
      start = new Date(0);
      end = new Date();
    } else if (period === 'custom') {
      if (startDate) start = new Date(startDate);
      if (endDate) {
        end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
      }
    } else {
      start = new Date();
      start.setHours(0, 0, 0, 0);
      
      if (period === 'today') {
        // start is already today 00:00
      } else if (period === 'week') {
        start.setDate(now.getDate() - 7);
      } else if (period === 'month') {
        start.setMonth(now.getMonth() - 1);
      } else if (period === 'quarter') {
        start.setMonth(now.getMonth() - 3);
      } else if (period === 'half') {
        start.setMonth(now.getMonth() - 6);
      } else if (period === 'year') {
        start.setFullYear(now.getFullYear() - 1);
      }
    }

    return sales.filter(sale => {
      const d = new Date(sale.date);
      return d >= start && d <= end && sale.status !== 'cancelled';
    });
  }, [sales, period, startDate, endDate]);

  // Aggregate stats by product
  const productStats = useMemo(() => {
    const map = new Map<string, {
      description: string;
      quantity: number;
      revenue: number;
      cost: number;
      profit: number;
      category: string;
    }>();

    filteredSales.forEach(sale => {
      sale.items.forEach(item => {
        const existing = map.get(item.productCode) || {
          description: item.description,
          quantity: 0,
          revenue: 0,
          cost: 0,
          profit: 0,
          category: ''
        };

        const prod = products.find(p => p.code === item.productCode);
        const purchasePrice = prod?.purchasePrice || 0;

        existing.quantity += item.quantity;
        existing.revenue += item.total;
        existing.cost += (item.quantity * purchasePrice);
        existing.profit = existing.revenue - existing.cost;
        existing.category = prod?.category || 'غير مصنف';

        map.set(item.productCode, existing);
      });
    });

    return Array.from(map.entries())
      .map(([code, data]) => ({ code, ...data }))
      .filter(item => item.description.toLowerCase().includes(searchTerm.toLowerCase()) || item.code.toLowerCase().includes(searchTerm.toLowerCase()))
      .sort((a, b) => b.revenue - a.revenue);
  }, [filteredSales, products, searchTerm]);

  const exportStats = () => {
    const data = productStats.map(s => ({
      "الرمز": s.code,
      "اسم الصنف": s.description,
      "الكمية المباعة": s.quantity,
      "إجمالي المبيعات": s.revenue,
      "إجمالي التكلفة": s.cost,
      "صافي الربح": s.profit,
      "العملة": CURRENCY_SYMBOL
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "تحليل المبيعات");
    XLSX.writeFile(wb, `تحليل_المبيعات_${period}_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  if (!stats) return <div className="p-8 text-center font-bold text-slate-400">جاري التحميل...</div>;

  return (
    <div className="space-y-8 pb-12">
      {/* Top Summaries */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <DashboardCard 
          title="إجمالي المبيعات (الفترة)" 
          value={`${filteredSales.reduce((sum, s) => sum + s.totalAmount, 0).toLocaleString()} ${CURRENCY_SYMBOL}`} 
          icon={DollarSign} 
          bgClass="bg-gradient-to-br from-blue-600 to-indigo-700"
          iconBgClass="bg-white/20"
        />
        <DashboardCard 
          title="إجمالي الأرباح (الفترة)" 
          value={`${productStats.reduce((sum, s) => sum + s.profit, 0).toLocaleString()} ${CURRENCY_SYMBOL}`} 
          icon={TrendingUp} 
          bgClass="bg-gradient-to-br from-emerald-500 to-teal-600"
          iconBgClass="bg-white/20"
        />
        <DashboardCard 
          title="عدد العمليات" 
          value={filteredSales.length} 
          icon={ShoppingCart} 
          bgClass="bg-gradient-to-br from-purple-500 to-purple-700"
          iconBgClass="bg-white/20"
        />
      </div>

      {/* Advanced Analysis Section */}
      <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
        {/* Header & Filters */}
        <div className="p-8 border-b border-slate-100 space-y-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <h3 className="font-black text-slate-800 text-2xl flex items-center gap-3">
              <TrendingUp className="w-8 h-8 text-blue-600" />
              تحليل مبيعات الأصناف التفصيلي
            </h3>
            <div className="flex items-center gap-2">
               <Button onClick={exportStats} variant="secondary" className="gap-2 h-11 px-6 rounded-xl border-slate-200">
                  <Download size={18} />
                  تصدير البيانات
               </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-slate-50 p-6 rounded-3xl border border-slate-100">
            <div className="md:col-span-1">
              <Select 
                label="الفترة الزمنية"
                value={period}
                onChange={(e) => setPeriod(e.target.value as FilterPeriod)}
                options={[
                  { value: 'all', label: 'إجمالي المدة (الكل)' },
                  { value: 'today', label: 'اليوم' },
                  { value: 'week', label: 'آخر 7 أيام' },
                  { value: 'month', label: 'آخر 30 يوم' },
                  { value: 'quarter', label: 'ربع سنوي (3 شهور)' },
                  { value: 'half', label: 'نصف سنوي (6 شهور)' },
                  { value: 'year', label: 'سنوي (12 شهر)' },
                  { value: 'custom', label: 'تحديد يدوي...' },
                ]}
              />
            </div>
            {period === 'custom' && (
              <>
                <Input label="من تاريخ" type="date" value={startDate} onChange={e => setStartDate(e.target.value)} />
                <Input label="إلى تاريخ" type="date" value={endDate} onChange={e => setEndDate(e.target.value)} />
              </>
            )}
            <div className={`${period === 'custom' ? 'md:col-span-1' : 'md:col-span-3'} relative mt-auto`}>
              <div className="relative">
                <Search className="absolute right-3 top-3 text-slate-400" size={18} />
                <input 
                  className="w-full pr-10 pl-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 transition-all font-bold"
                  placeholder="بحث في الأصناف..."
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Product Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-right text-sm">
            <thead className="bg-slate-50 text-slate-500 font-bold">
              <tr>
                <th className="px-8 py-5">الصنف</th>
                <th className="px-8 py-5 text-center">الكمية المباعة</th>
                <th className="px-8 py-5 text-center">إجمالي البيع</th>
                <th className="px-8 py-5 text-center">إجمالي التكلفة</th>
                <th className="px-8 py-5 text-center">صافي الربح</th>
                <th className="px-8 py-5 text-center">الحالة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {productStats.map((item) => (
                <tr key={item.code} className="hover:bg-blue-50/30 transition-colors">
                  <td className="px-8 py-5">
                    <div className="flex flex-col">
                      <span className="font-black text-slate-800">{item.description}</span>
                      <span className="text-[10px] text-slate-400 font-mono">#{item.code} • {item.category}</span>
                    </div>
                  </td>
                  <td className="px-8 py-5 text-center">
                    <span className="bg-slate-100 text-slate-700 px-3 py-1 rounded-lg font-black">{item.quantity}</span>
                  </td>
                  <td className="px-8 py-5 text-center font-black text-slate-900">
                    {item.revenue.toLocaleString()} {CURRENCY_SYMBOL}
                  </td>
                  <td className="px-8 py-5 text-center font-bold text-slate-500">
                    {item.cost.toLocaleString()} {CURRENCY_SYMBOL}
                  </td>
                  <td className="px-8 py-5 text-center">
                    <div className="flex flex-col items-center">
                      <span className={`font-black ${item.profit >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                        {item.profit.toLocaleString()} {CURRENCY_SYMBOL}
                      </span>
                      <span className="text-[10px] font-bold opacity-50">
                        {item.revenue > 0 ? `${((item.profit / item.revenue) * 100).toFixed(1)}%` : '0%'}
                      </span>
                    </div>
                  </td>
                  <td className="px-8 py-5 text-center">
                    {item.profit > 0 ? (
                      <div className="inline-flex items-center gap-1 text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full text-[10px] font-black">
                        <ArrowUpRight size={12} />
                        رابح
                      </div>
                    ) : (
                      <div className="inline-flex items-center gap-1 text-red-600 bg-red-50 px-2 py-1 rounded-full text-[10px] font-black">
                        <ArrowDownRight size={12} />
                        خاسر
                      </div>
                    )}
                  </td>
                </tr>
              ))}
              {productStats.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-8 py-20 text-center text-slate-400 italic font-bold">
                    لا توجد بيانات مبيعات متوفرة لهذه الفترة...
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Footer Summary */}
        <div className="p-8 bg-slate-900 text-white flex flex-col md:flex-row justify-around gap-8">
            <div className="text-center">
                <p className="text-xs text-slate-400 font-bold mb-1">إجمالي الإيرادات</p>
                <p className="text-3xl font-black">{productStats.reduce((sum, s) => sum + s.revenue, 0).toLocaleString()} {CURRENCY_SYMBOL}</p>
            </div>
            <div className="w-px bg-white/10 hidden md:block"></div>
            <div className="text-center">
                <p className="text-xs text-slate-400 font-bold mb-1">إجمالي تكلفة المبيعات</p>
                <p className="text-3xl font-black text-orange-400">{productStats.reduce((sum, s) => sum + s.cost, 0).toLocaleString()} {CURRENCY_SYMBOL}</p>
            </div>
            <div className="w-px bg-white/10 hidden md:block"></div>
            <div className="text-center">
                <p className="text-xs text-slate-400 font-bold mb-1">صافي الربح الإجمالي</p>
                <p className="text-3xl font-black text-emerald-400">{productStats.reduce((sum, s) => sum + s.profit, 0).toLocaleString()} {CURRENCY_SYMBOL}</p>
            </div>
        </div>
      </div>
    </div>
  );
};
