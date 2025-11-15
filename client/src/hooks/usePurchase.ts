import { useCallback, useEffect } from "react";
import {
  getVendors as getVendorsApi,
  createVendor as createVendorApi,
  updateVendor as updateVendorApi,
  deleteVendor as deleteVendorApi,
  getPurchaseItems as getPurchaseItemsApi,
  createPurchaseItem as createPurchaseItemApi,
  getPurchaseOrders as getPurchaseOrdersApi,
  getPurchaseOrder as getPurchaseOrderApi,
  createPurchaseOrder as createPurchaseOrderApi,
  updatePurchaseOrderStatus as updatePurchaseOrderStatusApi,
  getMonthlyStats as getMonthlyStatsApi,
  getVendorStats as getVendorStatsApi,
  type Vendor,
  type PurchaseItem,
  type PurchaseOrder,

  type CreateVendorData,
  type CreatePurchaseItemData,
  type CreatePurchaseOrderData
} from "../services/purchaseService";
import { usePurchaseStore } from "../stores/purchase";

export function usePurchase() {
  const {
    vendors,
    purchaseItems,
    purchaseOrders,
    monthlyStats,
    vendorStats,
    selectedVendor,
    selectedOrder,
    isLoading,
    error,
    setVendors,
    setPurchaseItems,
    setPurchaseOrders,
    setMonthlyStats,
    setVendorStats,
    setSelectedVendor,
    setSelectedOrder,
    addVendor,
    updateVendor: updateVendorStore,
    removeVendor,
    addPurchaseItem,
    
    addPurchaseOrder,
    updatePurchaseOrder: updatePurchaseOrderStore,

    setLoading,
    setError,
    clearError
  } = usePurchaseStore();

  // Load all vendors
  const fetchVendors = useCallback(async (params?: { vendorType?: string; status?: string }) => {
    setLoading(true);
    clearError();
    try {
      const vendorsData = await getVendorsApi(params);
      setVendors(vendorsData);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to fetch vendors");
    } finally {
      setLoading(false);
    }
  }, [setLoading, clearError, setError, setVendors]);

  // Create new vendor
  const createVendor = useCallback(async (vendorData: CreateVendorData): Promise<Vendor> => {
    setLoading(true);
    clearError();
    try {
      const newVendor = await createVendorApi(vendorData);
      addVendor(newVendor);
      return newVendor;
    } catch (err: any) {
      const errorMsg = err?.response?.data?.message || "Failed to create vendor";
      setError(errorMsg);
      throw new Error(errorMsg);
    } finally {
      setLoading(false);
    }
  }, [setLoading, clearError, setError, addVendor]);

  // Update vendor
  const updateVendor = useCallback(async (id: string, vendorData: Partial<CreateVendorData>): Promise<Vendor> => {
    setLoading(true);
    clearError();
    try {
      const updatedVendor = await updateVendorApi(id, vendorData);
      updateVendorStore(id, updatedVendor);
      return updatedVendor;
    } catch (err: any) {
      const errorMsg = err?.response?.data?.message || "Failed to update vendor";
      setError(errorMsg);
      throw new Error(errorMsg);
    } finally {
      setLoading(false);
    }
  }, [setLoading, clearError, setError, updateVendorStore]);

  // Delete vendor
  const deleteVendor = useCallback(async (id: string): Promise<void> => {
    setLoading(true);
    clearError();
    try {
      await deleteVendorApi(id);
      removeVendor(id);
    } catch (err: any) {
      const errorMsg = err?.response?.data?.message || "Failed to delete vendor";
      setError(errorMsg);
      throw new Error(errorMsg);
    } finally {
      setLoading(false);
    }
  }, [setLoading, clearError, setError, removeVendor]);

  // Load all purchase items
  const fetchPurchaseItems = useCallback(async (params?: { category?: string; status?: string }) => {
    setLoading(true);
    clearError();
    try {
      const itemsData = await getPurchaseItemsApi(params);
      setPurchaseItems(itemsData);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to fetch purchase items");
    } finally {
      setLoading(false);
    }
  }, [setLoading, clearError, setError, setPurchaseItems]);

  // Create new purchase item
  const createPurchaseItem = useCallback(async (itemData: CreatePurchaseItemData): Promise<PurchaseItem> => {
    setLoading(true);
    clearError();
    try {
      const newItem = await createPurchaseItemApi(itemData);
      addPurchaseItem(newItem);
      return newItem;
    } catch (err: any) {
      const errorMsg = err?.response?.data?.message || "Failed to create purchase item";
      setError(errorMsg);
      throw new Error(errorMsg);
    } finally {
      setLoading(false);
    }
  }, [setLoading, clearError, setError, addPurchaseItem]);

  // Load all purchase orders
  const fetchPurchaseOrders = useCallback(async (params?: {
    vendor?: string;
    status?: string;
    from?: string;
    to?: string;
  }) => {
    setLoading(true);
    clearError();
    try {
      const ordersData = await getPurchaseOrdersApi(params);
      setPurchaseOrders(ordersData);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to fetch purchase orders");
    } finally {
      setLoading(false);
    }
  }, [setLoading, clearError, setError, setPurchaseOrders]);

  // Load single purchase order
  const fetchPurchaseOrder = useCallback(async (id: string) => {
    setLoading(true);
    clearError();
    try {
      const order = await getPurchaseOrderApi(id);
      setSelectedOrder(order);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to fetch purchase order");
    } finally {
      setLoading(false);
    }
  }, [setLoading, clearError, setError, setSelectedOrder]);

  // Create new purchase order
  const createPurchaseOrder = useCallback(async (orderData: CreatePurchaseOrderData): Promise<PurchaseOrder> => {
    setLoading(true);
    clearError();
    try {
      const newOrder = await createPurchaseOrderApi(orderData);
      addPurchaseOrder(newOrder);
      return newOrder;
    } catch (err: any) {
      const errorMsg = err?.response?.data?.message || "Failed to create purchase order";
      setError(errorMsg);
      throw new Error(errorMsg);
    } finally {
      setLoading(false);
    }
  }, [setLoading, clearError, setError, addPurchaseOrder]);

  // Update purchase order status
  const updatePurchaseOrderStatus = useCallback(async (id: string, status: string): Promise<PurchaseOrder> => {
    setLoading(true);
    clearError();
    try {
      const updatedOrder = await updatePurchaseOrderStatusApi(id, status);
      updatePurchaseOrderStore(id, updatedOrder);
      return updatedOrder;
    } catch (err: any) {
      const errorMsg = err?.response?.data?.message || "Failed to update purchase order status";
      setError(errorMsg);
      throw new Error(errorMsg);
    } finally {
      setLoading(false);
    }
  }, [setLoading, clearError, setError, updatePurchaseOrderStore]);

  // Load monthly stats
  const fetchMonthlyStats = useCallback(async (params?: { year?: number; month?: number }) => {
    setLoading(true);
    clearError();
    try {
      const stats = await getMonthlyStatsApi(params);
      setMonthlyStats(stats);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to fetch monthly stats");
    } finally {
      setLoading(false);
    }
  }, [setLoading, clearError, setError, setMonthlyStats]);

  // Load vendor stats
  const fetchVendorStats = useCallback(async (params?: { from?: string; to?: string }) => {
    setLoading(true);
    clearError();
    try {
      const stats = await getVendorStatsApi(params);
      setVendorStats(stats);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to fetch vendor stats");
    } finally {
      setLoading(false);
    }
  }, [setLoading, clearError, setError, setVendorStats]);

  // Clear selected vendor
  const clearSelectedVendor = useCallback(() => {
    setSelectedVendor(null);
  }, [setSelectedVendor]);

  // Clear selected order
  const clearSelectedOrder = useCallback(() => {
    setSelectedOrder(null);
  }, [setSelectedOrder]);

  // Load initial data
  useEffect(() => {
    fetchVendors();
    fetchPurchaseItems();
    fetchPurchaseOrders();
    fetchMonthlyStats();
    fetchVendorStats();
  }, [fetchVendors, fetchPurchaseItems, fetchPurchaseOrders, fetchMonthlyStats, fetchVendorStats]);

  return {
    // State
    vendors,
    purchaseItems,
    purchaseOrders,
    monthlyStats,
    vendorStats,
    selectedVendor,
    selectedOrder,
    isLoading,
    error,
    
    // Vendor actions
    fetchVendors,
    createVendor,
    updateVendor,
    deleteVendor,
    
    // Purchase item actions
    fetchPurchaseItems,
    createPurchaseItem,
    
    // Purchase order actions
    fetchPurchaseOrders,
    fetchPurchaseOrder,
    createPurchaseOrder,
    updatePurchaseOrderStatus,
    
    // Statistics actions
    fetchMonthlyStats,
    fetchVendorStats,
    
    // Utility actions
    clearSelectedVendor,
    clearSelectedOrder,
    clearError,
  };
}