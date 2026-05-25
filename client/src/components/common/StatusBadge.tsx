const statusMap: Record<string, { label: string; color: string }> = {
  active: { label: '在售', color: 'bg-green-100 text-green-700' },
  sold: { label: '已售', color: 'bg-gray-100 text-gray-500' },
  delisted: { label: '已下架', color: 'bg-red-100 text-red-600' },
  pending_payment: { label: '待付款', color: 'bg-yellow-100 text-yellow-700' },
  paid: { label: '已付款', color: 'bg-blue-100 text-blue-700' },
  shipped: { label: '已发货', color: 'bg-purple-100 text-purple-700' },
  completed: { label: '已完成', color: 'bg-green-100 text-green-700' },
  cancelled: { label: '已取消', color: 'bg-gray-100 text-gray-500' },
};

const conditionMap: Record<string, string> = {
  like_new: '几乎全新',
  good: '良好',
  fair: '一般',
  used: '使用痕迹',
};

export function StatusBadge({ status }: { status: string }) {
  const s = statusMap[status] || { label: status, color: 'bg-gray-100 text-gray-600' };
  return <span className={`text-xs px-2 py-0.5 rounded-full ${s.color}`}>{s.label}</span>;
}

export function ConditionBadge({ condition }: { condition: string }) {
  return <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">{conditionMap[condition] || condition}</span>;
}
