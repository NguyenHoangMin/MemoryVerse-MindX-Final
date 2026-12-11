import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { SERVER_URL } from '../utils/api';

const formatDate = (value) => {
  if (!value) return 'Chưa có ngày';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Chưa có ngày';
  return date.toLocaleDateString('vi-VN');
};

const Dashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [albums, setAlbums] = useState([]);
  const [memories, setMemories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError('');

        const token = localStorage.getItem('token');
        const userRes = await api.get('/auth/me', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setUser(userRes.data);

        const albumsRes = await api.get('/albums', {
          headers: { Authorization: `Bearer ${token}` }
        });
        const albumList = Array.isArray(albumsRes.data) ? albumsRes.data : [];
        setAlbums(albumList);

        if (!albumList.length) {
          setMemories([]);
          return;
        }

        const memoryResults = await Promise.all(
          albumList.map((album) =>
            api.get(`/albums/${album._id}/memories`, {
              headers: { Authorization: `Bearer ${token}` }
            })
          )
        );

        const allMemories = memoryResults.flatMap((res) => res.data?.memories || []);
        allMemories.sort((a, b) => {
          const dateA = new Date(a.memoryDate || a.createdAt || 0).getTime();
          const dateB = new Date(b.memoryDate || b.createdAt || 0).getTime();
          return dateB - dateA;
        });

        setMemories(allMemories);
      } catch (err) {
        console.error('Dashboard fetch error:', err);
        setError('Không thể tải dữ liệu Dashboard. Vui lòng thử lại.');
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [navigate]);

  const recentMemories = memories.slice(0, 4);
  const recentAlbums = albums.slice(0, 3);

  const totalMedia = memories.filter((memory) =>
    ['image', 'video', 'audio'].includes(memory.fileType)
  ).length;

  const quickActions = [
    { label: 'Tạo Album', icon: '✦', action: () => navigate('/profile') },
    { label: 'Thêm Memory', icon: '＋', action: () => navigate(albums[0] ? `/albums/${albums[0]._id}` : '/profile') },
    { label: 'Xem Timeline', icon: '⏳', action: () => navigate('/timeline') },
    { label: 'AI Stories', icon: '✨', action: () => navigate('/ai') }
  ];

  if (loading) {
    return (
      <div className="dashboard-page">
        <div className="dashboard-loading-box">Đang tải dữ liệu MemoryVerse...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-page">
        <div className="dashboard-error-box">{error}</div>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <section className="dashboard-welcome">
        <div>
          <p className="dashboard-kicker">MemoryVerse</p>
          <h1>Chào mừng trở lại, {user?.full_name || 'bạn'}</h1>
          <p className="dashboard-subtitle">Lưu giữ những khoảnh khắc quan trọng của bạn.</p>
        </div>
        <button type="button" className="btn-primary" onClick={() => navigate('/profile')}>
          + Bắt đầu hành trình mới
        </button>
      </section>

      <section className="stats-grid">
        <div className="stat-card">
          <span className="stat-icon">📁</span>
          <div>
            <p>Tổng số Album</p>
            <strong>{albums.length}</strong>
          </div>
        </div>
        <div className="stat-card">
          <span className="stat-icon">🖼️</span>
          <div>
            <p>Tổng số Memory</p>
            <strong>{memories.length}</strong>
          </div>
        </div>
        <div className="stat-card">
          <span className="stat-icon">🎞️</span>
          <div>
            <p>Total Media</p>
            <strong>{totalMedia}</strong>
          </div>
        </div>
        <div className="stat-card">
          <span className="stat-icon">⏱️</span>
          <div>
            <p>Recent</p>
            <strong>{recentMemories.length}</strong>
          </div>
        </div>
      </section>

      <section className="dashboard-section dashboard-quick-actions">
        <div className="section-heading-row">
          <h2>Quick Actions</h2>
        </div>
        <div className="quick-actions-grid">
          {quickActions.map(({ label, icon, action }) => (
            <button key={label} type="button" className="quick-action-btn" onClick={action}>
              <span>{icon}</span>
              {label}
            </button>
          ))}
        </div>
      </section>

      <section className="dashboard-section">
        <div className="section-heading-row">
          <h2>Recent Memories</h2>
          <button type="button" className="text-link-btn" onClick={() => navigate('/memories')}>
            Xem tất cả
          </button>
        </div>

        {recentMemories.length === 0 ? (
          <div className="empty-state-box">
            <p>Chưa có kỷ niệm nào.</p>
            <button type="button" className="btn-primary" onClick={() => navigate('/profile')}>
              Tạo album đầu tiên
            </button>
          </div>
        ) : (
          <div className="memory-grid">
            {recentMemories.map((memory) => (
              <div
                key={memory._id}
                className="memory-card"
                onClick={() => navigate(`/memories/${memory._id}`)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    navigate(`/memories/${memory._id}`);
                  }
                }}
              >
                <div className="memory-card-media">
                  {memory.fileType === 'video' ? (
                    <video src={`${SERVER_URL}${memory.fileUrl}`} muted playsInline />
                  ) : memory.fileType === 'audio' ? (
                    <div className="media-placeholder audio-placeholder">🎵</div>
                  ) : (
                    <img src={`${SERVER_URL}${memory.fileUrl}`} alt={memory.title || 'Memory'} />
                  )}
                </div>
                <div className="memory-card-body">
                  <p className="memory-date">{formatDate(memory.memoryDate || memory.createdAt)}</p>
                  <h3>{memory.title || 'Kỷ niệm'}</h3>
                  <p className="memory-meta">{memory.location || 'Không có địa điểm'}</p>
                  <span className="memory-album-tag">
                    {albums.find((album) => album._id === memory.albumId)?.title || 'Album'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="dashboard-section">
        <div className="section-heading-row">
          <h2>Recent Albums</h2>
          <button type="button" className="text-link-btn" onClick={() => navigate('/albums')}>
            Xem tất cả
          </button>
        </div>

        {recentAlbums.length === 0 ? (
          <div className="empty-state-box">
            <p>Bạn chưa có album nào.</p>
            <button type="button" className="btn-primary" onClick={() => navigate('/profile')}>
              Tạo album đầu tiên
            </button>
          </div>
        ) : (
          <div className="album-grid">
            {recentAlbums.map((album) => {
              const albumMemories = memories.filter((m) => m.albumId === album._id);

              return (
                <div
                  key={album._id}
                  className="album-card-dashboard"
                  onClick={() => navigate(`/albums/${album._id}`)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      navigate(`/albums/${album._id}`);
                    }
                  }}
                >
                  <div className="album-cover-dashboard">
                    {album.coverImage ? (
                      <img src={`${SERVER_URL}${album.coverImage}`} alt={album.title} />
                    ) : (
                      <div className="media-placeholder">📁</div>
                    )}
                  </div>
                  <div className="album-content">
                    <h3>{album.title}</h3>
                    <p>{album.description || 'Không có mô tả'}</p>
                    <div className="album-meta-row">
                      <span>{albumMemories.length} ảnh / video / audio</span>
                      <span>{formatDate(album.createdAt)}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};

export default Dashboard;
