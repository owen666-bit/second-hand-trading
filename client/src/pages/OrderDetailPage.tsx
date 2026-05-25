import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import type { Order } from '../types';
import { getOrder, updateOrderStatus, cancelOrder } from '../api/orders';
import { useAuth } from '../context/AuthContext';
import Loading from '../components/common/Loading';
import toast from 'react-hot-toast';

const steps = [
  { key: 'pending_payment', label: '待付款' },
  { key: 'paid', label: '已付款' },
  { key: 'shipped', label: '已发货' },
  { key: 'completed', label: '已完成' },
];

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    if (!id) return;
    getOrder(parseInt(id))
      .then((res) => setOrder(res.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  const handleAction = async (action: string) => {
    if (!order) return;
    setActionLoading(true);
    try {
      if (action === 'cancel') {
        await cancelOrder(order.id);
        toast.success('订单已取消');
      } else {
        await updateOrderStatus(order.id, action);
        toast.success('操作成功');
      }
      const res = await getOrder(order.id);
      setOrder(res.data.data);
    } catch { /* handled */ }
    setActionLoading(false);
  };

  if (loading) return <Loading />;
  if (!order) return <div className="text-center py-20 text-gray-500">订单不存在</div>;

  const currentStep = steps.findIndex((s) => s.key === order.status);
  const isBuyer = user?.id === order.buyer_id;
  const isSeller = user?.id === order.seller_id;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-xl font-bold mb-6">订单详情</h1>
      <div className="bg-white border rounded-lg p-6 space-y-6">
        {/* Status steps */}
        {order.status !== 'cancelled' ? (
          <div className="flex items-center justify-between">
            {steps.map((s, i) => (
              <div key={s.key} className="flex items-center flex-1">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium shrink-0 ${i <= currentStep ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-400'}`}>
                  {i < currentStep ? '✓' : i + 1}
                </div>
                <span className={`ml-2 text-xs ${i <= currentStep ? 'text-blue-600 font-medium' : 'text-gray-400'}`}>{s.label}</span>
                {i < steps.length - 1 && <div className={`flex-1 h-0.5 mx-2 ${i < currentStep ? 'bg-blue-600' : 'bg-gray-200'}`} />}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-4 bg-gray-50 rounded-lg text-gray-500">该订单已取消</div>
        )}

        <div className="border-t pt-4">
          <p className="text-sm text-gray-500">订单编号：{order.order_no}</p>
          <p className="text-sm text-gray-500">下单时间：{new Date(order.created_at).toLocaleString('zh-CN')}</p>
        </div>

        <div className="border rounded-lg p-4 flex gap-4">
          <div className="w-20 h-20 rounded bg-gray-100 overflow-hidden shrink-0">
            {order.product_image ? (
              <img src={order.product_image} alt="" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-300 font-bold">{order.product_title.charAt(0)}</div>
            )}
          </div>
          <div>
            <Link to={`/products/${order.product_id}`} className="font-medium hover:text-blue-600">{order.product_title}</Link>
            <p className="text-sm text-gray-500 mt-1">数量：{order.quantity} | 单价：¥{order.unit_price.toFixed(2)}</p>
            <p className="text-lg font-bold text-red-500 mt-1">¥{order.total_amount.toFixed(2)}</p>
          </div>
        </div>

        <div className="text-sm space-y-1">
          <p><span className="text-gray-500">买家：</span>{order.buyer_name}</p>
          <p><span className="text-gray-500">卖家：</span>{order.seller_name}</p>
          <p><span className="text-gray-500">收货地址：</span>{order.shipping_address}</p>
          {order.buyer_note && <p><span className="text-gray-500">买家留言：</span>{order.buyer_note}</p>}
        </div>

        {/* Action buttons */}
        <div className="border-t pt-4 flex gap-3">
          {isBuyer && order.status === 'pending_payment' && (
            <>
              <button onClick={() => handleAction('paid')} disabled={actionLoading} className="btn-primary">确认付款</button>
              <button onClick={() => handleAction('cancel')} disabled={actionLoading} className="btn-secondary">取消订单</button>
            </>
          )}
          {isBuyer && order.status === 'shipped' && (
            <button onClick={() => handleAction('completed')} disabled={actionLoading} className="btn-primary">确认收货</button>
          )}
          {isSeller && order.status === 'paid' && (
            <button onClick={() => handleAction('shipped')} disabled={actionLoading} className="btn-primary">确认发货</button>
          )}
        </div>
      </div>
    </div>
  );
}
