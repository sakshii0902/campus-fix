import { NavLink } from 'react-router-dom';

export default function Navbar() {
  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <span className="brand">Campus Fix</span>
        <nav>
          <NavLink to="/" end>All Issues</NavLink>
          <NavLink to="/report">Report Issue</NavLink>
          <NavLink to="/admin">Admin</NavLink>
        </nav>
      </div>
    </header>
  );
}
