import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';

const Settings = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [changingPassword, setChangingPassword] = useState(false);
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  const fetchProfile = async () => {
    try {
      setLoading(true);
      setFeedback({ type: '', message: '' });
      const response = await api.get('/users/profile');
      setUser(response.data);
    } catch (err) {
      console.error('Load settings profile error:', err);
      if (err.response?.status === 401) navigate('/login');
      else setFeedback({ type: 'error', message: 'Không thể tải cài đặt tài khoản.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleChangePassword = async (event) => {
    event.preventDefault();
    if (newPassword.length < 6) {
      setFeedback({ type: 'error', message: 'Mật khẩu mới phải có ít nhất 6 ký tự.' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setFeedback({ type: 'error', message: 'Mật khẩu xác nhận không khớp.' });
      return;
    }

    try {
      setChangingPassword(true);
      setFeedback({ type: '', message: '' });
      await api.put('/users/password', { oldPassword, newPassword });
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setFeedback({ type: 'success', message: 'Đổi mật khẩu thành công. Vui lòng đăng nhập lại.' });
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setTimeout(() => navigate('/login'), 900);
    } catch (err) {
      console.error('Change password error:', err);
      setFeedback({ type: 'error', message: err.response?.data?.message || 'Không thể đổi mật khẩu.' });
    } finally {
      setChangingPassword(false);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  if (loading) return <div className="state-box">Đang tải cài đặt...</div>;
  if (!user) return <div className="state-box error-state"><p>{feedback.message || 'Không tìm thấy tài khoản.'}</p><button type="button" className="btn-primary" onClick={fetchProfile}>Thử lại</button></div>;

  return (
    <div className="settings-page">
      <div className="page-header-row"><div><p className="page-kicker">MemoryVerse Account</p><h1>Settings</h1><p className="page-description">Quản lý tài khoản và bảo mật của bạn.</p></div><button type="button" className="btn-outline" onClick={() => navigate('/profile')}>Xem Profile</button></div>
      {feedback.message && <div className={`profile-feedback ${feedback.type}`}>{feedback.message}</div>}

      <section className="settings-card"><div className="settings-section-heading"><div><p className="page-kicker">Account</p><h2>Thông tin tài khoản</h2></div><span className="profile-role-badge">{user.role || 'user'}</span></div><div className="settings-account-grid"><div><span>Họ và tên</span><strong>{user.full_name}</strong></div><div><span>Email</span><strong>{user.email}</strong></div><div><span>Bio</span><strong>{user.bio || 'Chưa có bio.'}</strong></div></div><button type="button" className="text-link-btn" onClick={() => navigate('/profile')}>Chỉnh sửa thông tin Profile →</button></section>

      <section className="settings-card"><div className="settings-section-heading"><div><p className="page-kicker">Security</p><h2>Đổi mật khẩu</h2></div></div><form className="settings-password-form" onSubmit={handleChangePassword}><label><span>Mật khẩu hiện tại</span><input type="password" value={oldPassword} onChange={(event) => setOldPassword(event.target.value)} autoComplete="current-password" required /></label><label><span>Mật khẩu mới</span><input type="password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} minLength="6" autoComplete="new-password" required /></label><label><span>Xác nhận mật khẩu mới</span><input type="password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} minLength="6" autoComplete="new-password" required /></label><button type="submit" className="btn-primary" disabled={changingPassword}>{changingPassword ? 'Đang cập nhật...' : 'Cập nhật mật khẩu'}</button></form></section>

      <section className="settings-card settings-danger-card"><div><p className="page-kicker">Session</p><h2>Đăng xuất</h2><p>Đăng xuất khỏi tài khoản MemoryVerse trên thiết bị này.</p></div><button type="button" className="settings-logout-button" onClick={handleLogout}>Đăng xuất</button></section>
    </div>
  );
};

export default Settings;
