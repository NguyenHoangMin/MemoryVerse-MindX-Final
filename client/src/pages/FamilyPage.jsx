import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { SERVER_URL } from '../utils/api';

const FamilyPage = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await api.get('/auth/me');
      setUser(response.data);
    } catch (err) {
      console.error('Load family profile error:', err);
      setError('Không thể tải thông tin gia đình.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  if (loading) return <div className="state-box">Đang tải thông tin Family...</div>;
  if (error) return <div className="state-box error-state"><p>{error}</p><button type="button" className="btn-primary" onClick={fetchProfile}>Thử lại</button></div>;
  if (!user) return <div className="state-box empty-state-box"><p>Chưa có thông tin hồ sơ.</p><button type="button" className="btn-primary" onClick={() => navigate('/profile')}>Mở Profile</button></div>;

  return (
    <div className="family-page">
      <div className="page-header-row">
        <div>
          <p className="page-kicker">MemoryVerse Connections</p>
          <h1>Family</h1>
          <p className="page-description">Một không gian để kết nối những người thân trong hành trình ký ức.</p>
        </div>
      </div>

      <section className="family-profile-card">
        <div className="family-avatar-wrap">
          {user.avatar_url ? <img src={`${SERVER_URL}${user.avatar_url}`} alt={user.full_name} /> : <span>{(user.full_name || 'M').charAt(0).toUpperCase()}</span>}
        </div>
        <div>
          <p className="page-kicker">Your Profile</p>
          <h2>{user.full_name}</h2>
          <p>{user.email}</p>
          {user.bio && <p className="family-bio">{user.bio}</p>}
        </div>
        <button type="button" className="btn-outline" onClick={() => navigate('/profile')}>Cập nhật Profile</button>
      </section>

      <section className="family-empty-section">
        <div className="family-empty-icon">♧</div>
        <h2>Family information has not been added yet</h2>
        <p>Hệ thống hiện chưa lưu quan hệ gia đình hoặc danh sách thành viên. Khi thông tin này được cấu hình, các kết nối gia đình có thể hiển thị tại đây.</p>
        <button type="button" className="btn-primary" onClick={() => navigate('/profile')}>Mở Profile</button>
      </section>
    </div>
  );
};

export default FamilyPage;
