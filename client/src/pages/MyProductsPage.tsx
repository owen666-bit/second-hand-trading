import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import type { Product } from '../types';
import { getMyProducts, updateProductStatus } from '../api/products';
import { StatusBadge } from '../components/common/StatusBadge';
import Pagination from '../components/common/Pagination';
import Loading from '../components/common/Loading';
import EmptyState from '../components/common/EmptyState';
import toast from 'react-hot-toast';

export default function MyProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getMyProducts(page, 12);
      setProducts(res.data.data.data);
      setTotal(res.data.data.total);
    } catch { /* handled */ }
    setLoading(false);
  }, [page]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const handleToggleStatus = async (p: Product) => {
    const newStatus = p.status === 'active' ? 'delisted' : 'active';
    try {
      await updateProductStatus(p.id, newStatus);
      toast.success(newStatus === 'active' ? '已上架' : '已下架');
      fetchProducts();
    } catch { /* handled */ }
  };

  if (loading) return <Loading />;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold">我的商品</h1>
        <Link to="/publish" className="btn-primary text-sm">发布新商品</Link>
      </div>
      {products.length === 0 ? (
        <EmptyState message="还没有发布过商品" />
      ) : (
        <>
          <div className="bg-white border rounded-lg overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50 text-left text-sm text-gray-500">
                <tr>
                  <th className="px-4 py-3">商品</th>
                  <th className="px-4 py-3">价格</th>
                  <th className="px-4 py-3">状态</th>
                  <th className="px-4 py-3">浏览量</th>
                  <th className="px-4 py-3">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {products.map((p) => (
                  <tr key={p.id} className="text-sm">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded bg-gray-100 overflow-hidden shrink-0">
                          {p.images?.[0] ? (
                            <img src={p.images[0]} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-300 font-bold">{p.title.charAt(0)}</div>
                          )}
                        </div>
                        <span className="line-clamp-1">{p.title}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-red-500 font-medium">¥{p.price.toFixed(2)}</td>
                    <td className="px-4 py-3"><StatusBadge status={p.status} /></td>
                    <td className="px-4 py-3 text-gray-500">{p.view_count}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <Link to={`/edit-product/${p.id}`} className="text-blue-600 hover:underline text-xs">编辑</Link>
                        {p.status !== 'sold' && (
                          <button onClick={() => handleToggleStatus(p)} className="text-xs text-gray-500 hover:underline">
                            {p.status === 'active' ? '下架' : '上架'}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={page} pageSize={12} total={total} onChange={setPage} />
        </>
      )}
    </div>
  );
}
