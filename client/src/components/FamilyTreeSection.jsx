import React, { useEffect, useState } from 'react';

const getDefaultMembers = () => [
  { id: '1', name: 'Nguyễn Văn Quân', year: '1920', role: 'Cụ Ông' },
  { id: '2', name: 'Trần Thị Én', year: '1925', role: 'Cụ Bà' },
  { id: '3', name: 'Nguyễn Văn Lửa', year: '1952', role: 'Ông Nội' },
  { id: '4', name: 'Hoàng Thị Ngần', year: '1956', role: 'Bà Nội' }
];

export default function FamilyTreeSection({ albumId }) {
  const storageKey = `family_${albumId}`;
  const [members, setMembers] = useState(() => {
    const saved = localStorage.getItem(storageKey);
    if (!saved) return getDefaultMembers();
    try {
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) && parsed.length ? parsed : getDefaultMembers();
    } catch (error) {
      return getDefaultMembers();
    }
  });

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(members));
  }, [members, storageKey]);

  const addMember = () => {
    const newMember = {
      id: Date.now().toString(),
      name: 'Thành viên mới',
      year: '1990',
      role: 'Thành viên'
    };
    setMembers((prev) => [...prev, newMember]);
  };

  const updateMember = (id, field, value) => {
    setMembers((prev) => prev.map((member) => (
      member.id === id ? { ...member, [field]: value } : member
    )));
  };

  const deleteMember = (id) => {
    setMembers((prev) => prev.filter((member) => member.id !== id));
  };

  return (
    <div style={{ padding: '24px', background: '#FFFFFF', borderRadius: 'var(--radius-md)', border: '1px solid rgba(168, 139, 119, 0.15)', boxShadow: 'var(--shadow-soft)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div>
          <h3 style={{ fontSize: '24px', color: 'var(--primary-brown)', marginBottom: '4px' }}>🌳 Sơ Đồ Gia Đình</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>Danh sách thành viên gia đình của hành trình.</p>
        </div>

        <button onClick={addMember} className="btn-primary" style={{ fontSize: '13px', padding: '8px 16px' }}>
          ➕ Thêm thành viên
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
        {members.map((member) => (
          <div key={member.id} style={{ background: '#FAF6F0', border: '1px solid rgba(168, 139, 119, 0.2)', borderRadius: '12px', padding: '16px', position: 'relative' }}>
            <button
              type="button"
              onClick={() => deleteMember(member.id)}
              style={{ position: 'absolute', top: '8px', right: '8px', background: 'transparent', border: 'none', cursor: 'pointer', fontSize: '14px' }}
            >
              ❌
            </button>

            <input
              type="text"
              value={member.role || ''}
              onChange={(e) => updateMember(member.id, 'role', e.target.value)}
              style={{ border: 'none', background: 'transparent', width: '100%', textAlign: 'center', fontWeight: 'bold', fontSize: '11px', letterSpacing: '0.08em', color: 'var(--light-brown)', outline: 'none', textTransform: 'uppercase' }}
              placeholder="Vai trò"
            />

            <input
              type="text"
              value={member.name || ''}
              onChange={(e) => updateMember(member.id, 'name', e.target.value)}
              style={{ border: 'none', background: 'transparent', width: '100%', textAlign: 'center', fontWeight: 'bold', fontSize: '16px', color: 'var(--text-primary)', outline: 'none', margin: '8px 0' }}
              placeholder="Tên thành viên"
            />

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', fontSize: '12px', color: 'var(--text-secondary)' }}>
              <span>Sinh năm:</span>
              <input
                type="text"
                value={member.year || ''}
                onChange={(e) => updateMember(member.id, 'year', e.target.value)}
                style={{ border: 'none', background: 'transparent', width: '52px', textAlign: 'center', outline: 'none', color: 'var(--text-secondary)' }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
