/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Training from './pages/Training';
import Community from './pages/Community';
import MapPage from './pages/MapPage';
import Chat from './pages/Chat';
import Profile from './pages/Profile';
import AuthGuard from './components/AuthGuard';
import ErrorBoundary from './components/ErrorBoundary';

export default function App() {
  return (
    <ErrorBoundary>
      <AuthGuard>
        <Router>
          <Routes>
            <Route path="/" element={<Layout />}>
              <Route index element={<Dashboard />} />
              <Route path="training" element={<Training />} />
              <Route path="community" element={<Community />} />
              <Route path="map" element={<MapPage />} />
              <Route path="chat" element={<Chat />} />
              <Route path="profile" element={<Profile />} />
            </Route>
          </Routes>
        </Router>
      </AuthGuard>
    </ErrorBoundary>
  );
}
