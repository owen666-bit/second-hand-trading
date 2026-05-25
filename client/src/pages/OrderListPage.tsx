import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import type { Order } from '../types';
import { getOrders } from '../api/orders';
import { StatusBadge } from '../components/common/StatusBadge';
import Pagination from '../components/common/Pagination';
import Loading from '../components/common/Loading';
import EmptyState from '../components/common/EmptyState';

const tabs = [
  { key: '', label: '全部' },
  { key: 'pending_payment', label: '待付款' },
  { key: 'paid', label: '待发货' },
  { key: 'shipped', label: '待收货' },
  { key: 'completed', label: '已完成' },
];

export default function OrderListPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [activeTab, setActiveTab] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getOrders({ role: 'buyer', status: activeTab || undefined, page, pageSize: 10 });
      setOrders(res.data.data.data);
      setTotal(res.data.data.total);
    } catch { /* handled */ }
    setLoading(false);
  }, [activeTab, page]);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-xl font-bold mb-6">我的订单</h1>
      <div className="flex gap-1 mb-6 bg-white border rounded-lg p-1">
        {tabs.map((t) => (
          <button key={t.key} onClick={() => { setActiveTab(t.key); setPage(1); }}
            className={`px-4 py-1.5 text-sm rounded-md ${activeTab === t.key ? 'bg-blue-600 text-white' : 'hover:bg-gray-50'}`}>
            {t.label}
          </button>
        ))}
      </div>
      {loading ? <Loading /> : orders.length === 0 ? <EmptyState message="暂无订单" /> : (
        <div className="space-y-3">
          {orders.map((o) => (
            <Link key={o.id} to={`/orders/${o.id}`} className="block bg-white border rounded-lg p-4 hover:shadow-sm transition">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded bg-gray-100 overflow-hidden shrink-0">
                  {o.product_image ? (
                    <img src={o.product_image} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-300 font-bold">{o.product_title.charAt(0)}</div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium line-clamp-1">{o.product_title}</p>
                  <p className="text-xs text-gray-500 mt-1">卖家：{o.seller_name}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{new Date(o.created_at).toLocaleDateString('zh-CN')}</p>
                </div>
                <div className="text-right">
                  <p className="text-red-500 font-bold">¥{o.total_amount.toFixed(2)}</p>
                  <StatusBadge status={o.status} />
                </div>
              </div>
            </Link>
          ))}
          <Pagination page={page} pageSize={10} total={total} onChange={setPage} />
        </div>
      )}
    </div>
  );
}
