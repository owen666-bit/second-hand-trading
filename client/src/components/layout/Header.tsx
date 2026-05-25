import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiShoppingCart, FiUser, FiMenu, FiX, FiLogOut, FiPackage, FiTag, FiList } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

export default function Header() {
  const { user, logout } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [keyword, setKeyword] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (keyword.trim()) {
      navigate(`/products?keyword=${encodeURIComponent(keyword.trim())}`);
    }
  };

  return (
    <header className="bg-white shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="text-xl font-bold text-blue-600 shrink-0">
          校园二手
        </Link>

        <form onSubmit={handleSearch} className="flex-1 max-w-md hidden md:block">
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="搜索想要的物品..."
            className="w-full px-4 py-1.5 border border-gray-300 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </form>

        <div className="flex items-center gap-3">
          <Link to="/products" className="hidden md:block text-sm text-gray-600 hover:text-blue-600">浏览</Link>
          {user?.role === 'seller' && (
            <>
              <Link to="/publish" className="hidden md:block text-sm text-gray-600 hover:text-blue-600">发布</Link>
              <Link to="/my-products" className="hidden md:block text-sm text-gray-600 hover:text-blue-600">我的商品</Link>
            </>
          )}

          {user ? (
            <>
              <Link to="/cart" className="relative p-2 text-gray-600 hover:text-blue-600">
                <FiShoppingCart size={20} />
                {cartCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-red-500 text-white text-xs rounded-full w-4.5 h-4.5 flex items-center justify-center">
                    {cartCount > 99 ? '99+' : cartCount}
                  </span>
                )}
              </Link>

              <div className="relative">
                <button onClick={() => setUserMenuOpen(!userMenuOpen)} className="flex items-center gap-1 text-sm text-gray-600 hover:text-blue-600">
                  <FiUser size={18} />
                  <span className="hidden md:inline">{user.username}</span>
                </button>
                {userMenuOpen && (
                  <div className="absolute right-0 top-full mt-2 w-40 bg-white rounded-lg shadow-lg border py-1">
                    <Link to="/orders" className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-gray-50" onClick={() => setUserMenuOpen(false)}>
                      <FiPackage size={14} />我的订单
                    </Link>
                    {user.role === 'seller' && (
                      <Link to="/my-sales" className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-gray-50" onClick={() => setUserMenuOpen(false)}>
                        <FiTag size={14} />卖出订单
                      </Link>
                    )}
                    <Link to="/profile" className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-gray-50" onClick={() => setUserMenuOpen(false)}>
                      <FiList size={14} />个人中心
                    </Link>
                    <hr className="my-1" />
                    <button onClick={() => { logout(); navigate('/'); setUserMenuOpen(false); }} className="flex items-center gap-2 px-4 py-2 text-sm text-red-500 hover:bg-gray-50 w-full text-left">
                      <FiLogOut size={14} />退出登录
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex gap-2">
              <Link to="/login" className="text-sm text-gray-600 hover:text-blue-600 px-3 py-1.5">登录</Link>
              <Link to="/register" className="text-sm bg-blue-600 text-white px-3 py-1.5 rounded-lg hover:bg-blue-700">注册</Link>
            </div>
          )}

          <button className="md:hidden text-gray-600" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <FiX size={22} /> : <FiMenu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden border-t bg-white px-4 py-3 space-y-2">
          <form onSubmit={handleSearch}>
            <input
              type="text" value={keyword} onChange={(e) => setKeyword(e.target.value)}
              placeholder="搜索想要的物品..." className="w-full px-3 py-1.5 border border-gray-300 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </form>
          <Link to="/products" className="block py-2 text-sm" onClick={() => setMenuOpen(false)}>浏览商品</Link>
          {user?.role === 'seller' && (
            <>
              <Link to="/publish" className="block py-2 text-sm" onClick={() => setMenuOpen(false)}>发布商品</Link>
              <Link to="/my-products" className="block py-2 text-sm" onClick={() => setMenuOpen(false)}>我的商品</Link>
            </>
          )}
        </div>
      )}
    </header>
  );
}
