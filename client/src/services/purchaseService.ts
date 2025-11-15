import api from "../lib/axios";

export interface Vendor {
  _id: string;
  name: string;
  contactPerson?: string;
  mobile: string;
  address?: string;
  vendorType: 'feed' | 'medicine' | 'equipment' | 'other';
  status: 'active' | 'inactive';
  notes?: string;
  createdAt: string;
}

export interface PurchaseItem {
  _id: string;
  name: string;
  category: 'feed' | 'medicine' | 'equipment' | 'other';
  unit: 'kg' | 'liter' | 'packet' | 'piece' | 'bag';
  description?: string;
  status: 'active' | 'inactive';
  createdAt: string;
}

export interface PurchaseOrderItem {
  _id: string;
  item: PurchaseItem;
  quantity: number;
  unit: string;
  rate: number;
  amount: number;
  notes?: string;
}

export interface PurchaseOrder {
  _id: string;
  orderNumber: string;
  vendor: Vendor;
  orderDate: string;
  deliveryDate?: string;
  status: 'pending' | 'delivered' | 'cancelled';
  totalAmount: number;
  totalQuantity: number;
  notes?: string;
  items?: PurchaseOrderItem[];
  createdAt: string;
}

export interface MonthlyStats {
  period: {
    start: string;
    end: string;
  };
  overall: {
    totalOrders: number;
    totalAmount: number;
    totalQuantity: number;
  };
  categories: Array<{
    _id: string;
    items: Array<{
      name: string;
      unit: string;
      quantity: number;
      amount: number;
      orderCount: number;
    }>;
    categoryTotalQuantity: number;
    categoryTotalAmount: number;
  }>;
}

export interface VendorStats {
  _id: string;
  vendorName: string;
  vendorType: string;
  totalOrders: number;
  totalAmount: number;
  totalQuantity: number;
}

export interface CreateVendorData {
  name: string;
  contactPerson?: string;
  mobile: string;
  address?: string;
  vendorType?: 'feed' | 'medicine' | 'equipment' | 'other';
  status?: 'active' | 'inactive';
  notes?: string;
}

export interface CreatePurchaseItemData {
  name: string;
  category?: 'feed' | 'medicine' | 'equipment' | 'other';
  unit: 'kg' | 'liter' | 'packet' | 'piece' | 'bag';
  description?: string;
  status?: 'active' | 'inactive';
}

export interface CreatePurchaseOrderItemData {
  item: string;
  quantity: number;
  unit: string;
  rate: number;
  notes?: string;
}

export interface CreatePurchaseOrderData {
  vendor: string;
  orderDate: string;
  deliveryDate?: string;
  status?: 'pending' | 'delivered' | 'cancelled';
  notes?: string;
  items: CreatePurchaseOrderItemData[];
}

// Vendor operations
export async function getVendors(params?: {
  vendorType?: string;
  status?: string;
}): Promise<Vendor[]> {
  const { data } = await api.get<Vendor[]>("/purchase/vendors", { params });
  return data || [];
}

export async function createVendor(vendorData: CreateVendorData): Promise<Vendor> {
  const { data } = await api.post<{ vendor: Vendor }>("/purchase/vendors", vendorData);
  return data.vendor;
}

export async function updateVendor(id: string, vendorData: Partial<CreateVendorData>): Promise<Vendor> {
  const { data } = await api.put<{ vendor: Vendor }>(`/purchase/vendors/${id}`, vendorData);
  return data.vendor;
}

export async function deleteVendor(id: string): Promise<void> {
  await api.delete(`/purchase/vendors/${id}`);
}

// Purchase item operations
export async function getPurchaseItems(params?: {
  category?: string;
  status?: string;
}): Promise<PurchaseItem[]> {
  const { data } = await api.get<PurchaseItem[]>("/purchase/items", { params });
  return data || [];
}

export async function createPurchaseItem(itemData: CreatePurchaseItemData): Promise<PurchaseItem> {
  const { data } = await api.post<{ item: PurchaseItem }>("/purchase/items", itemData);
  return data.item;
}

// Purchase order operations
export async function getPurchaseOrders(params?: {
  vendor?: string;
  status?: string;
  from?: string;
  to?: string;
}): Promise<PurchaseOrder[]> {
  const { data } = await api.get<PurchaseOrder[]>("/purchase/orders", { params });
  return data || [];
}

export async function getPurchaseOrder(id: string): Promise<PurchaseOrder> {
  const { data } = await api.get<PurchaseOrder>(`/purchase/orders/${id}`);
  return data;
}

export async function createPurchaseOrder(orderData: CreatePurchaseOrderData): Promise<PurchaseOrder> {
  const { data } = await api.post<{ purchaseOrder: PurchaseOrder }>("/purchase/orders", orderData);
  return data.purchaseOrder;
}

export async function updatePurchaseOrderStatus(id: string, status: string): Promise<PurchaseOrder> {
  const { data } = await api.put<{ order: PurchaseOrder }>(`/purchase/orders/${id}/status`, { status });
  return data.order;
}

// Statistics operations
export async function getMonthlyStats(params?: {
  year?: number;
  month?: number;
}): Promise<MonthlyStats> {
  const { data } = await api.get<MonthlyStats>("/purchase/stats/monthly", { params });
  return data;
}

export async function getVendorStats(params?: {
  from?: string;
  to?: string;
}): Promise<VendorStats[]> {
  const { data } = await api.get<VendorStats[]>("/purchase/stats/vendors", { params });
  return data || [];
}