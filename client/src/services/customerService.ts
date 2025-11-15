import api from "../lib/axios";

export interface Customer {
  _id: string;
  name: string;
  mobile: string;
  houseNo?: string;
  address?: string;
  active: boolean;
  createdAt: string;
}

export interface CreateCustomerData {
  name: string;
  mobile: string;
  houseNo?: string;
  address?: string;
}

export interface UpdateCustomerData extends Partial<CreateCustomerData> {
  active?: boolean;
}

export interface AutoStatus {
  autoEnabled: boolean;
  morningLitres: number;
  eveningLitres: number;
  ratePerLitre: number;
  lastEntryDate?: string;
}

export interface StartAutoData {
  morningLitres: number;
  eveningLitres: number;
  ratePerLitre: number;
}

export interface DailyEntry {
  date: string;
  morningLitres: number;
  eveningLitres: number;
  totalLitres: number;
  ratePerLitre: number;
  amount: number;
  absent: boolean;
}

export interface CalendarData {
  autoEnabled: boolean;
  autoSettings?: {
    morningLitres: number;
    eveningLitres: number;
    ratePerLitre: number;
  };
  dailyEntries: DailyEntry[];
  monthlyStats: {
    totalLitres: number;
    totalAmount: number;
    presentDays: number;
    absentDays: number;
    totalDays: number;
  };
}

export interface MonthlyReport {
  key: string;
  month: string;
  year: number;
  monthNum: number;
  totalDays: number;
  totalLitres: number;
  totalAmount: number;
  ratePerLitre: number;
}

export interface ReportsData {
  message: string;
  autoEnabled: boolean;
  autoSettings?: {
    morningLitres: number;
    eveningLitres: number;
    ratePerLitre: number;
  };
  monthlyReports: MonthlyReport[];
  yearlyTotals: {
    totalLitres: number;
    totalAmount: number;
    totalMonths: number;
  };
  totalReports: number;
}

export async function getCustomers(): Promise<Customer[]> {
  const { data } = await api.get<Customer[]>("/customers");
  return data || [];
}

export async function getCustomer(id: string): Promise<Customer> {
  const { data } = await api.get<Customer>(`/customers/${id}`);
  return data;
}

export async function createCustomer(customerData: CreateCustomerData): Promise<Customer> {
  const { data } = await api.post<{ customer: Customer }>("/customers", customerData);
  return data.customer;
}

export async function updateCustomer(id: string, customerData: UpdateCustomerData): Promise<Customer> {
  const { data } = await api.put<Customer>(`/customers/${id}`, customerData);
  return data;
}

export async function deleteCustomer(id: string): Promise<void> {
  await api.delete(`/customers/${id}`);
}

export async function toggleCustomerStatus(id: string, active: boolean): Promise<Customer> {
  const { data } = await api.patch<Customer>(`/customers/${id}/status`, { active });
  return data;
}

// Simple auto entry operations
export async function startAutoEntry(customerId: string, data: StartAutoData): Promise<any> {
  const { data: response } = await api.post(`/customers/${customerId}/auto/start`, data);
  return response;
}

export async function stopAutoEntry(customerId: string): Promise<any> {
  const { data: response } = await api.post(`/customers/${customerId}/auto/stop`);
  return response;
}

export async function getAutoStatus(customerId: string): Promise<AutoStatus> {
  const { data } = await api.get(`/customers/${customerId}/auto/status`);
  return data;
}

export async function markAbsentToday(customerId: string): Promise<any> {
  const { data: response } = await api.post(`/customers/${customerId}/auto/absent`);
  return response;
}

export async function getCalendarData(customerId: string, year: number, month: number): Promise<CalendarData> {
  const { data } = await api.get(`/customers/${customerId}/auto/calendar`, {
    params: { year, month }
  });
  return data;
}

export async function getMonthlyReports(customerId: string, year?: number): Promise<ReportsData> {
  const { data } = await api.get(`/customers/${customerId}/auto/reports`, {
    params: year ? { year } : {}
  });
  return data;
}
