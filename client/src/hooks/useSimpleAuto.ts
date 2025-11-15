import { useCallback, useState } from "react";
import {
  startAutoEntry,
  stopAutoEntry,
  getAutoStatus,
  markAbsentToday,
  type AutoStatus,
  type StartAutoData,
} from "../services/customerService";

export function useSimpleAuto() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const clearError = useCallback(() => setError(null), []);

  const start = useCallback(async (customerId: string, data: StartAutoData) => {
    setIsLoading(true);
    clearError();
    try {
      const response = await startAutoEntry(customerId, data);
      return response;
    } catch (err: any) {
      const errorMsg = err?.response?.data?.message || "Failed to start auto entry";
      setError(errorMsg);
      throw new Error(errorMsg);
    } finally {
      setIsLoading(false);
    }
  }, [clearError]);

  const stop = useCallback(async (customerId: string) => {
    setIsLoading(true);
    clearError();
    try {
      const response = await stopAutoEntry(customerId);
      return response;
    } catch (err: any) {
      const errorMsg = err?.response?.data?.message || "Failed to stop auto entry";
      setError(errorMsg);
      throw new Error(errorMsg);
    } finally {
      setIsLoading(false);
    }
  }, [clearError]);

  const getStatus = useCallback(async (customerId: string): Promise<AutoStatus> => {
    setIsLoading(true);
    clearError();
    try {
      const status = await getAutoStatus(customerId);
      return status;
    } catch (err: any) {
      const errorMsg = err?.response?.data?.message || "Failed to get auto status";
      setError(errorMsg);
      throw new Error(errorMsg);
    } finally {
      setIsLoading(false);
    }
  }, [clearError]);

  const markAbsent = useCallback(async (customerId: string) => {
    setIsLoading(true);
    clearError();
    try {
      const response = await markAbsentToday(customerId);
      return response;
    } catch (err: any) {
      const errorMsg = err?.response?.data?.message || "Failed to mark absent";
      setError(errorMsg);
      throw new Error(errorMsg);
    } finally {
      setIsLoading(false);
    }
  }, [clearError]);

  return {
    isLoading,
    error,
    clearError,
    start,
    stop,
    getStatus,
    markAbsent,
  };
}