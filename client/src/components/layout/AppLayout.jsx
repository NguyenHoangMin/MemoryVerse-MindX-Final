import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

export default function AppLayout() {
  return (
    <div className="app-shell">
      <Sidebar />
      <div className="app-main-panel">
        <Topbar />
        <main className="app-page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
