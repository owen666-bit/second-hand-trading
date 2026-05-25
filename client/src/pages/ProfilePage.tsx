import { useState, useEffect } from 'react';
import type { Address } from '../types';
import { useAuth } from '../context/AuthContext';
import { getProfile, updateProfile, changePassword, getAddresses, createAddress, updateAddress, deleteAddress } from '../api/user';
import { uploadAvatar } from '../api/upload';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const [profile, setProfile] = useState({ email: '', phone: '', avatar: '' });
  const [pwForm, setPwForm] = useState({ old_password: '', new_password: '', confirm: '' });
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);
  const [addrForm, setAddrForm] = useState({
    receiver_name: '', phone: '', province: '', city: '', district: '', detail: '', is_default: 0,
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    getProfile().then((res) => {
      const u = res.data.data;
      setProfile({ email: u.email, phone: u.phone, avatar: u.avatar });
    }).catch(() => {});
    loadAddresses();
  }, [user]);

  const loadAddresses = () => {
    getAddresses().then((res) => setAddresses(res.data.data)).catch(() => {});
  };

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      await updateProfile({ email: profile.email, phone: profile.phone });
      toast.success('个人信息已更新');
      refreshUser();
    } catch { /* handled */ }
    setSaving(false);
  };

  const handleChangePw = async () => {
    if (pwForm.new_password !== pwForm.confirm) { toast.error('两次密码不一致'); return; }
    try {
      await changePassword(pwForm.old_password, pwForm.new_password);
      toast.success('密码已修改');
      setPwForm({ old_password: '', new_password: '', confirm: '' });
    } catch { /* handled */ }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const res = await uploadAvatar(file);
      const url = res.data.data.url;
      await updateProfile({ avatar: url });
      setProfile({ ...profile, avatar: url });
      refreshUser();
      toast.success('头像已更新');
    } catch { /* handled */ }
  };

  const handleSaveAddress = async () => {
    if (!addrForm.receiver_name || !addrForm.phone || !addrForm.detail) {
      toast.error('请填写收货人和地址'); return;
    }
    try {
      if (editingAddress) {
        await updateAddress(editingAddress.id, addrForm);
        toast.success('地址已更新');
      } else {
        await createAddress(addrForm as any);
        toast.success('地址已添加');
      }
      setShowAddressForm(false);
      setEditingAddress(null);
      setAddrForm({ receiver_name: '', phone: '', province: '', city: '', district: '', detail: '', is_default: 0 });
      loadAddresses();
    } catch { /* handled */ }
  };

  const handleEditAddress = (a: Address) => {
    setEditingAddress(a);
    setAddrForm({
      receiver_name: a.receiver_name, phone: a.phone,
      province: a.province, city: a.city, district: a.district, detail: a.detail,
      is_default: a.is_default,
    });
    setShowAddressForm(true);
  };

  const handleDeleteAddress = async (id: number) => {
    if (!confirm('确定删除该地址？')) return;
    try {
      await deleteAddress(id);
      toast.success('地址已删除');
      loadAddresses();
    } catch { /* handled */ }
  };

  if (!user) return null;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 space-y-8">
      <h1 className="text-xl font-bold">个人中心</h1>

      {/* Profile info */}
      <div className="bg-white border rounded-lg p-6">
        <h2 className="font-medium mb-4">基本信息</h2>
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 rounded-full bg-gray-200 overflow-hidden">
            {profile.avatar ? (
              <img src={profile.avatar} alt="" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-400 text-xl">{user.username.charAt(0)}</div>
            )}
          </div>
          <label className="text-sm text-blue-600 hover:underline cursor-pointer">
            更换头像
            <input type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
          </label>
        </div>
        <div className="space-y-4">
          <div>
            <label className="block text-sm text-gray-500 mb-1">用户名</label>
            <p className="text-sm font-medium">{user.username}</p>
          </div>
          <div>
            <label className="block text-sm text-gray-500 mb-1">角色</label>
            <p className="text-sm">{user.role === 'seller' ? '卖家' : '买家'}</p>
          </div>
          <div>
            <label className="block text-sm text-gray-500 mb-1">邮箱</label>
            <input type="email" value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} className="input-field" />
          </div>
          <div>
            <label className="block text-sm text-gray-500 mb-1">手机号</label>
            <input type="text" value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} className="input-field" />
          </div>
          <button onClick={handleSaveProfile} disabled={saving} className="btn-primary">保存</button>
        </div>
      </div>

      {/* Change password */}
      <div className="bg-white border rounded-lg p-6">
        <h2 className="font-medium mb-4">修改密码</h2>
        <div className="space-y-3">
          <input type="password" value={pwForm.old_password} onChange={(e) => setPwForm({ ...pwForm, old_password: e.target.value })} className="input-field" placeholder="原密码" />
          <input type="password" value={pwForm.new_password} onChange={(e) => setPwForm({ ...pwForm, new_password: e.target.value })} className="input-field" placeholder="新密码 (至少6位)" />
          <input type="password" value={pwForm.confirm} onChange={(e) => setPwForm({ ...pwForm, confirm: e.target.value })} className="input-field" placeholder="确认新密码" />
          <button onClick={handleChangePw} className="btn-secondary">修改密码</button>
        </div>
      </div>

      {/* Addresses */}
      <div className="bg-white border rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-medium">收货地址</h2>
          <button onClick={() => { setEditingAddress(null); setAddrForm({ receiver_name: '', phone: '', province: '', city: '', district: '', detail: '', is_default: 0 }); setShowAddressForm(!showAddressForm); }} className="text-sm text-blue-600 hover:underline">
            {showAddressForm ? '取消' : '新增地址'}
          </button>
        </div>

        {showAddressForm && (
          <div className="border rounded-lg p-4 mb-4 space-y-3 bg-gray-50">
            <div className="grid grid-cols-2 gap-3">
              <input value={addrForm.receiver_name} onChange={(e) => setAddrForm({ ...addrForm, receiver_name: e.target.value })} className="input-field" placeholder="收货人姓名" />
              <input value={addrForm.phone} onChange={(e) => setAddrForm({ ...addrForm, phone: e.target.value })} className="input-field" placeholder="手机号" />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <input value={addrForm.province} onChange={(e) => setAddrForm({ ...addrForm, province: e.target.value })} className="input-field" placeholder="省" />
              <input value={addrForm.city} onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })} className="input-field" placeholder="市" />
              <input value={addrForm.district} onChange={(e) => setAddrForm({ ...addrForm, district: e.target.value })} className="input-field" placeholder="区" />
            </div>
            <input value={addrForm.detail} onChange={(e) => setAddrForm({ ...addrForm, detail: e.target.value })} className="input-field" placeholder="详细地址" />
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={addrForm.is_default === 1} onChange={(e) => setAddrForm({ ...addrForm, is_default: e.target.checked ? 1 : 0 })} className="text-blue-600" />
              设为默认地址
            </label>
            <button onClick={handleSaveAddress} className="btn-primary text-sm">{editingAddress ? '更新地址' : '保存地址'}</button>
          </div>
        )}

        {addresses.map((a) => (
          <div key={a.id} className={`border rounded-lg p-3 mb-2 ${a.is_default ? 'border-blue-300 bg-blue-50' : ''}`}>
            <div className="flex justify-between items-start">
              <div className="text-sm">
                <p className="font-medium">{a.receiver_name} <span className="text-gray-500 ml-2">{a.phone}</span></p>
                <p className="text-gray-500">{a.province}{a.city}{a.district} {a.detail}</p>
                {a.is_default === 1 && <span className="text-xs text-blue-600">默认地址</span>}
              </div>
              <div className="flex gap-2 text-xs">
                <button onClick={() => handleEditAddress(a)} className="text-blue-600 hover:underline">编辑</button>
                <button onClick={() => handleDeleteAddress(a.id)} className="text-red-500 hover:underline">删除</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
