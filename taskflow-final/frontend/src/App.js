import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import Login     from './pages/Login';
import Dashboard from './pages/Dashboard';
import Board     from './pages/Board';
import Projects  from './pages/Projects';
import Activity  from './pages/Activity';

const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading-screen">Loading...</div>;
  if (!user)   return <Navigate to="/login" replace />;
  return children;
};

function App() {
  const { token } = useAuth();
  return (
    <SocketProvider token={token}>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/"         element={<PrivateRoute><Dashboard /></PrivateRoute>} />
        <Route path="/board"    element={<PrivateRoute><Board /></PrivateRoute>} />
        <Route path="/projects" element={<PrivateRoute><Projects /></PrivateRoute>} />
        <Route path="/activity" element={<PrivateRoute><Activity /></PrivateRoute>} />
        <Route path="*"         element={<Navigate to="/" replace />} />
      </Routes>
    </SocketProvider>
  );
}

export default App;
