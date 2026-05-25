import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { Product } from '../types';
import { getProducts } from '../api/products';
import ProductCard from '../components/product/ProductCard';
import ProductFilter from '../components/product/ProductFilter';
import Pagination from '../components/common/Pagination';
import Loading from '../components/common/Loading';
import EmptyState from '../components/common/EmptyState';

export default function ProductListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  const filters = {
    keyword: searchParams.get('keyword') || undefined,
    category_id: searchParams.get('category_id') || undefined,
    condition: searchParams.get('condition') || undefined,
    min_price: searchParams.get('min_price') || undefined,
    max_price: searchParams.get('max_price') || undefined,
    sort: searchParams.get('sort') || 'newest',
  };
  const page = parseInt(searchParams.get('page') || '1');

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getProducts({ ...filters, page, pageSize: 12 });
      setProducts(res.data.data.data);
      setTotal(res.data.data.total);
    } catch { /* handled */ }
    setLoading(false);
  }, [searchParams.toString()]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleFilterChange = (newValues: Record<string, string | undefined>) => {
    const params = new URLSearchParams();
    for (const [key, val] of Object.entries(newValues)) {
      if (val) params.set(key, val);
    }
    params.set('page', '1');
    setSearchParams(params);
  };

  const handlePageChange = (p: number) => {
    const params = new URLSearchParams(searchParams);
    params.set('page', String(p));
    setSearchParams(params);
    window.scrollTo(0, 0);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <h1 className="text-xl font-bold mb-6">浏览商品</h1>
      <div className="flex gap-6">
        <aside className="hidden md:block w-56 shrink-0">
          <ProductFilter values={filters} onChange={handleFilterChange} />
        </aside>
        <div className="flex-1 min-w-0">
          {loading ? (
            <Loading />
          ) : products.length === 0 ? (
            <EmptyState message="未找到相关商品" />
          ) : (
            <>
              <p className="text-sm text-gray-500 mb-4">共 {total} 件商品</p>
              <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {products.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
              <Pagination page={page} pageSize={12} total={total} onChange={handlePageChange} />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
