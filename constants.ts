
import { ProductCategory, Product } from './types';

export const APP_NAME = "مدير البصريات";
export const CURRENCY_SYMBOL = "ج.م";

export const CATEGORY_LABELS: Record<ProductCategory, string> = {
  [ProductCategory.GLASSES]: "إطارات / نظارات",
  [ProductCategory.LENSES]: "عدسات طبية",
  [ProductCategory.ACCESSORY]: "إكسسوارات",
  [ProductCategory.CONTACT_LENS]: "عدسات لاصقة"
};

export const DEFAULT_LENS_PRESCRIPTION = {
  sph: '',
  cyl: '',
  axis: '',
  add: ''
};

export const PAYMENT_METHODS = [
  { value: 'cash', label: 'نقدي' },
  { value: 'card', label: 'بطاقة ائتمان/بنكية' },
  { value: 'transfer', label: 'تحويل بنكي' }
];

export const EXPENSE_TEMPLATES = [
  "إيجار محل",
  "إيجار ورشة",
  "مرتب",
  "كوميشن",
  "مياه ورشة",
  "مياه محل",
  "كهرباء ورشة",
  "كهرباء محل",
  "جرابات نظارات",
  "حافظات نظارات",
  "مناديل نظارات",
  "شنط نظارات",
  "محلول عدسات",
  "اكسسوار صيانة نظارات",
  "شحن موبايل",
  "مستلزمات نظافة",
  "عدسات ( بون علاء )",
  "جمعية عمر",
  "عمر",
  "عبد الله أبوسيف",
  "خالد مراد"
];

export const MOCK_PRODUCTS: Product[] = [
  { code: "ST-01", description: "استند الشمس", category: ProductCategory.GLASSES, purchasePrice: 200, sellingPrice: 400, stock: 15 },
  { code: "ST-02", description: "استند التركي", category: ProductCategory.GLASSES, purchasePrice: 220, sellingPrice: 450, stock: 12 },
  { code: "ST-03", description: "استند الفاشون الباغ", category: ProductCategory.GLASSES, purchasePrice: 170, sellingPrice: 350, stock: 10 },
  { code: "ST-04", description: "استند الماسك", category: ProductCategory.GLASSES, purchasePrice: 170, sellingPrice: 350, stock: 8 },
  { code: "ST-05", description: "استند الرملس", category: ProductCategory.GLASSES, purchasePrice: 100, sellingPrice: 200, stock: 20 },
  { code: "ST-06", description: "استند اطفال متوسط", category: ProductCategory.GLASSES, purchasePrice: 70, sellingPrice: 150, stock: 25 },
  { code: "ST-07", description: "استند اطفال غالي", category: ProductCategory.GLASSES, purchasePrice: 120, sellingPrice: 250, stock: 18 },
  { code: "ST-08", description: "استند فاشون معدن", category: ProductCategory.GLASSES, purchasePrice: 170, sellingPrice: 350, stock: 15 },
  { code: "ST-09", description: "استند باغ", category: ProductCategory.GLASSES, purchasePrice: 170, sellingPrice: 350, stock: 12 },
  { code: "DR-01", description: "درج شمس", category: ProductCategory.GLASSES, purchasePrice: 200, sellingPrice: 400, stock: 30 },
  { code: "DR-02", description: "درج عرض من غير ركلامه", category: ProductCategory.GLASSES, purchasePrice: 60, sellingPrice: 125, stock: 40 },
  { code: "DR-03", description: "درج عرض باغ", category: ProductCategory.GLASSES, purchasePrice: 80, sellingPrice: 175, stock: 35 },
  { code: "DR-04", description: "درج كلاسيك", category: ProductCategory.GLASSES, purchasePrice: 100, sellingPrice: 200, stock: 50 },
  { code: "DR-05", description: "درج مكتب قراءة مغناطيس", category: ProductCategory.GLASSES, purchasePrice: 120, sellingPrice: 250, stock: 22 },
  { code: "DR-06", description: "درج مكتب باغ شفاف", category: ProductCategory.GLASSES, purchasePrice: 170, sellingPrice: 350, stock: 15 },
  { code: "DR-07", description: "درج مكتب كوري", category: ProductCategory.GLASSES, purchasePrice: 170, sellingPrice: 350, stock: 10 },
  { code: "DR-08", description: "درج مكتب", category: ProductCategory.GLASSES, purchasePrice: 250, sellingPrice: 500, stock: 8 },
  { code: "SK-01", description: "استوك فاشون", category: ProductCategory.GLASSES, purchasePrice: 170, sellingPrice: 350, stock: 60 },
  { code: "SK-02", description: "استوك فاشون كلاب ماستر", category: ProductCategory.GLASSES, purchasePrice: 170, sellingPrice: 350, stock: 45 },
  { code: "SK-03", description: "استوك معدن ماسك", category: ProductCategory.GLASSES, purchasePrice: 170, sellingPrice: 350, stock: 30 },
  { code: "SK-04", description: "استوك اطفال غالي", category: ProductCategory.GLASSES, purchasePrice: 120, sellingPrice: 250, stock: 25 },
  { code: "SK-05", description: "استوك معدن كلاسيك", category: ProductCategory.GLASSES, purchasePrice: 100, sellingPrice: 200, stock: 40 },
  { code: "SK-06", description: "استوك شمس", category: ProductCategory.GLASSES, purchasePrice: 200, sellingPrice: 400, stock: 50 },
  { code: "SK-07", description: "استوك ماسكات شمس", category: ProductCategory.GLASSES, purchasePrice: 250, sellingPrice: 500, stock: 20 },
  { code: "SK-08", description: "استوك اطفال متوسط", category: ProductCategory.GLASSES, purchasePrice: 70, sellingPrice: 150, stock: 45 },
  { code: "ACC-01", description: "بخاخ تنظيف نظارات", category: ProductCategory.ACCESSORY, purchasePrice: 15, sellingPrice: 40, stock: 100 }
];

export const MOCK_CUSTOMERS = [
  { id: "1", name: "أحمد محمد", phone: "01001234567" },
  { id: "2", name: "سارة علي", phone: "01123456789" },
  { id: "3", name: "خالد محمود", phone: "01234567890" },
  { id: "4", name: "ليلى حسن", phone: "01555667788" },
  { id: "5", name: "ياسر إبراهيم", phone: "01011223344" }
];
