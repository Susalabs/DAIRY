import { create } from "zustand";
import type { Customer } from "../services/customerService";

interface CustomerState {
  customers: Customer[];
  selectedCustomer: Customer | null;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  setCustomers: (customers: Customer[]) => void;
  setSelectedCustomer: (customer: Customer | null) => void;
  addCustomer: (customer: Customer) => void;
  updateCustomer: (id: string, customer: Partial<Customer>) => void;
  removeCustomer: (id: string) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearError: () => void;
}

export const useCustomerStore = create<CustomerState>((set, get) => ({
  customers: [],
  selectedCustomer: null,
  isLoading: false,
  error: null,

  setCustomers: (customers) => set({ customers }),

  setSelectedCustomer: (customer) => set({ selectedCustomer: customer }),

  addCustomer: (customer) => {
    const { customers } = get();
    set({ customers: [...customers, customer] });
  },

  updateCustomer: (id, updatedCustomer) => {
    const { customers } = get();
    set({
      customers: customers.map(customer =>
        customer._id === id ? { ...customer, ...updatedCustomer } : customer
      )
    });
  },

  removeCustomer: (id) => {
    const { customers } = get();
    set({
      customers: customers.filter(customer => customer._id !== id)
    });
  },

  setLoading: (loading) => set({ isLoading: loading }),

  setError: (error) => set({ error }),

  clearError: () => set({ error: null }),
}));