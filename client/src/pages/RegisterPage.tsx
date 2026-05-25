import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', password: '', confirmPassword: '', email: '', role: 'buyer' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.username || !form.password || !form.email) return;
    if (form.password !== form.confirmPassword) {
      alert('两次密码不一致');
      return;
    }
    setLoading(true);
    try {
      await register({ username: form.username, password: form.password, email: form.email, role: form.role });
      navigate('/');
    } catch { /* handled */ }
    setLoading(false);
  };

  const update = (key: string, value: string) => setForm({ ...form, [key]: value });

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <h1 className="text-2xl font-bold text-center mb-8">注册</h1>
      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-sm border p-6 space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">用户名</label>
          <input type="text" value={form.username} onChange={(e) => update('username', e.target.value)} className="input-field" placeholder="3-20个字符" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">邮箱</label>
          <input type="email" value={form.email} onChange={(e) => update('email', e.target.value)} className="input-field" placeholder="请输入邮箱" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">密码</label>
          <input type="password" value={form.password} onChange={(e) => update('password', e.target.value)} className="input-field" placeholder="至少6位" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">确认密码</label>
          <input type="password" value={form.confirmPassword} onChange={(e) => update('confirmPassword', e.target.value)} className="input-field" placeholder="再次输入密码" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">注册身份</label>
          <div className="flex gap-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="radio" name="role" value="buyer" checked={form.role === 'buyer'} onChange={(e) => update('role', e.target.value)} className="text-blue-600" />
              <span className="text-sm">买家</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="radio" name="role" value="seller" checked={form.role === 'seller'} onChange={(e) => update('role', e.target.value)} className="text-blue-600" />
              <span className="text-sm">卖家</span>
            </label>
          </div>
        </div>
        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? '注册中...' : '注册'}
        </button>
        <p className="text-center text-sm text-gray-500">
          已有账号？<Link to="/login" className="text-blue-600 hover:underline">立即登录</Link>
        </p>
      </form>
    </div>
  );
}
