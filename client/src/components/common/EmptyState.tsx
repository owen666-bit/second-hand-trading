import { FiInbox } from 'react-icons/fi';

export default function EmptyState({ message = '暂无数据' }: { message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-gray-400">
      <FiInbox size={48} />
      <p className="mt-3 text-sm">{message}</p>
    </div>
  );
}
