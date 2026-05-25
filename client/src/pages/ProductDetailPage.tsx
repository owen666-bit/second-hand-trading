import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { FiShoppingCart, FiEye } from 'react-icons/fi';
import type { Product } from '../types';
import { getProduct } from '../api/products';
import { addToCart } from '../api/cart';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { ConditionBadge, StatusBadge } from '../components/common/StatusBadge';
import Loading from '../components/common/Loading';
import toast from 'react-hot-toast';

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { refreshCartCount } = useCart();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    if (!id) return;
    getProduct(parseInt(id))
      .then((res) => setProduct(res.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  const handleAddToCart = async () => {
    if (!user) { navigate('/login'); return; }
    if (!product) return;
    setAdding(true);
    try {
      await addToCart(product.id, quantity);
      refreshCartCount();
      toast.success('已添加到购物车');
    } catch { /* handled in interceptor */ }
    setAdding(false);
  };

  const handleBuyNow = async () => {
    if (!user) { navigate('/login'); return; }
    if (!product) return;
    try {
      await addToCart(product.id, quantity);
      refreshCartCount();
      navigate('/cart');
    } catch { /* handled */ }
  };

  if (loading) return <Loading />;
  if (!product) return <div className="text-center py-20 text-gray-500">商品不存在</div>;

  const images = product.images?.length > 0 ? product.images : [];
  const isOwner = user?.id === product.seller_id;

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <div className="bg-white rounded-lg border p-6">
        <div className="grid md:grid-cols-2 gap-8">
          {/* Image gallery */}
          <div>
            <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden mb-3">
              {images[selectedImage] ? (
                <img src={images[selectedImage]} alt="" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-300 text-6xl font-bold">
                  {product.title.charAt(0)}
                </div>
              )}
            </div>
            {images.length > 1 && (
              <div className="flex gap-2">
                {images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setSelectedImage(i)}
                    className={`w-16 h-16 rounded border-2 overflow-hidden ${i === selectedImage ? 'border-blue-600' : 'border-gray-200'}`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <StatusBadge status={product.status} />
              <ConditionBadge condition={product.condition} />
            </div>
            <h1 className="text-xl font-bold mb-3">{product.title}</h1>
            <div className="flex items-baseline gap-3 mb-4">
              <span className="text-3xl font-bold text-red-500">¥{product.price.toFixed(2)}</span>
              {product.original_price && product.original_price > product.price && (
                <span className="text-gray-400 line-through">¥{product.original_price.toFixed(2)}</span>
              )}
            </div>

            <div className="border-t border-b py-4 space-y-2 mb-4">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <span>卖家：</span>
                <span className="font-medium">{product.seller_name}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <FiEye size={14} />
                <span>{product.view_count} 次浏览</span>
              </div>
              <div className="text-sm text-gray-600">
                <span>发布时间：</span>
                <span>{new Date(product.created_at).toLocaleDateString('zh-CN')}</span>
              </div>
            </div>

            <div className="mb-6">
              <h2 className="text-sm font-medium mb-2">商品描述</h2>
              <p className="text-sm text-gray-600 whitespace-pre-wrap leading-relaxed">{product.description || '暂无描述'}</p>
            </div>

            {product.status === 'active' && !isOwner && (
              <div className="flex items-center gap-4">
                <div className="flex items-center border rounded-lg">
                  <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="px-3 py-2 text-gray-500 hover:bg-gray-50">-</button>
                  <span className="px-4 py-2 font-medium">{quantity}</span>
                  <button onClick={() => setQuantity(quantity + 1)} className="px-3 py-2 text-gray-500 hover:bg-gray-50">+</button>
                </div>
                <button onClick={handleAddToCart} disabled={adding} className="btn-secondary flex items-center gap-2">
                  <FiShoppingCart />加入购物车
                </button>
                <button onClick={handleBuyNow} className="btn-primary">立即购买</button>
              </div>
            )}

            {isOwner && (
              <div className="flex gap-3">
                <Link to={`/edit-product/${product.id}`} className="btn-secondary">编辑商品</Link>
              </div>
            )}

            {product.status !== 'active' && !isOwner && (
              <p className="text-gray-500">该商品{product.status === 'sold' ? '已售出' : '已下架'}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
