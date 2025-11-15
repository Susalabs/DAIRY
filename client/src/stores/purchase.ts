import { create } from "zustand";
import type { 
  Vendor, 
  PurchaseItem, 
  PurchaseOrder, 
  MonthlyStats, 
  VendorStats 
} from "../services/purchaseService";

interface PurchaseState {
  vendors: Vendor[];
  purchaseItems: PurchaseItem[];
  purchaseOrders: PurchaseOrder[];
  monthlyStats: MonthlyStats | null;
  vendorStats: VendorStats[];
  selectedVendor: Vendor | null;
  selectedOrder: PurchaseOrder | null;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  setVendors: (vendors: Vendor[]) => void;
  setPurchaseItems: (items: PurchaseItem[]) => void;
  setPurchaseOrders: (orders: PurchaseOrder[]) => void;
  setMonthlyStats: (stats: MonthlyStats | null) => void;
  setVendorStats: (stats: VendorStats[]) => void;
  setSelectedVendor: (vendor: Vendor | null) => void;
  setSelectedOrder: (order: PurchaseOrder | null) => void;
  addVendor: (vendor: Vendor) => void;
  updateVendor: (id: string, vendor: Partial<Vendor>) => void;
  removeVendor: (id: string) => void;
  addPurchaseItem: (item: PurchaseItem) => void;
  updatePurchaseItem: (id: string, item: Partial<PurchaseItem>) => void;
  removePurchaseItem: (id: string) => void;
  addPurchaseOrder: (order: PurchaseOrder) => void;
  updatePurchaseOrder: (id: string, order: Partial<PurchaseOrder>) => void;
  removePurchaseOrder: (id: string) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearError: () => void;
}

export const usePurchaseStore = create<PurchaseState>((set, get) => ({
  vendors: [],
  purchaseItems: [],
  purchaseOrders: [],
  monthlyStats: null,
  vendorStats: [],
  selectedVendor: null,
  selectedOrder: null,
  isLoading: false,
  error: null,

  setVendors: (vendors) => set({ vendors }),

  setPurchaseItems: (purchaseItems) => set({ purchaseItems }),

  setPurchaseOrders: (purchaseOrders) => set({ purchaseOrders }),

  setMonthlyStats: (monthlyStats) => set({ monthlyStats }),

  setVendorStats: (vendorStats) => set({ vendorStats }),

  setSelectedVendor: (selectedVendor) => set({ selectedVendor }),

  setSelectedOrder: (selectedOrder) => set({ selectedOrder }),

  addVendor: (vendor) => {
    const { vendors } = get();
    set({ vendors: [...vendors, vendor] });
  },

  updateVendor: (id, updatedVendor) => {
    const { vendors } = get();
    set({
      vendors: vendors.map(vendor =>
        vendor._id === id ? { ...vendor, ...updatedVendor } : vendor
      )
    });
  },

  removeVendor: (id) => {
    const { vendors } = get();
    set({
      vendors: vendors.filter(vendor => vendor._id !== id)
    });
  },

  addPurchaseItem: (item) => {
    const { purchaseItems } = get();
    set({ purchaseItems: [...purchaseItems, item] });
  },

  updatePurchaseItem: (id, updatedItem) => {
    const { purchaseItems } = get();
    set({
      purchaseItems: purchaseItems.map(item =>
        item._id === id ? { ...item, ...updatedItem } : item
      )
    });
  },

  removePurchaseItem: (id) => {
    const { purchaseItems } = get();
    set({
      purchaseItems: purchaseItems.filter(item => item._id !== id)
    });
  },

  addPurchaseOrder: (order) => {
    const { purchaseOrders } = get();
    set({ purchaseOrders: [...purchaseOrders, order] });
  },

  updatePurchaseOrder: (id, updatedOrder) => {
    const { purchaseOrders } = get();
    set({
      purchaseOrders: purchaseOrders.map(order =>
        order._id === id ? { ...order, ...updatedOrder } : order
      )
    });
  },

  removePurchaseOrder: (id) => {
    const { purchaseOrders } = get();
    set({
      purchaseOrders: purchaseOrders.filter(order => order._id !== id)
    });
  },

  setLoading: (isLoading) => set({ isLoading }),

  setError: (error) => set({ error }),

  clearError: () => set({ error: null }),
}));