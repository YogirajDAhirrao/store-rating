import { useState, useEffect, useCallback } from 'react';
import { get } from '../../api';

export default function Stores() {
  const [stores, setStores] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState('created_at');
  const [order, setOrder] = useState('desc');
  const [filters, setFilters] = useState({ name: '', email: '', address: '' });
  const limit = 10;

  const fetchStores = useCallback(() => {
    const params = new URLSearchParams();
    if (filters.name) params.set('name', filters.name);
    if (filters.email) params.set('email', filters.email);
    if (filters.address) params.set('address', filters.address);
    params.set('sortBy', sortBy);
    params.set('order', order);
    params.set('page', page);
    params.set('limit', limit);

    get(`/admin/stores?${params}`).then((res) => {
      setStores(res.data);
      setTotal(res.total);
    }).catch(console.error);
  }, [sortBy, order, page, filters]);

  useEffect(() => { fetchStores(); }, [fetchStores]);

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
      <h1>Stores</h1>
      <div className="card">
        <div className="filters">
          <input name="name" placeholder="Filter by name" value={filters.name} onChange={handleFilterChange} />
          <input name="email" placeholder="Filter by email" value={filters.email} onChange={handleFilterChange} />
          <input name="address" placeholder="Filter by address" value={filters.address} onChange={handleFilterChange} />
        </div>

        <table>
          <thead>
            <tr>
              <th onClick={() => handleSort('name')}>Name{sortIcon('name')}</th>
              <th onClick={() => handleSort('email')}>Email{sortIcon('email')}</th>
              <th onClick={() => handleSort('address')}>Address{sortIcon('address')}</th>
              <th>Rating</th>
            </tr>
          </thead>
          <tbody>
            {stores.map((s) => (
              <tr key={s.id}>
                <td>{s.name}</td>
                <td>{s.email}</td>
                <td>{s.address}</td>
                <td>{Number(s.rating) > 0 ? s.rating : '—'}</td>
              </tr>
            ))}
            {stores.length === 0 && (
              <tr><td colSpan={4} style={{ textAlign: 'center', color: '#999' }}>No stores found</td></tr>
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
