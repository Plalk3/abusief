
import { GoogleGenAI } from "@google/genai";
import { StorageService } from "./storage";

// Helper to format currency
const formatMoney = (amount: number) => `${amount.toFixed(2)} ج.م`;

export class GeminiService {
  private modelId = 'gemini-3-flash-preview';

  isAvailable(): boolean {
    return !!process.env.API_KEY;
  }

  async askAssistant(userQuery: string): Promise<string> {
    if (!process.env.API_KEY) return "خدمة الذكاء الاصطناعي غير متوفرة. يرجى التحقق من مفتاح API.";

    // 1. Gather Context
    const sales = StorageService.getSales();
    const products = StorageService.getProducts();
    const stats = StorageService.getStats();

    // 2. Summarize Data for Context Window (preventing token overflow)
    // We only take the last 20 sales and top 20 products for brevity in this demo
    const recentSales = sales.slice(0, 20).map(s => ({
      date: s.date.split('T')[0],
      total: s.totalAmount,
      items: s.items.map(i => `${i.description} (x${i.quantity})`).join(', ')
    }));

    // Fix: Using 'stock' property instead of non-existent stockDrawer/stockStock/stockStand
    const lowStockItems = products
      .filter(p => p.stock < 5)
      .map(p => `${p.description} (متبقي: ${p.stock})`);

    const contextData = {
      financials: {
        totalRevenue: formatMoney(stats.totalSales),
        netProfit: formatMoney(stats.netProfit),
        expenseTotal: formatMoney(stats.totalExpenses)
      },
      lowStockWarnings: lowStockItems,
      recentTransactions: recentSales,
      inventoryCount: products.length
    };

    const systemPrompt = `
      You are the "Smart Manager" for an Optical Shop in an Arabic speaking region.
      You have access to the current store data below.
      
      DATA CONTEXT:
      ${JSON.stringify(contextData, null, 2)}

      RULES:
      1. Answer the user's question based ONLY on the data provided.
      2. If the data is not available, say "لا تتوفر لدي هذه المعلومات."
      3. Be concise, professional, and helpful.
      4. If asked about "best selling", infer from recentTransactions.
      5. If asked about "restocking", list items from lowStockWarnings.
      6. IMPORTANT: ALWAYS respond in Arabic.
      
      User Question: ${userQuery}
    `;

    try {
      // Initialize right before call to ensure latest API key access
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: this.modelId,
        contents: systemPrompt,
      });

      // Correctly extract text via property access (not a function call)
      return response.text || "لم أتمكن من إنشاء استجابة.";
    } catch (error) {
      console.error("Gemini API Error:", error);
      return "عذراً، حدث خطأ أثناء معالجة طلبك.";
    }
  }
}

export const geminiService = new GeminiService();
