import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import type { Order } from '../types';
import { getOrders, updateOrderStatus } from '../api/orders';
import { StatusBadge } from '../components/common/StatusBadge';
import Pagination from '../components/common/Pagination';
import Loading from '../components/common/Loading';
import EmptyState from '../components/common/EmptyState';
import toast from 'react-hot-toast';

const tabs = [
  { key: '', label: '全部' },
  { key: 'pending_payment', label: '待付款' },
  { key: 'paid', label: '待发货' },
  { key: 'shipped', label: '已发货' },
  { key: 'completed', label: '已完成' },
];

export default function MySalesPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [activeTab, setActiveTab] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getOrders({ role: 'seller', status: activeTab || undefined, page, pageSize: 10 });
      setOrders(res.data.data.data);
      setTotal(res.data.data.total);
    } catch { /* handled */ }
    setLoading(false);
  }, [activeTab, page]);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  const handleShip = async (id: number) => {
    try {
      await updateOrderStatus(id, 'shipped');
      toast.success('已确认发货');
      fetchOrders();
    } catch { /* handled */ }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-xl font-bold mb-6">售出订单</h1>
      <div className="flex gap-1 mb-6 bg-white border rounded-lg p-1">
        {tabs.map((t) => (
          <button key={t.key} onClick={() => { setActiveTab(t.key); setPage(1); }}
            className={`px-4 py-1.5 text-sm rounded-md ${activeTab === t.key ? 'bg-blue-600 text-white' : 'hover:bg-gray-50'}`}>
            {t.label}
          </button>
        ))}
      </div>
      {loading ? <Loading /> : orders.length === 0 ? <EmptyState message="暂无售出订单" /> : (
        <div className="space-y-3">
          {orders.map((o) => (
            <div key={o.id} className="bg-white border rounded-lg p-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded bg-gray-100 overflow-hidden shrink-0">
                  {o.product_image ? (
                    <img src={o.product_image} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-300 font-bold">{o.product_title.charAt(0)}</div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <Link to={`/products/${o.product_id}`} className="text-sm font-medium line-clamp-1 hover:text-blue-600">{o.product_title}</Link>
                  <p className="text-xs text-gray-500 mt-1">买家：{o.buyer_name}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{new Date(o.created_at).toLocaleDateString('zh-CN')}</p>
                </div>
                <div className="text-right">
                  <p className="text-red-500 font-bold">¥{o.total_amount.toFixed(2)}</p>
                  <StatusBadge status={o.status} />
                  {o.status === 'paid' && (
                    <button onClick={() => handleShip(o.id)} className="mt-2 text-xs text-blue-600 hover:underline block">确认发货</button>
                  )}
                </div>
              </div>
            </div>
          ))}
          <Pagination page={page} pageSize={10} total={total} onChange={setPage} />
        </div>
      )}
    </div>
  );
}
