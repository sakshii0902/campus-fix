import { Routes, Route, Link } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import IssueList from './pages/IssueList.jsx';
import ReportIssue from './pages/ReportIssue.jsx';
import IssueDetail from './pages/IssueDetail.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';

export default function App() {
  return (
    <>
      <Navbar />
      <main className="container">
        <Routes>
          <Route path="/" element={<IssueList />} />
          <Route path="/report" element={<ReportIssue />} />
          <Route path="/issues/:id" element={<IssueDetail />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route
            path="*"
            element={
              <div className="card">
                <h2>Page not found</h2>
                <Link to="/">Back to all issues</Link>
              </div>
            }
          />
        </Routes>
      </main>
    </>
  );
}
