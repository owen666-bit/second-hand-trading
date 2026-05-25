import { Link } from 'react-router-dom';
import type { Product } from '../../types';
import { ConditionBadge } from '../common/StatusBadge';

export default function ProductCard({ product }: { product: Product }) {
  const firstImage = product.images?.[0] || null;

  return (
    <Link
      to={`/products/${product.id}`}
      className="bg-white rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow border"
    >
      <div className="aspect-square bg-gray-100 relative">
        {firstImage ? (
          <img src={firstImage} alt={product.title} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-300 text-4xl font-bold">
            {product.title.charAt(0)}
          </div>
        )}
        {product.status !== 'active' && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <span className="text-white font-bold text-lg">{product.status === 'sold' ? '已售出' : '已下架'}</span>
          </div>
        )}
      </div>
      <div className="p-3">
        <h3 className="text-sm font-medium line-clamp-2 mb-1 h-10">{product.title}</h3>
        <div className="flex items-center gap-2 mb-2">
          <span className="text-red-500 font-bold text-base">¥{product.price.toFixed(2)}</span>
          {product.original_price && product.original_price > product.price && (
            <span className="text-gray-400 text-xs line-through">¥{product.original_price.toFixed(2)}</span>
          )}
        </div>
        <div className="flex items-center justify-between">
          <ConditionBadge condition={product.condition} />
          <span className="text-xs text-gray-400">{product.view_count} 次浏览</span>
        </div>
        <div className="mt-2 flex items-center gap-1.5 text-xs text-gray-500">
          <div className="w-5 h-5 rounded-full bg-gray-200 overflow-hidden">
            {product.seller_avatar ? (
              <img src={product.seller_avatar} alt="" className="w-full h-full object-cover" />
            ) : null}
          </div>
          <span>{product.seller_name}</span>
        </div>
      </div>
    </Link>
  );
}
