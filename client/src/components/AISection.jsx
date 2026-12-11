import React, { useState } from 'react';

export default function AISection({
  story,
  generatingStory,
  onGenerateStory,
  chatMessages,
  chatInput,
  setChatInput,
  isChatting,
  onSendChat,
  showChat = false
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ padding: '24px', background: '#FFFFFF', borderRadius: 'var(--radius-md)', border: '1px solid rgba(168, 139, 119, 0.15)', boxShadow: 'var(--shadow-soft)' }}>
        {!story ? (
          <div style={{ textAlign: 'center', padding: '40px' }}>
            <p style={{ fontSize: '48px', marginBottom: '16px' }}>📖</p>
            <h3 style={{ fontSize: '24px', color: 'var(--primary-brown)', marginBottom: '8px' }}>Chưa có hồi ký</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>Chức năng AI sẽ đọc các kỷ niệm và gắn chúng lại thành một câu chuyện mạch lạc.</p>
            <button onClick={onGenerateStory} disabled={generatingStory} className="btn-primary">
              {generatingStory ? '⏳ Đang viết hồi ký...' : '✨ Viết Hồi Ký (AI)'}
            </button>
          </div>
        ) : (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '24px' }}>
              <h3 style={{ fontSize: '24px', color: 'var(--primary-brown)' }}>Hồi Ký Cuộc Đời</h3>
              <button onClick={onGenerateStory} disabled={generatingStory} className="btn-primary" style={{ fontSize: '12px', padding: '8px 16px' }}>
                {generatingStory ? '⏳ Đang viết lại...' : '✨ Viết lại'}
              </button>
            </div>
            <div style={{ whiteSpace: 'pre-wrap', color: 'var(--text-primary)', lineHeight: '1.8', fontSize: '16px' }}>
              {story}
            </div>
          </div>
        )}
      </div>

      {showChat && (
        <div style={{ display: 'flex', flexDirection: 'column', minHeight: '420px', background: '#FFFFFF', borderRadius: 'var(--radius-md)', border: '1px solid rgba(168, 139, 119, 0.15)', boxShadow: 'var(--shadow-soft)', overflow: 'hidden' }}>
          <div style={{ padding: '16px', borderBottom: '1px solid rgba(168, 139, 119, 0.15)', background: 'var(--bg-dark)' }}>
            <h3 style={{ fontSize: '18px', color: 'var(--primary-brown)' }}>💬 Trò chuyện với Ký ức</h3>
          </div>

          <div style={{ flex: 1, padding: '24px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {chatMessages.length === 0 && (
              <div style={{ textAlign: 'center', color: 'var(--text-secondary)', marginTop: '40px' }}>
                <p style={{ fontSize: '32px', marginBottom: '8px' }}>👋</p>
                <p>Hãy hỏi về hành trình của bạn.</p>
              </div>
            )}

            {chatMessages.map((msg, idx) => (
              <div key={idx} style={{ alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start', maxWidth: '80%', background: msg.role === 'user' ? 'var(--primary-brown)' : '#F5F3F0', color: msg.role === 'user' ? '#FFFFFF' : 'var(--text-primary)', padding: '12px 16px', borderRadius: '16px', borderBottomRightRadius: msg.role === 'user' ? 0 : '16px', borderBottomLeftRadius: msg.role === 'user' ? '16px' : 0 }}>
                {msg.content}
              </div>
            ))}

            {isChatting && (
              <div style={{ alignSelf: 'flex-start', background: '#F5F3F0', padding: '12px 16px', borderRadius: '16px', borderBottomLeftRadius: 0, color: 'var(--text-secondary)' }}>
                ⏳ AI đang suy nghĩ...
              </div>
            )}
          </div>

          <form onSubmit={onSendChat} style={{ display: 'flex', padding: '16px', borderTop: '1px solid rgba(168, 139, 119, 0.15)', background: '#FFFFFF', gap: '12px' }}>
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Nhập câu hỏi của bạn..."
              className="form-input"
              style={{ marginBottom: 0, flex: 1 }}
              disabled={isChatting}
            />
            <button type="submit" disabled={isChatting} className="btn-primary" style={{ marginBottom: 0 }}>
              Gửi
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
