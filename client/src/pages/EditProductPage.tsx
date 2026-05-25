import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import type { Category } from '../types';
import { getProduct, updateProduct, getCategories } from '../api/products';
import ImageUpload from '../components/common/ImageUpload';
import Loading from '../components/common/Loading';
import toast from 'react-hot-toast';

export default function EditProductPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [form, setForm] = useState({
    title: '', description: '', price: '', original_price: '',
    category_id: '', condition: 'good', images: [] as string[],
  });

  useEffect(() => {
    getCategories().then((res) => setCategories(res.data.data)).catch(() => {});
    if (!id) return;
    getProduct(parseInt(id))
      .then((res) => {
        const p = res.data.data;
        setForm({
          title: p.title, description: p.description,
          price: String(p.price), original_price: p.original_price ? String(p.original_price) : '',
          category_id: p.category_id ? String(p.category_id) : '',
          condition: p.condition, images: p.images || [],
        });
      })
      .catch(() => navigate('/'))
      .finally(() => setFetching(false));
  }, [id]);

  const update = (key: string, value: string | string[]) => setForm({ ...form, [key]: value });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.price) { toast.error('请填写标题和价格'); return; }
    setLoading(true);
    try {
      await updateProduct(parseInt(id!), {
        title: form.title, description: form.description,
        price: parseFloat(form.price),
        original_price: form.original_price ? parseFloat(form.original_price) : undefined,
        category_id: form.category_id ? parseInt(form.category_id) : undefined,
        condition: form.condition, images: form.images,
      });
      toast.success('更新成功');
      navigate('/my-products');
    } catch { /* handled */ }
    setLoading(false);
  };

  if (fetching) return <Loading />;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-xl font-bold mb-6">编辑商品</h1>
      <form onSubmit={handleSubmit} className="bg-white border rounded-lg p-6 space-y-5">
        <div>
          <label className="block text-sm font-medium mb-1">标题 *</label>
          <input type="text" value={form.title} onChange={(e) => update('title', e.target.value)} className="input-field" maxLength={100} />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">描述</label>
          <textarea value={form.description} onChange={(e) => update('description', e.target.value)} className="input-field h-28 resize-none" maxLength={2000} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">价格 (元) *</label>
            <input type="number" step="0.01" value={form.price} onChange={(e) => update('price', e.target.value)} className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">原价 (元)</label>
            <input type="number" step="0.01" value={form.original_price} onChange={(e) => update('original_price', e.target.value)} className="input-field" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">分类</label>
            <select value={form.category_id} onChange={(e) => update('category_id', e.target.value)} className="input-field">
              <option value="">请选择分类</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">成色</label>
            <select value={form.condition} onChange={(e) => update('condition', e.target.value)} className="input-field">
              <option value="like_new">几乎全新</option>
              <option value="good">良好</option>
              <option value="fair">一般</option>
              <option value="used">使用痕迹</option>
            </select>
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">商品图片</label>
          <ImageUpload images={form.images} onChange={(v) => update('images', v)} />
        </div>
        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? '保存中...' : '保存修改'}
        </button>
      </form>
    </div>
  );
}
