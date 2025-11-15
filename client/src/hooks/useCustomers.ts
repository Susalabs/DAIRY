import { useCallback, useEffect } from "react";
import {
  getCustomers as getCustomersApi,
  getCustomer as getCustomerApi,
  createCustomer as createCustomerApi,
  updateCustomer as updateCustomerApi,
  deleteCustomer as deleteCustomerApi,
  toggleCustomerStatus as toggleCustomerStatusApi,
  type Customer,
  type CreateCustomerData,
  type UpdateCustomerData
} from "../services/customerService";
import { useCustomerStore } from "../stores/customer";

export function useCustomers() {
  const {
    customers,
    selectedCustomer,
    isLoading,
    error,
    setCustomers,
    setSelectedCustomer,
    addCustomer,
    updateCustomer: updateCustomerStore,
    removeCustomer,
    setLoading,
    setError,
    clearError
  } = useCustomerStore();

  // Load all customers
  const fetchCustomers = useCallback(async () => {
    setLoading(true);
    clearError();
    try {
      const customersData = await getCustomersApi();
      setCustomers(customersData);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to fetch customers");
    } finally {
      setLoading(false);
    }
  }, [setLoading, clearError, setError, setCustomers]);

  // Load single customer
  const fetchCustomer = useCallback(async (id: string) => {
    setLoading(true);
    clearError();
    try {
      const customer = await getCustomerApi(id);
      setSelectedCustomer(customer);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to fetch customer");
    } finally {
      setLoading(false);
    }
  }, [setLoading, clearError, setError, setSelectedCustomer]);

  // Create new customer
  const createCustomer = useCallback(async (customerData: CreateCustomerData): Promise<Customer> => {
    setLoading(true);
    clearError();
    try {
      const newCustomer = await createCustomerApi(customerData);
      addCustomer(newCustomer);
      return newCustomer;
    } catch (err: any) {
      const errorMsg = err?.response?.data?.message || "Failed to create customer";
      setError(errorMsg);
      throw new Error(errorMsg);
    } finally {
      setLoading(false);
    }
  }, [setLoading, clearError, setError, addCustomer]);

  // Update customer
  const updateCustomer = useCallback(async (id: string, customerData: UpdateCustomerData): Promise<Customer> => {
    setLoading(true);
    clearError();
    try {
      const updatedCustomer = await updateCustomerApi(id, customerData);
      updateCustomerStore(id, updatedCustomer);
      return updatedCustomer;
    } catch (err: any) {
      const errorMsg = err?.response?.data?.message || "Failed to update customer";
      setError(errorMsg);
      throw new Error(errorMsg);
    } finally {
      setLoading(false);
    }
  }, [setLoading, clearError, setError, updateCustomerStore]);

  // Delete customer
  const deleteCustomer = useCallback(async (id: string): Promise<void> => {
    setLoading(true);
    clearError();
    try {
      await deleteCustomerApi(id);
      removeCustomer(id);
    } catch (err: any) {
      const errorMsg = err?.response?.data?.message || "Failed to delete customer";
      setError(errorMsg);
      throw new Error(errorMsg);
    } finally {
      setLoading(false);
    }
  }, [setLoading, clearError, setError, removeCustomer]);

  // Toggle customer status
  const toggleCustomerStatus = useCallback(async (id: string, active: boolean): Promise<Customer> => {
    setLoading(true);
    clearError();
    try {
      const updatedCustomer = await toggleCustomerStatusApi(id, active);
      updateCustomerStore(id, updatedCustomer);
      return updatedCustomer;
    } catch (err: any) {
      const errorMsg = err?.response?.data?.message || "Failed to update customer status";
      setError(errorMsg);
      throw new Error(errorMsg);
    } finally {
      setLoading(false);
    }
  }, [setLoading, clearError, setError, updateCustomerStore]);

  // Clear selected customer
  const clearSelectedCustomer = useCallback(() => {
    setSelectedCustomer(null);
  }, [setSelectedCustomer]);

  // Load customers on mount
  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  return {
    // State
    customers,
    selectedCustomer,
    isLoading,
    error,
    
    // Actions
    fetchCustomers,
    fetchCustomer,
    createCustomer,
    updateCustomer,
    deleteCustomer,
    toggleCustomerStatus,
    clearSelectedCustomer,
    clearError,
  };
}