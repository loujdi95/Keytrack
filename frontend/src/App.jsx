import React, { useState, useEffect } from 'react'
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom'
import LoginPage from './pages/LoginPage'
import DashboardPage from './pages/DashboardPage'
import KeysPage from './pages/KeysPage'
import KeyDetailsPage from './pages/KeyDetailsPage'
import StatsPage from './pages/StatsPage'
import AlertsPage from './pages/AlertsPage'
import LogsPage from './pages/LogsPage'
import SettingsPage from './pages/SettingsPage'
import EntitiesPage from './pages/EntitiesPage'
import Sidebar from './components/Sidebar'
import Topbar from './components/Topbar'

const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('token')
  if (!token) return <Navigate to="/login" replace />
  return children
}

const Layout = ({ children }) => {
  return (
    <div className="flex h-screen bg-[#fafafa] overflow-hidden text-zinc-900">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Topbar />
        <main className="flex-1 overflow-y-auto p-4 md:p-8">
          {children}
        </main>
      </div>
    </div>
  )
}

function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      
      <Route path="/" element={
        <ProtectedRoute>
          <Layout>
            <DashboardPage />
          </Layout>
        </ProtectedRoute>
      } />

      <Route path="/keys" element={
        <ProtectedRoute>
          <Layout>
            <KeysPage />
          </Layout>
        </ProtectedRoute>
      } />

      <Route path="/keys/:id" element={
        <ProtectedRoute>
          <Layout>
            <KeyDetailsPage />
          </Layout>
        </ProtectedRoute>
      } />

      <Route path="/stats" element={
        <ProtectedRoute>
          <Layout>
            <StatsPage />
          </Layout>
        </ProtectedRoute>
      } />

      <Route path="/alerts" element={
        <ProtectedRoute>
          <Layout>
            <AlertsPage />
          </Layout>
        </ProtectedRoute>
      } />

      <Route path="/history" element={
        <ProtectedRoute>
          <Layout>
            <LogsPage />
          </Layout>
        </ProtectedRoute>
      } />

      <Route path="/settings" element={
        <ProtectedRoute>
          <Layout>
            <SettingsPage />
          </Layout>
        </ProtectedRoute>
      } />

      <Route path="/entities" element={
        <ProtectedRoute>
          <Layout>
            <EntitiesPage />
          </Layout>
        </ProtectedRoute>
      } />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
