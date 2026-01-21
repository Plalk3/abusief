import React, { useState, useEffect } from 'react';
import { StorageService } from '../services/storage';
import { Sale } from '../types';
import { Card, Badge } from '../components/UI';
import { CURRENCY_SYMBOL } from '../constants';

export const SalesHistory = () => {
  const [sales, setSales] = useState<Sale[]>([]);

  useEffect(() => {
    setSales(StorageService.getSales());
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">سجل المبيعات</h1>
        <p className="text-slate-500">عرض وإدارة المعاملات السابقة</p>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right text-sm">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-4 font-semibold text-slate-700">التاريخ/المعرف</th>
                <th className="px-6 py-4 font-semibold text-slate-700">العميل</th>
                <th className="px-6 py-4 font-semibold text-slate-700">العناصر</th>
                <th className="px-6 py-4 font-semibold text-slate-700 text-left">المجموع</th>
                <th className="px-6 py-4 font-semibold text-slate-700 text-left">الحالة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sales.map(sale => (
                <tr key={sale.id} className="hover:bg-slate-50">
                  <td className="px-6 py-4">
                    <p className="font-medium text-slate-900">{new Date(sale.date).toLocaleDateString('ar-EG')}</p>
                    <p className="text-xs text-slate-500 font-mono">#{sale.id.slice(-6)}</p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-medium text-slate-900">{sale.customerName || 'زبون عابر'}</p>
                    {sale.customerPhone && <p className="text-xs text-slate-500">{sale.customerPhone}</p>}
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-slate-600 truncate max-w-xs">
                      {sale.items.map(i => i.description).join(', ')}
                    </p>
                    <p className="text-xs text-slate-400">{sale.items.length} عناصر</p>
                  </td>
                  <td className="px-6 py-4 text-left">
                    <p className="font-bold text-slate-900">{sale.totalAmount} {CURRENCY_SYMBOL}</p>
                    {sale.remainingAmount > 0 && (
                       <span className="text-xs text-red-600 font-medium">مستحق: {sale.remainingAmount} {CURRENCY_SYMBOL}</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-left">
                    <Badge color={sale.remainingAmount > 0 ? 'yellow' : 'green'}>
                      {sale.remainingAmount > 0 ? 'جزئي' : 'مدفوع'}
                    </Badge>
                  </td>
                </tr>
              ))}
              {sales.length === 0 && (
                <tr><td colSpan={5} className="p-8 text-center text-slate-500">لا توجد سجلات مبيعات.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};