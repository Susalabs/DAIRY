import api from "../lib/axios";

export interface Animal {
  _id: string;
  name: string;
  type: 'cow' | 'buffalo';
  tagNumber: string;
  breed?: string;
  age?: number;
  purchaseDate?: string;
  status: 'active' | 'sold' | 'deceased' | 'inactive';
  notes?: string;
  createdAt: string;
}

export interface ProductionEntry {
  _id: string;
  animal: Animal;
  date: string;
  morningLitres: number;
  eveningLitres: number;
  totalLitres: number;
  absent: boolean;
  notes?: string;
  createdAt: string;
}

export interface DailyStats {
  _id: string; // date
  dailyTotal: number;
  animals: Array<{
    type: 'cow' | 'buffalo';
    morning: number;
    evening: number;
    total: number;
    count: number;
  }>;
}

export interface MonthlySummary {
  type: 'cow' | 'buffalo';
  totalMorning: number;
  totalEvening: number;
  totalLitres: number;
  animalCount: number;
}

export interface CreateAnimalData {
  name: string;
  type: 'cow' | 'buffalo';
  tagNumber: string;
  breed?: string;
  age?: number;
  purchaseDate?: string;
  status?: 'active' | 'sold' | 'deceased' | 'inactive';
  notes?: string;
}

export interface CreateProductionData {
  animalId: string;
  date: string;
  morningLitres?: number;
  eveningLitres?: number;
  absent?: boolean;
  notes?: string;
}

// Animal CRUD operations
export async function getAnimals(params?: {
  type?: 'cow' | 'buffalo';
  status?: string;
}): Promise<Animal[]> {
  const { data } = await api.get<Animal[]>("/production/animals", { params });
  return data || [];
}

export async function getAnimal(id: string): Promise<Animal> {
  const { data } = await api.get<Animal>(`/production/animals/${id}`);
  return data;
}

export async function createAnimal(animalData: CreateAnimalData): Promise<Animal> {
  const { data } = await api.post<{ animal: Animal }>("/production/animals", animalData);
  return data.animal;
}

export async function updateAnimal(id: string, animalData: Partial<CreateAnimalData>): Promise<Animal> {
  const { data } = await api.put<{ animal: Animal }>(`/production/animals/${id}`, animalData);
  return data.animal;
}

export async function deleteAnimal(id: string): Promise<void> {
  await api.delete(`/production/animals/${id}`);
}

// Production entry operations
export async function getProductionEntries(params?: {
  animalId?: string;
  from?: string;
  to?: string;
  type?: 'cow' | 'buffalo';
}): Promise<ProductionEntry[]> {
  const { data } = await api.get<ProductionEntry[]>("/production/entries", { params });
  return data || [];
}

export async function addProduction(productionData: CreateProductionData): Promise<ProductionEntry> {
  const { data } = await api.post<{ production: ProductionEntry }>("/production/entries", productionData);
  return data.production;
}

export async function updateProduction(id: string, productionData: Partial<CreateProductionData>): Promise<ProductionEntry> {
  const { data } = await api.put<{ production: ProductionEntry }>(`/production/entries/${id}`, productionData);
  return data.production;
}

// Statistics operations
export async function getProductionStats(params?: {
  from?: string;
  to?: string;
  type?: 'cow' | 'buffalo';
}): Promise<DailyStats[]> {
  const { data } = await api.get<DailyStats[]>("/production/stats", { params });
  return data || [];
}

export async function getMonthlySummary(params?: {
  year?: number;
  month?: number;
  type?: 'cow' | 'buffalo';
}): Promise<MonthlySummary[]> {
  const { data } = await api.get<MonthlySummary[]>("/production/summary/monthly", { params });
  return data || [];
}