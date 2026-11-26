import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <nav className="navbar">
      <div className="nav-brand">Store Rating</div>
      <div className="nav-links">
        {user.role === 'admin' && (
          <>
            <Link to="/admin/dashboard">Dashboard</Link>
            <Link to="/admin/users">Users</Link>
            <Link to="/admin/stores">Stores</Link>
            <Link to="/admin/add-user">Add User</Link>
            <Link to="/admin/add-store">Add Store</Link>
          </>
        )}
        {user.role === 'user' && (
          <Link to="/stores">Stores</Link>
        )}
        {user.role === 'store_owner' && (
          <Link to="/owner/dashboard">Dashboard</Link>
        )}
        <Link to="/change-password">Password</Link>
        <button onClick={handleLogout}>Logout</button>
      </div>
    </nav>
  );
}
