import { useState, useEffect, useCallback } from 'react';
import { get, post } from '../../api';
import StarRating from '../../components/StarRating';

export default function StoreList() {
  const [stores, setStores] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState('created_at');
  const [order, setOrder] = useState('desc');
  const [search, setSearch] = useState({ name: '', address: '' });
  const limit = 10;

  const fetchStores = useCallback(() => {
    const params = new URLSearchParams();
    if (search.name) params.set('name', search.name);
    if (search.address) params.set('address', search.address);
    params.set('sortBy', sortBy);
    params.set('order', order);
    params.set('page', page);
    params.set('limit', limit);

    get(`/stores?${params}`).then((res) => {
      setStores(res.data);
      setTotal(res.total);
    }).catch(console.error);
  }, [sortBy, order, page, search]);

  useEffect(() => { fetchStores(); }, [fetchStores]);

  async function handleRate(storeId, rating) {
    try {
      await post(`/stores/${storeId}/rate`, { rating });
      fetchStores();
    } catch (err) {
      alert(err.message);
    }
  }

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

  function handleSearchChange(e) {
    setSearch({ ...search, [e.target.name]: e.target.value });
    setPage(1);
  }

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="container">
      <h1>Stores</h1>
      <div className="card">
        <div className="filters">
          <input name="name" placeholder="Search by name" value={search.name} onChange={handleSearchChange} />
          <input name="address" placeholder="Search by address" value={search.address} onChange={handleSearchChange} />
        </div>

        <table>
          <thead>
            <tr>
              <th onClick={() => handleSort('name')}>Store Name{sortIcon('name')}</th>
              <th onClick={() => handleSort('address')}>Address{sortIcon('address')}</th>
              <th>Overall Rating</th>
              <th>Your Rating</th>
              <th>Rate</th>
            </tr>
          </thead>
          <tbody>
            {stores.map((s) => (
              <tr key={s.id}>
                <td>{s.name}</td>
                <td>{s.address}</td>
                <td>{Number(s.overall_rating) > 0 ? s.overall_rating : '—'}</td>
                <td>{s.user_rating ? s.user_rating : '—'}</td>
                <td>
                  <StarRating
                    value={s.user_rating || 0}
                    onChange={(val) => handleRate(s.id, val)}
                  />
                </td>
              </tr>
            ))}
            {stores.length === 0 && (
              <tr><td colSpan={5} style={{ textAlign: 'center', color: '#999' }}>No stores found</td></tr>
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
