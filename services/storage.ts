
import { User, Product, Sale, Customer, Expense, DashboardStats, Purchase, AttendanceRecord, ProductCategory, CancelledSale, SaleItem, LensDetails } from '../types';
import { MOCK_PRODUCTS, MOCK_CUSTOMERS } from '../constants';

const KEYS = {
  USERS: 'optics_users',
  PRODUCTS: 'optics_products',
  SALES: 'optics_sales',
  CANCELLED_SALES: 'optics_cancelled_sales',
  CUSTOMERS: 'optics_customers',
  EXPENSES: 'optics_expenses',
  PURCHASES: 'optics_purchases',
  SESSION: 'optics_session',
  ATTENDANCE: 'optics_attendance'
};

export class StorageService {
  static getCurrentUser(): User | null {
    const json = localStorage.getItem(KEYS.SESSION);
    return json ? JSON.parse(json) : null;
  }

  static setCurrentUser(user: User): void {
    localStorage.setItem(KEYS.SESSION, JSON.stringify(user));
  }

  static logout(): void {
    localStorage.removeItem(KEYS.SESSION);
  }

  static login(userCode: string, pass: string): User | null {
    const users: User[] = this.getUsersRaw();
    const found = users.find(u => u.userCode === userCode && u.password === pass);
    if (found) {
      const { password, ...safeUser } = found;
      return safeUser as User;
    }
    return null;
  }

  private static get<T>(key: string): T[] {
    const json = localStorage.getItem(key);
    return json ? JSON.parse(json) : [];
  }

  private static set<T>(key: string, data: T[]): void {
    localStorage.setItem(key, JSON.stringify(data));
  }

  // --- Backup & Restore ---
  static exportData(): string {
    const backup: Record<string, any> = {};
    Object.values(KEYS).forEach(key => {
      const val = localStorage.getItem(key);
      if (val) backup[key] = JSON.parse(val);
    });
    return JSON.stringify(backup, null, 2);
  }

  static importData(jsonData: string): boolean {
    try {
      const data = JSON.parse(jsonData);
      if (typeof data !== 'object') return false;
      Object.values(KEYS).forEach(key => {
        if (key !== KEYS.SESSION) localStorage.removeItem(key);
      });
      Object.entries(data).forEach(([key, value]) => {
        if (Object.values(KEYS).includes(key)) {
          localStorage.setItem(key, JSON.stringify(value));
        }
      });
      return true;
    } catch (e) {
      console.error("Import failed", e);
      return false;
    }
  }

  static clearAllData(): void {
    Object.values(KEYS).forEach(key => {
      if (key !== KEYS.SESSION) localStorage.removeItem(key);
    });
    window.location.reload();
  }

  // --- User Management ---
  private static getUsersRaw(): User[] {
    return this.get<User>(KEYS.USERS);
  }

  static getUsers(): User[] {
    return this.getUsersRaw().map(({ password, ...user }) => user as User);
  }

  static saveUser(user: User): void {
    const users = this.getUsersRaw();
    const index = users.findIndex(u => u.id === user.id);
    if (index >= 0) {
      const existing = users[index];
      users[index] = { 
        ...existing, 
        ...user, 
        password: user.password || existing.password 
      };
    } else {
      users.push(user);
    }
    this.set(KEYS.USERS, users);
  }

  static deleteUser(id: string): void {
    const users = this.getUsersRaw().filter(u => u.id !== id);
    this.set(KEYS.USERS, users);
  }

  // --- Attendance Methods (Multi-Session Support) ---
  static getTodayAttendanceRecords(userId: string): AttendanceRecord[] {
    const today = new Date().toISOString().split('T')[0];
    const records = this.get<AttendanceRecord>(KEYS.ATTENDANCE);
    return records.filter(r => r.userId === userId && r.date === today);
  }

  static getAttendanceByUserId(userId: string): AttendanceRecord[] {
    const records = this.get<AttendanceRecord>(KEYS.ATTENDANCE);
    return records.filter(r => r.userId === userId).sort((a,b) => b.date.localeCompare(a.date) || (b.checkIn || '').localeCompare(a.checkIn || ''));
  }

  static checkIn(user: User): AttendanceRecord {
    const today = new Date().toISOString().split('T')[0];
    const records = this.get<AttendanceRecord>(KEYS.ATTENDANCE);
    const newRecord: AttendanceRecord = {
      id: Math.random().toString(36).substr(2, 9),
      userId: user.id,
      userName: user.name,
      date: today,
      checkIn: new Date().toISOString(),
      checkOut: null
    };
    records.push(newRecord);
    this.set(KEYS.ATTENDANCE, records);
    return newRecord;
  }

  static checkOutLatest(userId: string): boolean {
    const today = new Date().toISOString().split('T')[0];
    const records = this.get<AttendanceRecord>(KEYS.ATTENDANCE);
    const openRecordIndex = records.slice().reverse().findIndex(r => r.userId === userId && r.date === today && r.checkOut === null);
    
    if (openRecordIndex >= 0) {
      const actualIndex = records.length - 1 - openRecordIndex;
      records[actualIndex].checkOut = new Date().toISOString();
      this.set(KEYS.ATTENDANCE, records);
      return true;
    }
    return false;
  }

  static getAllAttendance(): AttendanceRecord[] {
    return this.get<AttendanceRecord>(KEYS.ATTENDANCE).sort((a,b) => b.date.localeCompare(a.date));
  }

  // --- Products ---
  static getProducts(): Product[] {
    return this.get<Product>(KEYS.PRODUCTS);
  }

  static saveProduct(product: Product): void {
    const products = this.getProducts();
    const index = products.findIndex(p => p.code === product.code);
    if (index >= 0) { products[index] = product; } else { products.push(product); }
    this.set(KEYS.PRODUCTS, products);
  }

  static deleteProduct(code: string): void {
    const products = this.getProducts().filter(p => p.code !== code);
    this.set(KEYS.PRODUCTS, products);
  }

  // --- Sales ---
  static getSales(): Sale[] {
    return this.get<Sale>(KEYS.SALES).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  static getCancelledSales(): CancelledSale[] {
    return this.get<CancelledSale>(KEYS.CANCELLED_SALES).sort((a, b) => new Date(b.cancelledAt).getTime() - new Date(a.cancelledAt).getTime());
  }

  static addSale(sale: Sale): void {
    const sales = this.getSales();
    sales.unshift(sale); 
    this.set(KEYS.SALES, sales);
    this.updateStockForSale(sale, 'deduct');
  }

  static cancelSale(id: string, reason: string): void {
    const sales = this.getSales();
    const sale = sales.find(s => s.id === id);
    if (sale) {
      const cancelledSales = this.getCancelledSales();
      const cancelled: CancelledSale = {
        ...sale,
        status: 'cancelled',
        cancellationReason: reason,
        cancelledAt: new Date().toISOString()
      };
      cancelledSales.unshift(cancelled);
      this.set(KEYS.CANCELLED_SALES, cancelledSales);
      this.updateStockForSale(sale, 'add');
      this.set(KEYS.SALES, sales.filter(s => s.id !== id));
    }
  }

  static deleteSale(id: string): void {
    const sales = this.getSales();
    const sale = sales.find(s => s.id === id);
    if (sale) {
      this.updateStockForSale(sale, 'add');
      this.set(KEYS.SALES, sales.filter(s => s.id !== id));
    }
  }

  static updateSale(updatedSale: Sale): void {
    const sales = this.getSales();
    const oldSale = sales.find(s => s.id === updatedSale.id);
    if (oldSale) {
      this.updateStockForSale(oldSale, 'add');
      const index = sales.findIndex(s => s.id === updatedSale.id);
      sales[index] = updatedSale;
      this.set(KEYS.SALES, sales);
      this.updateStockForSale(updatedSale, 'deduct');
    }
  }

  static updateSalePayment(saleId: string, paidAmount: number): void {
    const sales = this.getSales();
    const index = sales.findIndex(s => s.id === saleId);
    if (index >= 0) {
      const sale = sales[index];
      sale.paidAmount = paidAmount;
      sale.remainingAmount = Math.max(0, sale.totalAmount - paidAmount);
      sales[index] = sale;
      this.set(KEYS.SALES, sales);
    }
  }

  private static updateStockForSale(sale: Sale, mode: 'add' | 'deduct'): void {
    const products = this.getProducts();
    sale.items.forEach(item => {
      const prodIndex = products.findIndex(p => p.code === item.productCode);
      if (prodIndex >= 0) {
        if (mode === 'add') {
          products[prodIndex].stock += item.quantity;
        } else {
          products[prodIndex].stock = Math.max(0, products[prodIndex].stock - item.quantity);
        }
      }
    });
    this.set(KEYS.PRODUCTS, products);
  }

  // --- Purchases ---
  static getPurchases(): Purchase[] {
    return this.get<Purchase>(KEYS.PURCHASES).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  static addPurchase(purchase: Purchase): void {
    const purchases = this.getPurchases();
    purchases.unshift(purchase);
    this.set(KEYS.PURCHASES, purchases);
    this.updateStockForPurchase(purchase, 'add');
  }

  static updatePurchase(updatedPurchase: Purchase): void {
    const purchases = this.getPurchases();
    const oldP = purchases.find(p => p.id === updatedPurchase.id);
    if (oldP) {
      this.updateStockForPurchase(oldP, 'deduct');
      const index = purchases.findIndex(p => p.id === updatedPurchase.id);
      purchases[index] = updatedPurchase;
      this.set(KEYS.PURCHASES, purchases);
      this.updateStockForPurchase(updatedPurchase, 'add');
    }
  }

  static deletePurchase(id: string): void {
    const purchases = this.getPurchases();
    const p = purchases.find(x => x.id === id);
    if (p) {
      this.updateStockForPurchase(p, 'deduct');
      this.set(KEYS.PURCHASES, purchases.filter(x => x.id !== id));
    }
  }

  private static updateStockForPurchase(purchase: Purchase, mode: 'add' | 'deduct'): void {
    const products = this.getProducts();
    purchase.items.forEach(item => {
      const idx = products.findIndex(p => p.code === item.productCode);
      if (idx >= 0) {
        if (mode === 'add') {
          products[idx].stock += item.quantity;
          products[idx].purchasePrice = item.purchasePrice;
        } else {
          products[idx].stock = Math.max(0, products[idx].stock - item.quantity);
        }
      }
    });
    this.set(KEYS.PRODUCTS, products);
  }

  // --- Expenses ---
  static getExpenses(): Expense[] { return this.get<Expense>(KEYS.EXPENSES).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()); }
  static addExpense(expense: Expense): void { const expenses = this.getExpenses(); expenses.unshift(expense); this.set(KEYS.EXPENSES, expenses); }
  static updateExpense(updated: Expense): void {
    const expenses = this.getExpenses();
    const idx = expenses.findIndex(e => e.id === updated.id);
    if (idx >= 0) { expenses[idx] = updated; this.set(KEYS.EXPENSES, expenses); }
  }
  static deleteExpense(id: string): void { this.set(KEYS.EXPENSES, this.getExpenses().filter(e => e.id !== id)); }

  // --- Customers ---
  static getCustomers(): Customer[] { return this.get<Customer>(KEYS.CUSTOMERS); }
  static saveCustomer(customer: Customer): void {
    const customers = this.getCustomers();
    const index = customers.findIndex(c => c.phone === customer.phone);
    if (index >= 0) { customers[index] = { ...customers[index], ...customer }; } else { customers.push(customer); }
    this.set(KEYS.CUSTOMERS, customers);
  }
  static deleteCustomer(id: string): void { this.set(KEYS.CUSTOMERS, this.getCustomers().filter(c => c.id !== id)); }

  static getStats(): DashboardStats {
    const sales = this.getSales();
    const expenses = this.getExpenses();
    const purchases = this.getPurchases();
    const products = this.getProducts();
    const totalSales = sales.reduce((sum, s) => sum + s.totalAmount, 0);
    const opExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
    const purchaseExpenses = purchases.reduce((sum, p) => sum + p.totalAmount, 0);
    const totalExpenses = opExpenses + purchaseExpenses;
    const netProfit = totalSales - totalExpenses; 
    const lowStockCount = products.filter(p => p.stock < 5).length;
    return { totalSales, totalExpenses, netProfit, totalOrders: sales.length, lowStockCount };
  }

  static seedDatabase(): void {
    // 1. Users
    if (!localStorage.getItem(KEYS.USERS)) {
      this.set(KEYS.USERS, [
        { id: '1', userCode: 'admin', password: '123', name: 'مدير المحل', role: 'admin' },
        { id: '2', userCode: 'user1', password: '123', name: 'أحمد محمد (موظف)', role: 'user' },
        { id: '3', userCode: 'user2', password: '123', name: 'سارة علي (موظفة)', role: 'user' },
        { id: '4', userCode: 'user3', password: '123', name: 'خالد محمود (موظف)', role: 'user' }
      ]);
    }
    
    // 2. Products
    if (!localStorage.getItem(KEYS.PRODUCTS)) { this.set(KEYS.PRODUCTS, MOCK_PRODUCTS); }
    
    // 3. Customers
    if (!localStorage.getItem(KEYS.CUSTOMERS)) { this.set(KEYS.CUSTOMERS, MOCK_CUSTOMERS); }

    const users = this.getUsersRaw();
    const products = MOCK_PRODUCTS;
    const customers = MOCK_CUSTOMERS;

    // Helper to generate random prescription
    const getRandomPrescriptionValue = () => {
        const val = (Math.random() * 4 - 2).toFixed(2);
        return parseFloat(val) >= 0 ? `+${val}` : `${val}`;
    };

    // 4. Historical Sales (60 Days)
    if (!localStorage.getItem(KEYS.SALES)) {
      const sales: Sale[] = [];
      for (let i = 60; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        
        // Random number of sales per day (1 to 5)
        const dailyCount = Math.floor(Math.random() * 5) + 1;
        for (let j = 0; j < dailyCount; j++) {
          const customer = customers[Math.floor(Math.random() * customers.length)];
          const itemsCount = Math.floor(Math.random() * 3) + 1;
          const items: SaleItem[] = [];
          let total = 0;
          
          for (let k = 0; k < itemsCount; k++) {
            const product = products[Math.floor(Math.random() * products.length)];
            const qty = Math.floor(Math.random() * 2) + 1;
            const lineTotal = product.sellingPrice * qty;
            
            const item: SaleItem = {
              id: Math.random().toString(36).substr(2, 9),
              productCode: product.code,
              description: product.description,
              quantity: qty,
              unitPrice: product.sellingPrice,
              total: lineTotal,
              isFrame: product.category === ProductCategory.GLASSES
            };

            // Occasionally add prescription for glasses/frames
            if (item.isFrame && Math.random() > 0.4) {
                const lensPrice = Math.floor(Math.random() * 400) + 150;
                item.total += lensPrice;
                item.linkedLensDetails = {
                    od: { sph: getRandomPrescriptionValue(), cyl: getRandomPrescriptionValue(), axis: Math.floor(Math.random() * 180).toString() },
                    os: { sph: getRandomPrescriptionValue(), cyl: getRandomPrescriptionValue(), axis: Math.floor(Math.random() * 180).toString() },
                    pd: (Math.floor(Math.random() * 10) + 60).toString(),
                    lensType: Math.random() > 0.5 ? 'Distance' : 'Reading',
                    price: lensPrice
                };
            }

            items.push(item);
            total += item.total;
          }
          
          sales.push({
            id: (Date.now() - (i * 86400000) - (j * 1000)).toString().slice(-8),
            date: date.toISOString(),
            customerId: customer.id,
            customerName: customer.name,
            customerPhone: customer.phone,
            paymentMethod: 'cash',
            totalAmount: total,
            paidAmount: total,
            remainingAmount: 0,
            items: items,
            status: 'completed'
          });
        }
      }
      this.set(KEYS.SALES, sales.sort((a,b) => b.date.localeCompare(a.date)));
    }

    // 5. Attendance (60 Days for all users)
    if (!localStorage.getItem(KEYS.ATTENDANCE)) {
      const attendance: AttendanceRecord[] = [];
      for (let i = 60; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];
        
        // Skip most Fridays
        if (date.getDay() === 5 && Math.random() > 0.2) continue;

        users.forEach(user => {
          // 85% chance of being present
          if (Math.random() > 0.15) {
            const checkIn = new Date(date);
            checkIn.setHours(Math.floor(Math.random() * 2) + 8, Math.floor(Math.random() * 60), 0);
            
            const checkOut = new Date(date);
            checkOut.setHours(Math.floor(Math.random() * 2) + 16, Math.floor(Math.random() * 60), 0);

            attendance.push({
              id: Math.random().toString(36).substr(2, 9),
              userId: user.id,
              userName: user.name,
              date: dateStr,
              checkIn: checkIn.toISOString(),
              checkOut: checkOut.toISOString()
            });
          }
        });
      }
      this.set(KEYS.ATTENDANCE, attendance);
    }
  }

  static getSalesByCustomer(phone: string): Sale[] {
    return this.getSales().filter(s => s.customerPhone === phone);
  }
}
