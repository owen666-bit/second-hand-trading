import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import type { Product } from '../types';
import { getHotProducts } from '../api/products';
import ProductCard from '../components/product/ProductCard';
import Loading from '../components/common/Loading';

export default function HomePage() {
  const [hotProducts, setHotProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getHotProducts()
      .then((res) => setHotProducts(res.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      {/* Hero */}
      <div className="bg-gradient-to-r from-blue-500 to-blue-700 text-white">
        <div className="max-w-7xl mx-auto px-4 py-16 text-center">
          <h1 className="text-3xl md:text-4xl font-bold mb-3">校园二手交易平台</h1>
          <p className="text-blue-100 text-lg mb-6">让你的闲置物品找到新主人</p>
          <div className="flex justify-center gap-4">
            <Link to="/products" className="bg-white text-blue-600 px-6 py-2.5 rounded-lg font-medium hover:bg-blue-50 transition">
              浏览商品
            </Link>
            <Link to="/publish" className="border-2 border-white text-white px-6 py-2.5 rounded-lg font-medium hover:bg-white/10 transition">
              发布商品
            </Link>
          </div>
        </div>
      </div>

      {/* Hot products */}
      <div className="max-w-7xl mx-auto px-4 py-10">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold">热门商品</h2>
          <Link to="/products?sort=popular" className="text-sm text-blue-600 hover:underline">查看更多</Link>
        </div>
        {loading ? (
          <Loading />
        ) : hotProducts.length === 0 ? (
          <p className="text-center text-gray-400 py-10">暂无商品，快去发布第一个吧！</p>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {hotProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
