import React from 'react';

export default function PlaceholderPage({ title, description, badge = 'Coming soon' }) {
  return (
    <div className="placeholder-page">
      <div className="placeholder-card">
        <span className="placeholder-badge">{badge}</span>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
    </div>
  );
}
