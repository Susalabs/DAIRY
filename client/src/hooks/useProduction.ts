import { useCallback, useEffect } from "react";
import {
  getAnimals as getAnimalsApi,
  getAnimal as getAnimalApi,
  createAnimal as createAnimalApi,
  updateAnimal as updateAnimalApi,
  deleteAnimal as deleteAnimalApi,
  getProductionEntries as getProductionEntriesApi,
  addProduction as addProductionApi,
  updateProduction as updateProductionApi,
  getProductionStats as getProductionStatsApi,
  getMonthlySummary as getMonthlySummaryApi,
  type Animal,
  type ProductionEntry,

  type CreateAnimalData,
  type CreateProductionData
} from "../services/productionService";
import { useProductionStore } from "../stores/production";

export function useProduction() {
  const {
    animals,
    productionEntries,
    dailyStats,
    monthlySummary,
    selectedAnimal,
    isLoading,
    error,
    setAnimals,
    setProductionEntries,
    setDailyStats,
    setMonthlySummary,
    setSelectedAnimal,
    addAnimal,
    updateAnimal: updateAnimalStore,
    removeAnimal,
    addProductionEntry,
    updateProductionEntry: updateProductionEntryStore,

    setLoading,
    setError,
    clearError
  } = useProductionStore();

  // Load all animals
  const fetchAnimals = useCallback(async (params?: { type?: 'cow' | 'buffalo'; status?: string }) => {
    setLoading(true);
    clearError();
    try {
      const animalsData = await getAnimalsApi(params);
      setAnimals(animalsData);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to fetch animals");
    } finally {
      setLoading(false);
    }
  }, [setLoading, clearError, setError, setAnimals]);

  // Load single animal
  const fetchAnimal = useCallback(async (id: string) => {
    setLoading(true);
    clearError();
    try {
      const animal = await getAnimalApi(id);
      setSelectedAnimal(animal);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to fetch animal");
    } finally {
      setLoading(false);
    }
  }, [setLoading, clearError, setError, setSelectedAnimal]);

  // Create new animal
  const createAnimal = useCallback(async (animalData: CreateAnimalData): Promise<Animal> => {
    setLoading(true);
    clearError();
    try {
      const newAnimal = await createAnimalApi(animalData);
      addAnimal(newAnimal);
      return newAnimal;
    } catch (err: any) {
      const errorMsg = err?.response?.data?.message || "Failed to create animal";
      setError(errorMsg);
      throw new Error(errorMsg);
    } finally {
      setLoading(false);
    }
  }, [setLoading, clearError, setError, addAnimal]);

  // Update animal
  const updateAnimal = useCallback(async (id: string, animalData: Partial<CreateAnimalData>): Promise<Animal> => {
    setLoading(true);
    clearError();
    try {
      const updatedAnimal = await updateAnimalApi(id, animalData);
      updateAnimalStore(id, updatedAnimal);
      return updatedAnimal;
    } catch (err: any) {
      const errorMsg = err?.response?.data?.message || "Failed to update animal";
      setError(errorMsg);
      throw new Error(errorMsg);
    } finally {
      setLoading(false);
    }
  }, [setLoading, clearError, setError, updateAnimalStore]);

  // Delete animal
  const deleteAnimal = useCallback(async (id: string): Promise<void> => {
    setLoading(true);
    clearError();
    try {
      await deleteAnimalApi(id);
      removeAnimal(id);
    } catch (err: any) {
      const errorMsg = err?.response?.data?.message || "Failed to delete animal";
      setError(errorMsg);
      throw new Error(errorMsg);
    } finally {
      setLoading(false);
    }
  }, [setLoading, clearError, setError, removeAnimal]);

  // Load production entries
  const fetchProductionEntries = useCallback(async (params?: {
    animalId?: string;
    from?: string;
    to?: string;
    type?: 'cow' | 'buffalo';
  }) => {
    setLoading(true);
    clearError();
    try {
      const entries = await getProductionEntriesApi(params);
      setProductionEntries(entries);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to fetch production entries");
    } finally {
      setLoading(false);
    }
  }, [setLoading, clearError, setError, setProductionEntries]);

  // Add production entry
  const addProduction = useCallback(async (productionData: CreateProductionData): Promise<ProductionEntry> => {
    setLoading(true);
    clearError();
    try {
      const newEntry = await addProductionApi(productionData);
      addProductionEntry(newEntry);
      return newEntry;
    } catch (err: any) {
      const errorMsg = err?.response?.data?.message || "Failed to add production entry";
      setError(errorMsg);
      throw new Error(errorMsg);
    } finally {
      setLoading(false);
    }
  }, [setLoading, clearError, setError, addProductionEntry]);

  // Update production entry
  const updateProduction = useCallback(async (id: string, productionData: Partial<CreateProductionData>): Promise<ProductionEntry> => {
    setLoading(true);
    clearError();
    try {
      const updatedEntry = await updateProductionApi(id, productionData);
      updateProductionEntryStore(id, updatedEntry);
      return updatedEntry;
    } catch (err: any) {
      const errorMsg = err?.response?.data?.message || "Failed to update production entry";
      setError(errorMsg);
      throw new Error(errorMsg);
    } finally {
      setLoading(false);
    }
  }, [setLoading, clearError, setError, updateProductionEntryStore]);

  // Load production stats
  const fetchProductionStats = useCallback(async (params?: {
    from?: string;
    to?: string;
    type?: 'cow' | 'buffalo';
  }) => {
    setLoading(true);
    clearError();
    try {
      const stats = await getProductionStatsApi(params);
      setDailyStats(stats);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to fetch production stats");
    } finally {
      setLoading(false);
    }
  }, [setLoading, clearError, setError, setDailyStats]);

  // Load monthly summary
  const fetchMonthlySummary = useCallback(async (params?: {
    year?: number;
    month?: number;
    type?: 'cow' | 'buffalo';
  }) => {
    setLoading(true);
    clearError();
    try {
      const summary = await getMonthlySummaryApi(params);
      setMonthlySummary(summary);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to fetch monthly summary");
    } finally {
      setLoading(false);
    }
  }, [setLoading, clearError, setError, setMonthlySummary]);

  // Clear selected animal
  const clearSelectedAnimal = useCallback(() => {
    setSelectedAnimal(null);
  }, [setSelectedAnimal]);

  // Load animals on mount
  useEffect(() => {
    fetchAnimals();
  }, [fetchAnimals]);

  return {
    // State
    animals,
    productionEntries,
    dailyStats,
    monthlySummary,
    selectedAnimal,
    isLoading,
    error,
    
    // Animal actions
    fetchAnimals,
    fetchAnimal,
    createAnimal,
    updateAnimal,
    deleteAnimal,
    
    // Production actions
    fetchProductionEntries,
    addProduction,
    updateProduction,
    
    // Statistics actions
    fetchProductionStats,
    fetchMonthlySummary,
    
    // Utility actions
    clearSelectedAnimal,
    clearError,
  };
}