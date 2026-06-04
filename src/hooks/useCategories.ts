import { api } from "@/lib/api";
import type { ItemType } from "@/types/items";
import { useCallback, useEffect, useState } from "react";

type CategoryRecord = {
  id: string;
  name: string;
  icon: string | null;
  type: ItemType;
};

type CategoriesResponse = {
  success: boolean;
  data: CategoryRecord[];
};

type UseCategoriesResult = {
  categories: CategoryRecord[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
};

export function useCategories(
  type: ItemType | "ALL",
  isArabic: boolean,
): UseCategoriesResult {
  const [categories, setCategories] = useState<CategoryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCategories = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get<CategoriesResponse>(
        `/categories?type=${type}&withItemsOnly=true`,
        { "Accept-Language": isArabic ? "ar" : "en" },
      );
      if (res.success) {
        setCategories(res.data ?? []);
      } else {
        setCategories([]);
      }
    } catch {
      setError("Failed to load categories");
      setCategories([]);
    } finally {
      setLoading(false);
    }
  }, [isArabic, type]);

  useEffect(() => {
    void fetchCategories();
  }, [fetchCategories]);

  return {
    categories,
    loading,
    error,
    refresh: fetchCategories,
  };
}
