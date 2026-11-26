import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { get } from '../../api';

export default function Users() {
  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState('created_at');
  const [order, setOrder] = useState('desc');
  const [filters, setFilters] = useState({ name: '', email: '', address: '', role: '' });
  const limit = 10;
  const navigate = useNavigate();

  const fetchUsers = useCallback(() => {
    const params = new URLSearchParams();
    if (filters.name) params.set('name', filters.name);
    if (filters.email) params.set('email', filters.email);
    if (filters.address) params.set('address', filters.address);
    if (filters.role) params.set('role', filters.role);
    params.set('sortBy', sortBy);
    params.set('order', order);
    params.set('page', page);
    params.set('limit', limit);

    get(`/admin/users?${params}`).then((res) => {
      setUsers(res.data);
      setTotal(res.total);
    }).catch(console.error);
  }, [sortBy, order, page, filters]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  function handleSort(field) {
    if (sortBy === field) {
      setOrder(order === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setOrder('asc');
    }
  }

  function sortIcon(field) {
    if (sortBy !== field) return '';
    return order === 'asc' ? ' ▲' : ' ▼';
  }

  function handleFilterChange(e) {
    setFilters({ ...filters, [e.target.name]: e.target.value });
    setPage(1);
  }

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="container">
      <h1>Users</h1>
      <div className="card">
        <div className="filters">
          <input
            name="name"
            placeholder="Filter by name"
            value={filters.name}
            onChange={handleFilterChange}
          />
          <input
            name="email"
            placeholder="Filter by email"
            value={filters.email}
            onChange={handleFilterChange}
          />
          <input
            name="address"
            placeholder="Filter by address"
            value={filters.address}
            onChange={handleFilterChange}
          />
          <select name="role" value={filters.role} onChange={handleFilterChange}>
            <option value="">All Roles</option>
            <option value="admin">Admin</option>
            <option value="user">User</option>
            <option value="store_owner">Store Owner</option>
          </select>
        </div>

        <table>
          <thead>
            <tr>
              <th onClick={() => handleSort('name')}>Name{sortIcon('name')}</th>
              <th onClick={() => handleSort('email')}>Email{sortIcon('email')}</th>
              <th onClick={() => handleSort('address')}>Address{sortIcon('address')}</th>
              <th onClick={() => handleSort('role')}>Role{sortIcon('role')}</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>{u.name}</td>
                <td>{u.email}</td>
                <td>{u.address}</td>
                <td>{u.role}</td>
                <td>
                  <button className="btn btn-sm btn-primary" onClick={() => navigate(`/admin/users/${u.id}`)}>
                    View
                  </button>
                </td>
              </tr>
            ))}
            {users.length === 0 && (
              <tr><td colSpan={5} style={{ textAlign: 'center', color: '#999' }}>No users found</td></tr>
            )}
          </tbody>
        </table>

        {totalPages > 1 && (
          <div className="pagination">
            <button disabled={page <= 1} onClick={() => setPage(page - 1)}>Prev</button>
            <span>Page {page} of {totalPages}</span>
            <button disabled={page >= totalPages} onClick={() => setPage(page + 1)}>Next</button>
          </div>
        )}
      </div>
    </div>
  );
}
