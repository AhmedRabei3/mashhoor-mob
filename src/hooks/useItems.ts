import { api } from "@/lib/api";
import type {
  ItemSearchQuery,
  ItemSearchResponse,
  ListingItem,
} from "@/types/items";
import { useCallback, useEffect, useRef, useState } from "react";

type UseItemsResult = {
  items: ListingItem[];
  loading: boolean;
  loadingMore: boolean;
  hasMore: boolean;
  totalCount: number;
  error: string | null;
  fetchItems: (query: ItemSearchQuery, reset?: boolean) => Promise<void>;
  loadMore: () => void;
};

const PAGE_LIMIT = 20;

export function useItems(initialQuery: ItemSearchQuery = {}): UseItemsResult {
  const [items, setItems] = useState<ListingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [totalCount, setTotalCount] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const pageRef = useRef(1);
  const queryRef = useRef<ItemSearchQuery>(initialQuery);

  const buildQueryString = (query: ItemSearchQuery, page: number) => {
    const params = new URLSearchParams();
    params.set("page", String(page));
    params.set("limit", String(PAGE_LIMIT));
    if (query.q) params.set("q", query.q);
    if (query.type) params.set("type", query.type);
    if (query.city) params.set("city", query.city);
    if (query.catName && query.catName !== "All")
      params.set("catName", query.catName);
    if (query.action) params.set("action", query.action);
    if (query.minPrice != null) params.set("minPrice", String(query.minPrice));
    if (query.maxPrice != null) params.set("maxPrice", String(query.maxPrice));
    return `?${params.toString()}`;
  };

  const fetchItems = useCallback(
    async (query: ItemSearchQuery, reset = true) => {
      queryRef.current = query;
      const page = reset ? 1 : pageRef.current;
      if (reset) {
        setLoading(true);
        setItems([]);
        setError(null);
        pageRef.current = 1;
      } else {
        setLoadingMore(true);
      }

      try {
        const res = await api.get<ItemSearchResponse>(
          `/items${buildQueryString(query, page)}`,
        );
        if (res.success) {
          setItems((prev) => (reset ? res.items : [...prev, ...res.items]));
          setTotalCount(res.totalCount);
          setHasMore(res.items.length === PAGE_LIMIT);
          pageRef.current = page + 1;
        }
      } catch {
        setError("Failed to load listings");
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [],
  );

  const loadMore = useCallback(() => {
    if (!loadingMore && hasMore && !loading) {
      fetchItems(queryRef.current, false);
    }
  }, [fetchItems, hasMore, loading, loadingMore]);

  // Initial fetch
  useEffect(() => {
    fetchItems(initialQuery, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return {
    items,
    loading,
    loadingMore,
    hasMore,
    totalCount,
    error,
    fetchItems,
    loadMore,
  };
}
