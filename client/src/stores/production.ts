import { create } from "zustand";
import type { Animal, ProductionEntry, DailyStats, MonthlySummary } from "../services/productionService";

interface ProductionState {
  animals: Animal[];
  productionEntries: ProductionEntry[];
  dailyStats: DailyStats[];
  monthlySummary: MonthlySummary[];
  selectedAnimal: Animal | null;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  setAnimals: (animals: Animal[]) => void;
  setProductionEntries: (entries: ProductionEntry[]) => void;
  setDailyStats: (stats: DailyStats[]) => void;
  setMonthlySummary: (summary: MonthlySummary[]) => void;
  setSelectedAnimal: (animal: Animal | null) => void;
  addAnimal: (animal: Animal) => void;
  updateAnimal: (id: string, animal: Partial<Animal>) => void;
  removeAnimal: (id: string) => void;
  addProductionEntry: (entry: ProductionEntry) => void;
  updateProductionEntry: (id: string, entry: Partial<ProductionEntry>) => void;
  removeProductionEntry: (id: string) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearError: () => void;
}

export const useProductionStore = create<ProductionState>((set, get) => ({
  animals: [],
  productionEntries: [],
  dailyStats: [],
  monthlySummary: [],
  selectedAnimal: null,
  isLoading: false,
  error: null,

  setAnimals: (animals) => set({ animals }),

  setProductionEntries: (productionEntries) => set({ productionEntries }),

  setDailyStats: (dailyStats) => set({ dailyStats }),

  setMonthlySummary: (monthlySummary) => set({ monthlySummary }),

  setSelectedAnimal: (selectedAnimal) => set({ selectedAnimal }),

  addAnimal: (animal) => {
    const { animals } = get();
    set({ animals: [...animals, animal] });
  },

  updateAnimal: (id, updatedAnimal) => {
    const { animals } = get();
    set({
      animals: animals.map(animal =>
        animal._id === id ? { ...animal, ...updatedAnimal } : animal
      )
    });
  },

  removeAnimal: (id) => {
    const { animals } = get();
    set({
      animals: animals.filter(animal => animal._id !== id)
    });
  },

  addProductionEntry: (entry) => {
    const { productionEntries } = get();
    set({ productionEntries: [...productionEntries, entry] });
  },

  updateProductionEntry: (id, updatedEntry) => {
    const { productionEntries } = get();
    set({
      productionEntries: productionEntries.map(entry =>
        entry._id === id ? { ...entry, ...updatedEntry } : entry
      )
    });
  },

  removeProductionEntry: (id) => {
    const { productionEntries } = get();
    set({
      productionEntries: productionEntries.filter(entry => entry._id !== id)
    });
  },

  setLoading: (isLoading) => set({ isLoading }),

  setError: (error) => set({ error }),

  clearError: () => set({ error: null }),
}));