import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route, NavLink, Navigate } from 'react-router-dom';
import './index.css';
import { Board } from './pages/Board';
import { Keywords } from './pages/Keywords';
import { Urls } from './pages/Urls';
import { Assets } from './pages/Assets';
import { Content } from './pages/Content';
import { Generate } from './pages/Generate';
import { Work } from './pages/Work';
import { Strategy } from './pages/Strategy';
import { Alerts } from './pages/Alerts';

function Shell() {
  const link = ({ isActive }: { isActive: boolean }) =>
    `block px-3 py-2 rounded text-sm ${isActive ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-800'}`;
  return (
    <div className="flex h-full">
      <aside className="w-56 shrink-0 border-r border-slate-800 p-3 space-y-1">
        <div className="px-2 pb-3 text-lg font-semibold">Arias Reputation</div>
        <NavLink to="/board" className={link}>Page-1 Board</NavLink>
        <NavLink to="/strategy" className={link}>Strategy</NavLink>
        <NavLink to="/generate" className={link}>Generate Content</NavLink>
        <NavLink to="/content" className={link}>Content Pipeline</NavLink>
        <NavLink to="/work" className={link}>Work Orders</NavLink>
        <NavLink to="/assets" className={link}>Asset Registry</NavLink>
        <NavLink to="/urls" className={link}>URLs</NavLink>
        <NavLink to="/keywords" className={link}>Keywords</NavLink>
        <NavLink to="/alerts" className={link}>Alerts</NavLink>
      </aside>
      <main className="flex-1 overflow-auto p-6">
        <Routes>
          <Route path="/" element={<Navigate to="/board" replace />} />
          <Route path="/board" element={<Board />} />
          <Route path="/strategy" element={<Strategy />} />
          <Route path="/generate" element={<Generate />} />
          <Route path="/content" element={<Content />} />
          <Route path="/work" element={<Work />} />
          <Route path="/assets" element={<Assets />} />
          <Route path="/urls" element={<Urls />} />
          <Route path="/keywords" element={<Keywords />} />
          <Route path="/alerts" element={<Alerts />} />
        </Routes>
      </main>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <Shell />
    </BrowserRouter>
  </React.StrictMode>
);
