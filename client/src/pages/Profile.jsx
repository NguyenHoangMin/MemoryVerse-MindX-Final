import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { SERVER_URL } from '../utils/api';

const Profile = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [albumCount, setAlbumCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [fullName, setFullName] = useState('');
  const [bio, setBio] = useState('');
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  const fetchProfile = async () => {
    try {
      setLoading(true);
      setFeedback({ type: '', message: '' });
      const [profileResponse, albumsResponse] = await Promise.all([api.get('/users/profile'), api.get('/albums')]);
      setUser(profileResponse.data);
      setFullName(profileResponse.data.full_name || '');
      setBio(profileResponse.data.bio || '');
      setAlbumCount(Array.isArray(albumsResponse.data) ? albumsResponse.data.length : 0);
    } catch (err) {
      console.error('Load profile error:', err);
      if (err.response?.status === 401) navigate('/login');
      else setFeedback({ type: 'error', message: 'Không thể tải thông tin hồ sơ.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleSave = async (event) => {
    event.preventDefault();
    if (!fullName.trim()) {
      setFeedback({ type: 'error', message: 'Họ và tên không được để trống.' });
      return;
    }
    try {
      setProcessing(true);
      setFeedback({ type: '', message: '' });
      const response = await api.put('/users/profile', { full_name: fullName.trim(), bio: bio.trim() });
      setUser(response.data);
      setFullName(response.data.full_name || '');
      setBio(response.data.bio || '');
      setEditing(false);
      setFeedback({ type: 'success', message: 'Thông tin hồ sơ đã được cập nhật.' });
    } catch (err) {
      console.error('Update profile error:', err);
      setFeedback({ type: 'error', message: err.response?.data?.message || 'Không thể cập nhật hồ sơ.' });
    } finally {
      setProcessing(false);
    }
  };

  const handleAvatarUpload = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      setProcessing(true);
      setFeedback({ type: '', message: '' });
      const formData = new FormData();
      formData.append('avatar', file);
      const response = await api.post('/users/avatar', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      setUser(response.data);
      setFeedback({ type: 'success', message: 'Ảnh đại diện đã được cập nhật.' });
    } catch (err) {
      console.error('Upload avatar error:', err);
      setFeedback({ type: 'error', message: err.response?.data?.message || 'Không thể cập nhật ảnh đại diện.' });
    } finally {
      setProcessing(false);
    }
  };

  const avatarSource = user?.avatar_url ? `${SERVER_URL}${user.avatar_url}` : '';
  const avatarFallback = (user?.full_name || 'M').charAt(0).toUpperCase();

  if (loading) return <div className="state-box">Đang tải hồ sơ...</div>;
  if (!user) return <div className="state-box error-state"><p>{feedback.message || 'Không tìm thấy hồ sơ.'}</p><button type="button" className="btn-primary" onClick={fetchProfile}>Thử lại</button></div>;

  return (
    <div className="profile-page">
      <div className="page-header-row"><div><p className="page-kicker">MemoryVerse Account</p><h1>Profile</h1><p className="page-description">Quản lý thông tin cá nhân và cách bạn xuất hiện trong MemoryVerse.</p></div><button type="button" className="btn-outline" onClick={() => navigate('/settings')}>Cài đặt</button></div>
      {feedback.message && <div className={`profile-feedback ${feedback.type}`}>{feedback.message}</div>}

      <section className="profile-hero-card"><div className="profile-avatar-large">{avatarSource ? <img src={avatarSource} alt={user.full_name} /> : <span>{avatarFallback}</span>}<label className="profile-avatar-upload" title="Đổi ảnh đại diện">📷<input type="file" accept="image/*" onChange={handleAvatarUpload} disabled={processing} /></label></div><div className="profile-hero-copy"><p className="page-kicker">Your account</p><h2>{user.full_name}</h2><p>{user.email}</p><span className="profile-role-badge">{user.role || 'user'}</span></div><div className="profile-hero-stat"><strong>{albumCount}</strong><span>Albums</span><button type="button" className="text-link-btn" onClick={() => navigate('/albums')}>Xem Albums →</button></div></section>

      <section className="profile-content-card"><div className="profile-section-heading"><div><p className="page-kicker">Personal details</p><h2>Thông tin cá nhân</h2></div>{!editing && <button type="button" className="btn-primary" onClick={() => { setFeedback({ type: '', message: '' }); setEditing(true); }}>Chỉnh sửa</button>}</div>{editing ? <form className="profile-form" onSubmit={handleSave}><label><span>Họ và tên</span><input value={fullName} onChange={(event) => setFullName(event.target.value)} required /></label><label><span>Email</span><input value={user.email} disabled /></label><label><span>Bio</span><textarea value={bio} onChange={(event) => setBio(event.target.value)} rows="5" placeholder="Viết một vài dòng về bạn..." /></label><div className="profile-form-actions"><button type="button" className="btn-outline" onClick={() => { setEditing(false); setFullName(user.full_name || ''); setBio(user.bio || ''); }}>Hủy</button><button type="submit" className="btn-primary" disabled={processing}>{processing ? 'Đang lưu...' : 'Lưu thay đổi'}</button></div></form> : <div className="profile-details-grid"><div><span>Họ và tên</span><strong>{user.full_name}</strong></div><div><span>Email</span><strong>{user.email}</strong></div><div><span>Vai trò</span><strong>{user.role || 'user'}</strong></div><div className="profile-bio-detail"><span>Bio</span><strong>{user.bio || 'Chưa có bio.'}</strong></div></div>}</section>
    </div>
  );
};

export default Profile;
