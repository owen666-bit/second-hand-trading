import { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import type { CartItem, Address } from '../types';
import { getCart, updateCartItem, removeCartItem } from '../api/cart';
import { createOrder } from '../api/orders';
import { getAddresses } from '../api/user';
import { useCart } from '../context/CartContext';
import Loading from '../components/common/Loading';
import EmptyState from '../components/common/EmptyState';
import toast from 'react-hot-toast';

export default function CartPage() {
  const navigate = useNavigate();
  const { refreshCartCount } = useCart();
  const [items, setItems] = useState<CartItem[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(true);
  const [ordering, setOrdering] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddress, setSelectedAddress] = useState<number | null>(null);
  const [note, setNote] = useState('');

  const fetchCart = useCallback(async () => {
    try {
      const res = await getCart();
      setItems(res.data.data);
    } catch { /* handled */ }
    setLoading(false);
  }, []);

  useEffect(() => { fetchCart(); }, [fetchCart]);

  const handleQuantity = async (item: CartItem, delta: number) => {
    const newQty = item.quantity + delta;
    if (newQty < 1) {
      await handleRemove(item.id);
      return;
    }
    try {
      await updateCartItem(item.id, newQty);
      fetchCart();
    } catch { /* handled */ }
  };

  const handleRemove = async (id: number) => {
    try {
      await removeCartItem(id);
      setSelectedIds((prev) => { const next = new Set(prev); next.delete(id); return next; });
      fetchCart();
      refreshCartCount();
    } catch { /* handled */ }
  };

  const toggleSelect = (id: number) => {
    setSelectedIds((prev) => { const next = new Set(prev); if (next.has(id)) next.delete(id); else next.add(id); return next; });
  };

  const toggleAll = () => {
    const activeItems = items.filter((i) => i.status === 'active');
    if (selectedIds.size === activeItems.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(activeItems.map((i) => i.id)));
    }
  };

  const handlePlaceOrder = async () => {
    if (selectedIds.size === 0) { toast.error('请选择要购买的商品'); return; }
    try {
      const res = await getAddresses();
      setAddresses(res.data.data);
      setSelectedAddress(res.data.data.find((a: Address) => a.is_default)?.id || res.data.data[0]?.id || null);
      setShowModal(true);
    } catch { /* handled */ }
  };

  const confirmOrder = async () => {
    if (!selectedAddress) { toast.error('请选择收货地址'); return; }
    setOrdering(true);
    try {
      const res = await createOrder({
        address_id: selectedAddress,
        buyer_note: note,
        cart_item_ids: Array.from(selectedIds),
      });
      toast.success('下单成功');
      refreshCartCount();
      setShowModal(false);
      navigate(`/orders/${res.data.data.order_ids[0]}`);
    } catch { /* handled */ }
    setOrdering(false);
  };

  const selectedItems = items.filter((i) => selectedIds.has(i.id) && i.status === 'active');
  const totalAmount = selectedItems.reduce((sum, i) => sum + i.price * i.quantity, 0);

  if (loading) return <Loading />;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-xl font-bold mb-6">购物车</h1>
      {items.length === 0 ? (
        <EmptyState message="购物车是空的" />
      ) : (
        <>
          <div className="bg-white border rounded-lg overflow-hidden">
            <div className="flex items-center px-4 py-3 border-b bg-gray-50 text-sm">
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={selectedIds.size > 0 && selectedIds.size === items.filter((i) => i.status === 'active').length} onChange={toggleAll} className="text-blue-600" />
                全选
              </label>
            </div>
            {items.map((item) => (
              <div key={item.id} className={`flex items-center gap-4 px-4 py-4 border-b ${item.status !== 'active' ? 'opacity-50' : ''}`}>
                <input
                  type="checkbox"
                  checked={selectedIds.has(item.id)}
                  onChange={() => toggleSelect(item.id)}
                  disabled={item.status !== 'active'}
                  className="text-blue-600"
                />
                <Link to={`/products/${item.product_id}`} className="w-20 h-20 shrink-0 rounded bg-gray-100 overflow-hidden">
                  {item.product_image ? (
                    <img src={item.product_image} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-300 font-bold">{item.product_title.charAt(0)}</div>
                  )}
                </Link>
                <div className="flex-1 min-w-0">
                  <Link to={`/products/${item.product_id}`} className="text-sm font-medium line-clamp-2 hover:text-blue-600">{item.product_title}</Link>
                  <p className="text-xs text-gray-500 mt-1">卖家：{item.seller_name}</p>
                  {item.status !== 'active' && <p className="text-xs text-red-500">该商品已失效</p>}
                </div>
                <div className="text-right">
                  <p className="text-red-500 font-bold">¥{item.price.toFixed(2)}</p>
                  <div className="flex items-center border rounded mt-2">
                    <button onClick={() => handleQuantity(item, -1)} className="px-2 py-0.5 text-gray-500 hover:bg-gray-50 text-xs">-</button>
                    <span className="px-3 py-0.5 text-sm">{item.quantity}</span>
                    <button onClick={() => handleQuantity(item, 1)} className="px-2 py-0.5 text-gray-500 hover:bg-gray-50 text-xs">+</button>
                  </div>
                </div>
                <button onClick={() => handleRemove(item.id)} className="text-gray-400 hover:text-red-500 shrink-0">删除</button>
              </div>
            ))}
          </div>
          <div className="bg-white border rounded-lg mt-4 p-4 flex items-center justify-between">
            <span className="text-sm text-gray-500">已选 {selectedItems.length} 件商品</span>
            <div className="flex items-center gap-4">
              <span className="text-sm">合计：<span className="text-red-500 font-bold text-xl">¥{totalAmount.toFixed(2)}</span></span>
              <button onClick={handlePlaceOrder} disabled={selectedIds.size === 0} className="btn-primary">去结算</button>
            </div>
          </div>
        </>
      )}

      {/* Order confirmation modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg w-full max-w-md mx-4 p-6">
            <h2 className="text-lg font-bold mb-4">确认订单</h2>
            <div className="mb-4">
              <label className="block text-sm font-medium mb-1">收货地址</label>
              {addresses.length === 0 ? (
                <p className="text-sm text-gray-500">暂无收货地址，请先去个人中心添加</p>
              ) : (
                <div className="space-y-2 max-h-32 overflow-y-auto">
                  {addresses.map((a) => (
                    <label key={a.id} className={`flex items-start gap-2 p-2 border rounded cursor-pointer ${selectedAddress === a.id ? 'border-blue-600 bg-blue-50' : ''}`}>
                      <input type="radio" name="address" checked={selectedAddress === a.id} onChange={() => setSelectedAddress(a.id)} className="mt-1 text-blue-600" />
                      <div className="text-sm">
                        <p className="font-medium">{a.receiver_name} {a.phone}</p>
                        <p className="text-gray-500">{a.province}{a.city}{a.district} {a.detail}</p>
                      </div>
                    </label>
                  ))}
                </div>
              )}
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium mb-1">买家留言</label>
              <input type="text" value={note} onChange={(e) => setNote(e.target.value)} className="input-field" placeholder="选填" />
            </div>
            <div className="flex gap-3 justify-end">
              <button onClick={() => setShowModal(false)} className="btn-secondary">取消</button>
              <button onClick={confirmOrder} disabled={ordering || !selectedAddress} className="btn-primary">
                {ordering ? '提交中...' : `确认支付 ¥${totalAmount.toFixed(2)}`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
