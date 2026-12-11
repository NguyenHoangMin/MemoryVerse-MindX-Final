import React from 'react';
import { Link } from 'react-router-dom';

export default function HomePage() {
  return (
    <div className="landing-page">
      <div className="landing-hero">
        <div className="landing-copy">
          <span className="landing-kicker">MemoryVerse</span>
          <h1>Keep your life’s moments close.</h1>
          <p>
            A warm personal archive for albums, memories, stories, family moments, and the memories that shape your life.
          </p>
          <div className="landing-actions">
            <Link to="/login" className="btn-primary">Login</Link>
            <Link to="/register" className="btn-outline landing-link">Create account</Link>
          </div>
        </div>

        <div className="landing-panel">
          <div className="mini-card">
            <span>📸</span>
            <strong>1,248</strong>
            <small>Saved memories</small>
          </div>
          <div className="mini-card accent">
            <span>📁</span>
            <strong>42</strong>
            <small>Albums</small>
          </div>
          <div className="mini-card">
            <span>✨</span>
            <strong>18</strong>
            <small>AI stories</small>
          </div>
        </div>
      </div>
    </div>
  );
}
