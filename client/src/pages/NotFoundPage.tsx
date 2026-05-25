import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="flex flex-col items-center justify-center py-20">
      <h1 className="text-6xl font-bold text-gray-200">404</h1>
      <p className="text-gray-500 mt-4">页面未找到</p>
      <Link to="/" className="text-blue-600 hover:underline mt-4">返回首页</Link>
    </div>
  );
}
