import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';

const StoriesPage = () => {
  const navigate = useNavigate();
  const [albums, setAlbums] = useState([]);
  const [albumId, setAlbumId] = useState('');
  const [story, setStory] = useState('');
  const [loadingAlbums, setLoadingAlbums] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const fetchAlbums = async () => {
    try {
      setLoadingAlbums(true);
      setError('');
      const response = await api.get('/albums');
      const albumList = Array.isArray(response.data) ? response.data : [];
      setAlbums(albumList);
      setAlbumId((current) => current || albumList[0]?._id || '');
    } catch (err) {
      console.error('Load story albums error:', err);
      setError('Không thể tải album cho Memory Stories.');
    } finally {
      setLoadingAlbums(false);
    }
  };

  useEffect(() => {
    fetchAlbums();
  }, []);

  const generateStory = async () => {
    if (!albumId || generating) return;
    try {
      setGenerating(true);
      setError('');
      setCopied(false);
      const response = await api.post(`/ai/story/${albumId}`);
      setStory(response.data.story || '');
    } catch (err) {
      console.error('Generate story error:', err);
      setError(err.response?.data?.message || 'Không thể tạo câu chuyện lúc này.');
    } finally {
      setGenerating(false);
    }
  };

  const copyStory = async () => {
    if (!story) return;
    try {
      await navigator.clipboard.writeText(story);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch (err) {
      setError('Không thể sao chép câu chuyện trên trình duyệt này.');
    }
  };

  if (loadingAlbums) return <div className="state-box">Đang chuẩn bị Memory Stories...</div>;
  if (error && albums.length === 0) return <div className="state-box error-state"><p>{error}</p><button type="button" className="btn-primary" onClick={fetchAlbums}>Thử lại</button></div>;

  return (
    <div className="stories-page">
      <div className="page-header-row">
        <div>
          <p className="page-kicker">MemoryVerse Writing Room</p>
          <h1>Memory Stories</h1>
          <p className="page-description">Để AI kết nối những ký ức trong một album thành câu chuyện giàu cảm xúc.</p>
        </div>
      </div>

      {error && <div className="ai-inline-error">{error}<button type="button" onClick={() => setError('')}>✕</button></div>}

      {albums.length === 0 ? <div className="state-box empty-state-box"><p>Bạn cần có album và ký ức trước khi tạo câu chuyện.</p><button type="button" className="btn-primary" onClick={() => navigate('/albums')}>Mở Albums</button></div> : (
        <div className="stories-layout">
          <section className="story-controls"><p className="page-kicker">Choose a source</p><h2>Bắt đầu từ một album</h2><p>AI sẽ dùng các ký ức thuộc album này và không truy cập dữ liệu ngoài album đã chọn.</p><label><span>Album</span><select value={albumId} onChange={(event) => { setAlbumId(event.target.value); setStory(''); }} disabled={generating}>{albums.map((album) => <option key={album._id} value={album._id}>{album.title}</option>)}</select></label><button type="button" className="btn-primary" onClick={generateStory} disabled={generating}>{generating ? 'Đang viết...' : story ? 'Viết lại câu chuyện' : 'Generate Story'}</button></section>
          <section className="story-output">{generating ? <div className="story-loading"><div>✦</div><p>AI đang sắp xếp những mảnh ký ức...</p></div> : story ? <><div className="story-output-header"><div><p className="page-kicker">Generated story</p><h2>Hồi ký từ Memories</h2></div><button type="button" className="btn-outline" onClick={copyStory}>{copied ? 'Đã sao chép' : 'Sao chép'}</button></div><div className="story-text">{story}</div></> : <div className="story-empty"><div>📖</div><h2>Câu chuyện của bạn sẽ bắt đầu ở đây</h2><p>Chọn album rồi nhấn Generate Story để tạo bản nháp đầu tiên.</p></div>}</section>
        </div>
      )}
    </div>
  );
};

export default StoriesPage;
