import { Navigate, Route, Routes, Link } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import { ThemeProvider } from './context/ThemeContext.jsx';
import RequireRole from './components/RequireRole.jsx';
import SharedLayout from './layouts/SharedLayout.jsx';
import Login from './pages/Login.jsx';
import IssueList from './pages/IssueList.jsx';
import ReportIssue from './pages/ReportIssue.jsx';
import IssueDetail from './pages/IssueDetail.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';

function NotFound() {
  const { role } = useAuth();
  if (!role) return <Navigate to="/" replace />;

  return (
    <div className="container">
      <div className="card">
        <h2>Page not found</h2>
        <Link to="/issues">Back to all issues</Link>
      </div>
    </div>
  );
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route element={<RequireRole roles={['student', 'admin']} />}>
        <Route element={<SharedLayout />}>
          <Route path="/issues" element={<IssueList />} />
          <Route path="/issues/:id" element={<IssueDetail />} />
          <Route element={<RequireRole role="student" />}>
            <Route path="/report" element={<ReportIssue />} />
          </Route>
          <Route element={<RequireRole role="admin" />}>
            <Route path="/admin" element={<AdminDashboard />} />
          </Route>
        </Route>
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </ThemeProvider>
  );
}
