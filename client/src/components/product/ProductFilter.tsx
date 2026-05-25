import { useState, useEffect } from 'react';
import type { Category } from '../../types';
import { getCategories } from '../../api/products';

interface FilterValues {
  keyword?: string;
  category_id?: string;
  condition?: string;
  min_price?: string;
  max_price?: string;
  sort?: string;
}

interface Props {
  values: FilterValues;
  onChange: (values: Record<string, string | undefined>) => void;
}

const conditions = [
  { value: '', label: '全部' },
  { value: 'like_new', label: '几乎全新' },
  { value: 'good', label: '良好' },
  { value: 'fair', label: '一般' },
  { value: 'used', label: '使用痕迹' },
];

const sorts = [
  { value: 'newest', label: '最新发布' },
  { value: 'price_asc', label: '价格从低到高' },
  { value: 'price_desc', label: '价格从高到低' },
  { value: 'popular', label: '最热门' },
];

export default function ProductFilter({ values, onChange }: Props) {
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    getCategories().then((res) => setCategories(res.data.data)).catch(() => {});
  }, []);

  const update = (key: string, value: string) => {
    onChange({ ...values, [key]: value || undefined } as Record<string, string | undefined>);
  };

  return (
    <div className="bg-white border rounded-lg p-4 space-y-5">
      <div>
        <label className="text-sm font-medium text-gray-700 block mb-2">商品分类</label>
        <select
          value={values.category_id || ''}
          onChange={(e) => update('category_id', e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">全部分类</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="text-sm font-medium text-gray-700 block mb-2">成色</label>
        <div className="space-y-1">
          {conditions.map((c) => (
            <label key={c.value} className="flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="radio"
                name="condition"
                value={c.value}
                checked={(values.condition || '') === c.value}
                onChange={(e) => update('condition', e.target.value)}
                className="text-blue-600"
              />
              {c.label}
            </label>
          ))}
        </div>
      </div>

      <div>
        <label className="text-sm font-medium text-gray-700 block mb-2">价格区间</label>
        <div className="flex items-center gap-2">
          <input
            type="number"
            placeholder="最低"
            value={values.min_price || ''}
            onChange={(e) => update('min_price', e.target.value)}
            className="w-full px-2 py-1.5 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <span className="text-gray-400">-</span>
          <input
            type="number"
            placeholder="最高"
            value={values.max_price || ''}
            onChange={(e) => update('max_price', e.target.value)}
            className="w-full px-2 py-1.5 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      <div>
        <label className="text-sm font-medium text-gray-700 block mb-2">排序方式</label>
        <select
          value={values.sort || 'newest'}
          onChange={(e) => update('sort', e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {sorts.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>
      </div>

      <button
        onClick={() => onChange({ sort: 'newest' })}
        className="w-full py-2 text-sm text-gray-500 border rounded-lg hover:bg-gray-50"
      >
        重置筛选
      </button>
    </div>
  );
}
