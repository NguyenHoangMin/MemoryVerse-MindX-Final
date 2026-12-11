import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';

export default function Admin() {
  const navigate = useNavigate();
  const [data, setData] = useState({ users: [], stats: null });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [updatingUserId, setUpdatingUserId] = useState('');

  const load = async (showLoading = true) => {
    try {
      if (showLoading) setLoading(true);
      setError('');
      const [stats, users] = await Promise.all([api.get('/admin/stats'), api.get('/admin/users')]);
      setData({ stats: stats.data, users: Array.isArray(users.data) ? users.data : [] });
    } catch (e) {
      setError(e.response?.data?.message || 'Không thể tải dữ liệu quản trị');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const logout = () => { localStorage.clear(); navigate('/login'); };

  const filteredUsers = data.users.filter((user) => {
    const query = search.trim().toLocaleLowerCase('vi');
    if (!query) return true;
    return [user.full_name, user.email, user.role].filter(Boolean).join(' ').toLocaleLowerCase('vi').includes(query);
  });

  const promoteToModerator = async (userId) => {
    if (!window.confirm('Đặt người dùng này thành moderator?')) return;
    try {
      setUpdatingUserId(userId);
      setError('');
      await api.put(`/admin/users/${userId}/role`, { role: 'moderator' });
      await load(false);
    } catch (e) {
      setError(e.response?.data?.message || 'Không thể cập nhật vai trò người dùng.');
    } finally {
      setUpdatingUserId('');
    }
  };

  if (loading) return <div className="center-page">Đang tải trang quản trị...</div>;

  return <div className="admin-page">
    <header className="topbar">
      <div><span className="badge">MemoryVerse</span><h1>Quản trị hệ thống</h1></div>
      <div className="topbar-actions"><button className="btn-outline" onClick={() => navigate('/profile')}>← Trang cá nhân</button><button className="btn-danger" onClick={logout}>Đăng xuất</button></div>
    </header>
    {error && <div className="alert error"><span>{error}</span><button type="button" className="btn-small" onClick={() => load()}>Thử lại</button></div>}
    <section className="stats-grid">
      <div className="stat-card"><span>Người dùng</span><strong>{data.stats?.users ?? 0}</strong></div>
      <div className="stat-card"><span>Album</span><strong>{data.stats?.albums ?? 0}</strong></div>
      <div className="stat-card"><span>Kỷ niệm</span><strong>{data.stats?.memories ?? 0}</strong></div>
    </section>
    <section className="glass-card admin-table-wrap">
      <div className="section-heading"><div><span className="badge">CRUD + Authorization</span><h2>Danh sách người dùng</h2></div><button className="btn-outline" onClick={() => load()}>↻ Làm mới</button></div>
      <div className="admin-user-toolbar"><input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Tìm theo tên, email hoặc vai trò..." aria-label="Tìm người dùng" /><span>{filteredUsers.length} người dùng</span></div>
      <div className="table-scroll"><table><thead><tr><th>Họ tên</th><th>Email</th><th>Vai trò</th><th>Ngày tạo</th><th>Thao tác</th></tr></thead>
      <tbody>{filteredUsers.length === 0 ? <tr><td colSpan="5" className="admin-empty-row">{search ? 'Không tìm thấy người dùng phù hợp.' : 'Chưa có người dùng nào.'}</td></tr> : filteredUsers.map(user => <tr key={user._id}><td>{user.full_name}</td><td>{user.email}</td><td><span className="role-pill">{user.role}</span></td><td>{user.createdAt ? new Date(user.createdAt).toLocaleDateString('vi-VN') : '—'}</td><td>{user.role !== 'admin' ? <button className="btn-small" disabled={updatingUserId === user._id} onClick={() => promoteToModerator(user._id)}>{updatingUserId === user._id ? 'Đang lưu...' : 'Moderator'}</button> : <span>Admin</span>}</td></tr>)}</tbody>
      </table></div>
    </section>
  </div>;
}
