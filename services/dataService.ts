
import { initializeApp } from 'firebase/app';
import { 
  getFirestore, 
  collection, 
  onSnapshot, 
  addDoc, 
  doc, 
  updateDoc, 
  increment,
  query,
  orderBy,
  getDoc,
  enableIndexedDbPersistence
} from 'firebase/firestore';
import { firebaseConfig } from '../firebaseConfig';
import { Part, Transaction, DashboardStats, SaleItem } from '../types';

export const isFirebaseConfigured = () => {
  return firebaseConfig.projectId !== "loyiha-id" && 
         !firebaseConfig.apiKey.includes("BU-YERGA");
};

// Cloud Sync sozlamasini saqlash
const CLOUD_SYNC_KEY = 'cp_cloud_sync_enabled';
export const getCloudSyncStatus = () => {
  const status = localStorage.getItem(CLOUD_SYNC_KEY);
  return status === null ? true : status === 'true'; // Default: yoqilgan
};

export const setCloudSyncStatus = (status: boolean) => {
  localStorage.setItem(CLOUD_SYNC_KEY, String(status));
  window.location.reload(); // Firebase ulanishini yangilash uchun
};

// Firebase initialize
let db: any = null;
if (isFirebaseConfigured() && getCloudSyncStatus()) {
  try {
    const app = initializeApp(firebaseConfig);
    db = getFirestore(app);
    if (typeof window !== 'undefined') {
      enableIndexedDbPersistence(db).catch(() => {});
    }
  } catch (e) {
    console.error("Firebase init xatosi:", e);
  }
}

class DataService {
  private parts: Part[] = [];
  private transactions: Transaction[] = [];
  private partsListeners: ((p: Part[]) => void)[] = [];
  private txsListeners: ((t: Transaction[]) => void)[] = [];

  constructor() {
    this.loadFromLocal();
  }

  private loadFromLocal() {
    const p = localStorage.getItem('cp_parts_v3');
    const t = localStorage.getItem('cp_txs_v3');
    if (p) this.parts = JSON.parse(p);
    if (t) this.transactions = JSON.parse(t);
  }

  private saveToLocal() {
    localStorage.setItem('cp_parts_v3', JSON.stringify(this.parts));
    localStorage.setItem('cp_txs_v3', JSON.stringify(this.transactions));
    this.notifyListeners();
  }

  private notifyListeners() {
    this.partsListeners.forEach(l => l([...this.parts]));
    this.txsListeners.forEach(l => l([...this.transactions]));
  }

  subscribeToData(
    onPartsUpdate: (parts: Part[]) => void, 
    onTransactionsUpdate: (txs: Transaction[]) => void
  ) {
    this.partsListeners.push(onPartsUpdate);
    this.txsListeners.push(onTransactionsUpdate);
    
    onPartsUpdate([...this.parts]);
    onTransactionsUpdate([...this.transactions]);

    if (db && getCloudSyncStatus()) {
      const partsQuery = query(collection(db, 'parts'), orderBy('name'));
      const txsQuery = query(collection(db, 'transactions'), orderBy('date', 'desc'));

      const unsubParts = onSnapshot(partsQuery, (snapshot) => {
        const cloudParts = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Part));
        if (cloudParts.length > 0) {
          this.parts = cloudParts;
          this.saveToLocal();
        }
      });

      const unsubTxs = onSnapshot(txsQuery, (snapshot) => {
        const cloudTxs = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Transaction));
        if (cloudTxs.length > 0) {
          this.transactions = cloudTxs;
          this.saveToLocal();
        }
      });

      return () => { unsubParts(); unsubTxs(); };
    }

    return () => {
      this.partsListeners = this.partsListeners.filter(l => l !== onPartsUpdate);
      this.txsListeners = this.txsListeners.filter(l => l !== onTransactionsUpdate);
    };
  }

  getParts() { return this.parts; }
  getTransactions() { return this.transactions; }

  async addPart(partData: Omit<Part, 'id'>) {
    const id = Math.random().toString(36).substr(2, 9);
    const newPart = { id, ...partData };
    
    this.parts.push(newPart);
    const newTx: Transaction = {
      id: Math.random().toString(36).substr(2, 9),
      partId: id,
      partName: partData.name,
      type: 'INBOUND',
      quantity: partData.quantity,
      pricePerUnit: partData.costPrice,
      totalPrice: partData.quantity * partData.costPrice,
      date: new Date().toISOString()
    };
    this.transactions.unshift(newTx);
    this.saveToLocal();

    if (db && getCloudSyncStatus()) {
      try {
        const docRef = await addDoc(collection(db, 'parts'), partData);
        await addDoc(collection(db, 'transactions'), { ...newTx, partId: docRef.id });
      } catch (e) { console.warn("Cloud sync failed."); }
    }
    return id;
  }

  async restockPart(id: string, qty: number, newCostPrice: number, partName: string, isWarranty?: boolean, warrantyDuration?: string) {
    const part = this.parts.find(p => p.id === id);
    if (part) {
      part.quantity += qty;
      part.costPrice = newCostPrice;
      part.lastAddedDate = new Date().toISOString();
      if (isWarranty !== undefined) part.isWarranty = isWarranty;
      if (warrantyDuration !== undefined) part.warrantyDuration = warrantyDuration;
    }

    const newTx: Transaction = {
      id: Math.random().toString(36).substr(2, 9),
      partId: id,
      partName: partName,
      type: 'INBOUND',
      quantity: qty,
      pricePerUnit: newCostPrice,
      totalPrice: qty * newCostPrice,
      date: new Date().toISOString()
    };
    this.transactions.unshift(newTx);
    this.saveToLocal();

    if (db && getCloudSyncStatus()) {
      try {
        const partRef = doc(db, 'parts', id);
        await updateDoc(partRef, {
          quantity: increment(qty),
          costPrice: newCostPrice,
          lastAddedDate: new Date().toISOString(),
          isWarranty: isWarranty || false,
          warrantyDuration: warrantyDuration || ""
        });
        await addDoc(collection(db, 'transactions'), newTx);
      } catch (e) {}
    }
  }

  async recordBulkSale(saleData: { items: SaleItem[], customerName: string, isDebt: boolean }) {
    const date = new Date().toISOString();
    const saleId = Math.random().toString(36).substr(2, 9);

    for (const item of saleData.items) {
      const part = this.parts.find(p => p.id === item.partId);
      if (part) part.quantity -= item.quantity;

      const newTx: Transaction = {
        id: Math.random().toString(36).substr(2, 9),
        saleId,
        partId: item.partId,
        partName: item.partName,
        type: 'OUTBOUND',
        quantity: item.quantity,
        pricePerUnit: item.pricePerUnit,
        totalPrice: item.totalPrice,
        date,
        customerName: saleData.customerName,
        isDebt: saleData.isDebt,
        isPaid: !saleData.isDebt
      };
      this.transactions.unshift(newTx);

      if (db && getCloudSyncStatus()) {
        try {
          const partRef = doc(db, 'parts', item.partId);
          await updateDoc(partRef, { quantity: increment(-item.quantity) });
          await addDoc(collection(db, 'transactions'), newTx);
        } catch (e) {}
      }
    }
    this.saveToLocal();
  }

  async updatePartPrices(id: string, costPrice: number, salePrice: number) {
    const part = this.parts.find(p => p.id === id);
    if (part) {
      part.costPrice = costPrice;
      part.salePrice = salePrice;
      this.saveToLocal();
    }
    if (db && getCloudSyncStatus()) {
      try {
        const partRef = doc(db, 'parts', id);
        await updateDoc(partRef, { costPrice, salePrice });
      } catch (e) {}
    }
  }

  async recordCustomerPayment(customerName: string, amount: number, transactions: Transaction[]) {
    let remaining = amount;
    this.transactions.forEach(t => {
      if (t.customerName === customerName && t.isDebt && !t.isPaid && remaining > 0) {
        if (t.totalPrice <= remaining) {
          t.isPaid = true;
          t.isDebt = false;
          remaining -= t.totalPrice;
        }
      }
    });
    this.saveToLocal();
  }

  async recordReturn(transactionId: string, status: 'NORMAL' | 'BRAK' | 'WARRANTY') {
    const tx = this.transactions.find(t => t.id === transactionId);
    if (!tx) return;

    if (status !== 'BRAK' && tx.partId) {
      const part = this.parts.find(p => p.id === tx.partId);
      if (part) part.quantity += tx.quantity;
    }

    const returnTx: Transaction = {
      id: Math.random().toString(36).substr(2, 9),
      partId: tx.partId,
      partName: tx.partName,
      type: status === 'BRAK' ? 'BRAK' : 'RETURN',
      quantity: tx.quantity,
      pricePerUnit: tx.pricePerUnit,
      totalPrice: tx.totalPrice,
      date: new Date().toISOString(),
      customerName: tx.customerName,
      status: status
    };
    this.transactions.unshift(returnTx);
    this.saveToLocal();
  }

  calculateStats(parts: Part[], transactions: Transaction[]): DashboardStats {
    const totalStockValue = parts.reduce((sum, p) => sum + (p.quantity * (p.costPrice || 0)), 0);
    const outbound = transactions.filter(t => t.type === 'OUTBOUND' || t.type === 'DEBT_PAYMENT');
    const totalSales = outbound.reduce((sum, t) => sum + (t.totalPrice || 0), 0);
    
    const totalProfit = transactions.filter(t => t.type === 'OUTBOUND').reduce((sum, t) => {
      const part = parts.find(p => p.id === t.partId);
      if (!part) return sum;
      return sum + (t.pricePerUnit - (part.costPrice || 0)) * t.quantity;
    }, 0);

    const totalActiveDebts = transactions
      .filter(t => t.isDebt && !t.isPaid)
      .reduce((sum, t) => sum + (t.totalPrice || 0), 0);

    return { totalStockValue, totalSales, totalProfit, lowStockCount: parts.filter(p => p.quantity <= 3).length, totalActiveDebts };
  }
}

export const dataService = new DataService();
