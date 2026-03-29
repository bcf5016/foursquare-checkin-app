import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaList, FaSearch, FaSort, FaSortUp, FaSortDown, FaFilter, FaTimes } from 'react-icons/fa';
import checkinService from '../../services/checkinService';
import { formatDateTime } from '../../utils/formatters';

const SORT_FIELDS = {
  name: 'name',
  category: 'category',
  city: 'city',
  state: 'state',
  checkin_count: 'checkin_count',
  last_visit_date: 'last_visit_date',
  first_visit_date: 'first_visit_date',
};

const AllPlacesPage = () => {
  const navigate = useNavigate();
  const [venues, setVenues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sortField, setSortField] = useState('name');
  const [sortDir, setSortDir] = useState('asc');

  // Filter state
  const [filterCategory, setFilterCategory] = useState('');
  const [filterState, setFilterState] = useState('');
  const [filterMinVisits, setFilterMinVisits] = useState('');
  const [filterMaxVisits, setFilterMaxVisits] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const data = await checkinService.getSortedVenues('alphabetical', 9999);
        setVenues(data);
      } catch (err) {
        console.error('Failed to load venues:', err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  // Derive unique options from data
  const categories = useMemo(() => {
    const set = new Set(venues.map((v) => v.category).filter(Boolean));
    return [...set].sort();
  }, [venues]);

  const states = useMemo(() => {
    const set = new Set(venues.map((v) => v.state).filter(Boolean));
    return [...set].sort();
  }, [venues]);

  const activeFilterCount = [filterCategory, filterState, filterMinVisits, filterMaxVisits].filter(Boolean).length;

  const clearFilters = () => {
    setFilterCategory('');
    setFilterState('');
    setFilterMinVisits('');
    setFilterMaxVisits('');
    setSearch('');
  };

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir('asc');
    }
  };

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    const minV = filterMinVisits !== '' ? parseInt(filterMinVisits) : null;
    const maxV = filterMaxVisits !== '' ? parseInt(filterMaxVisits) : null;

    return venues.filter((v) => {
      if (q && !(
        v.name.toLowerCase().includes(q) ||
        (v.category || '').toLowerCase().includes(q) ||
        (v.city || '').toLowerCase().includes(q) ||
        (v.state || '').toLowerCase().includes(q)
      )) return false;

      if (filterCategory && v.category !== filterCategory) return false;
      if (filterState && v.state !== filterState) return false;

      const count = parseInt(v.checkin_count) || 0;
      if (minV !== null && count < minV) return false;
      if (maxV !== null && count > maxV) return false;

      return true;
    });
  }, [venues, search, filterCategory, filterState, filterMinVisits, filterMaxVisits]);

  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => {
      let aVal = a[sortField] ?? '';
      let bVal = b[sortField] ?? '';

      if (sortField === 'checkin_count') {
        aVal = parseInt(aVal) || 0;
        bVal = parseInt(bVal) || 0;
        return sortDir === 'asc' ? aVal - bVal : bVal - aVal;
      }

      if (sortField === 'last_visit_date' || sortField === 'first_visit_date') {
        aVal = aVal ? new Date(aVal).getTime() : 0;
        bVal = bVal ? new Date(bVal).getTime() : 0;
        return sortDir === 'asc' ? aVal - bVal : bVal - aVal;
      }

      aVal = aVal.toString().toLowerCase();
      bVal = bVal.toString().toLowerCase();
      if (aVal < bVal) return sortDir === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
  }, [filtered, sortField, sortDir]);

  const SortIcon = ({ field }) => {
    if (sortField !== field) return <FaSort size={12} color="#bbb" style={{ marginLeft: 4 }} />;
    return sortDir === 'asc'
      ? <FaSortUp size={12} color="#3388ff" style={{ marginLeft: 4 }} />
      : <FaSortDown size={12} color="#3388ff" style={{ marginLeft: 4 }} />;
  };

  const getFrequencyColor = (count) => {
    const n = parseInt(count);
    if (n === 1) return '#3388ff';
    if (n === 2) return '#5599ff';
    if (n <= 4) return '#ffaa00';
    if (n <= 7) return '#ff7700';
    return '#ff4444';
  };

  if (loading) {
    return (
      <div style={styles.loading}>
        <div>Loading places...</div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div style={styles.titleRow}>
          <FaList size={28} color="#3388ff" />
          <h1 style={styles.title}>All Places</h1>
          <span style={styles.count}>{sorted.length} of {venues.length}</span>
          {activeFilterCount > 0 && (
            <button onClick={clearFilters} style={styles.clearBtn}>
              <FaTimes size={11} /> Clear filters ({activeFilterCount})
            </button>
          )}
        </div>

        {/* Search */}
        <div style={styles.searchRow}>
          <FaSearch size={14} color="#999" style={styles.searchIcon} />
          <input
            type="text"
            placeholder="Search by name, category, city, or state..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={styles.searchInput}
          />
        </div>

        {/* Filters */}
        <div style={styles.filtersRow}>
          <div style={styles.filterIcon}>
            <FaFilter size={13} color="#888" />
            <span style={styles.filterLabel}>Filter:</span>
          </div>

          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            style={filterCategory ? { ...styles.select, ...styles.selectActive } : styles.select}
          >
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          <select
            value={filterState}
            onChange={(e) => setFilterState(e.target.value)}
            style={filterState ? { ...styles.select, ...styles.selectActive } : styles.select}
          >
            <option value="">All states</option>
            {states.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>

          <div style={styles.visitsRange}>
            <input
              type="number"
              min="1"
              placeholder="Min visits"
              value={filterMinVisits}
              onChange={(e) => setFilterMinVisits(e.target.value)}
              style={filterMinVisits ? { ...styles.numberInput, ...styles.selectActive } : styles.numberInput}
            />
            <span style={styles.rangeSep}>–</span>
            <input
              type="number"
              min="1"
              placeholder="Max visits"
              value={filterMaxVisits}
              onChange={(e) => setFilterMaxVisits(e.target.value)}
              style={filterMaxVisits ? { ...styles.numberInput, ...styles.selectActive } : styles.numberInput}
            />
          </div>
        </div>
      </div>

      <div style={styles.tableWrapper}>
        <table style={styles.table}>
          <thead>
            <tr style={styles.thead}>
              <th style={styles.th}>#</th>
              <th style={{ ...styles.th, cursor: 'pointer' }} onClick={() => handleSort('name')}>
                Name <SortIcon field="name" />
              </th>
              <th style={{ ...styles.th, cursor: 'pointer' }} onClick={() => handleSort('category')}>
                Category <SortIcon field="category" />
              </th>
              <th style={{ ...styles.th, cursor: 'pointer' }} onClick={() => handleSort('city')}>
                City <SortIcon field="city" />
              </th>
              <th style={{ ...styles.th, cursor: 'pointer' }} onClick={() => handleSort('state')}>
                State <SortIcon field="state" />
              </th>
              <th style={{ ...styles.th, cursor: 'pointer', textAlign: 'center' }} onClick={() => handleSort('checkin_count')}>
                Visits <SortIcon field="checkin_count" />
              </th>
              <th style={{ ...styles.th, cursor: 'pointer' }} onClick={() => handleSort('last_visit_date')}>
                Last Visit <SortIcon field="last_visit_date" />
              </th>
              <th style={{ ...styles.th, cursor: 'pointer' }} onClick={() => handleSort('first_visit_date')}>
                First Visit <SortIcon field="first_visit_date" />
              </th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((venue, idx) => (
              <tr
                key={venue.id}
                style={styles.row}
                onClick={() => navigate(`/venues/${venue.id}`)}
                onMouseEnter={(e) => (e.currentTarget.style.background = '#f0f7ff')}
                onMouseLeave={(e) => (e.currentTarget.style.background = idx % 2 === 0 ? 'white' : '#fafafa')}
              >
                <td style={{ ...styles.td, color: '#999', width: 40 }}>{idx + 1}</td>
                <td style={{ ...styles.td, fontWeight: '500', color: '#222' }}>{venue.name}</td>
                <td style={{ ...styles.td, color: '#666' }}>{venue.category || '—'}</td>
                <td style={{ ...styles.td, color: '#666' }}>{venue.city || '—'}</td>
                <td style={{ ...styles.td, color: '#666' }}>{venue.state || '—'}</td>
                <td style={{ ...styles.td, textAlign: 'center' }}>
                  <span style={{
                    ...styles.badge,
                    backgroundColor: getFrequencyColor(venue.checkin_count),
                  }}>
                    {venue.checkin_count}
                  </span>
                </td>
                <td style={{ ...styles.td, color: '#666', fontSize: 13 }}>
                  {venue.last_visit_date ? formatDateTime(venue.last_visit_date) : '—'}
                </td>
                <td style={{ ...styles.td, color: '#999', fontSize: 13 }}>
                  {venue.first_visit_date ? formatDateTime(venue.first_visit_date) : '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {sorted.length === 0 && (
          <div style={styles.empty}>No places match your filters.</div>
        )}
      </div>
    </div>
  );
};

const styles = {
  container: {
    padding: '32px 20px',
    maxWidth: '1400px',
    margin: '0 auto',
    minHeight: 'calc(100vh - 73px)',
    background: '#f5f5f5',
  },
  header: {
    background: 'white',
    borderRadius: '12px',
    padding: '24px',
    marginBottom: '24px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  },
  titleRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    marginBottom: '16px',
  },
  title: {
    margin: 0,
    fontSize: '28px',
    fontWeight: 'bold',
    color: '#333',
  },
  count: {
    fontSize: '14px',
    color: '#999',
  },
  clearBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '5px',
    background: '#fff0f0',
    color: '#d44',
    border: '1px solid #f5c0c0',
    borderRadius: '6px',
    padding: '4px 10px',
    fontSize: '12px',
    cursor: 'pointer',
    fontWeight: '500',
  },
  searchRow: {
    display: 'flex',
    alignItems: 'center',
    position: 'relative',
    marginBottom: '12px',
  },
  searchIcon: {
    position: 'absolute',
    left: 12,
  },
  searchInput: {
    width: '100%',
    padding: '10px 12px 10px 36px',
    border: '1px solid #ddd',
    borderRadius: '8px',
    fontSize: '14px',
    outline: 'none',
    boxSizing: 'border-box',
  },
  filtersRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    flexWrap: 'wrap',
  },
  filterIcon: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
  },
  filterLabel: {
    fontSize: '13px',
    color: '#888',
    fontWeight: '500',
  },
  select: {
    padding: '7px 10px',
    border: '1px solid #ddd',
    borderRadius: '6px',
    fontSize: '13px',
    background: 'white',
    cursor: 'pointer',
    color: '#555',
    outline: 'none',
  },
  selectActive: {
    borderColor: '#3388ff',
    color: '#3388ff',
    background: '#f0f7ff',
  },
  visitsRange: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
  },
  numberInput: {
    padding: '7px 10px',
    border: '1px solid #ddd',
    borderRadius: '6px',
    fontSize: '13px',
    width: 100,
    outline: 'none',
    color: '#555',
  },
  rangeSep: {
    color: '#aaa',
    fontSize: '14px',
  },
  tableWrapper: {
    background: 'white',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    overflow: 'auto',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: '14px',
  },
  thead: {
    background: '#f8f8f8',
    borderBottom: '2px solid #eee',
  },
  th: {
    padding: '12px 16px',
    textAlign: 'left',
    fontWeight: '600',
    color: '#555',
    userSelect: 'none',
    whiteSpace: 'nowrap',
  },
  row: {
    cursor: 'pointer',
    borderBottom: '1px solid #f0f0f0',
    transition: 'background 0.1s',
  },
  td: {
    padding: '11px 16px',
    maxWidth: 220,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  badge: {
    display: 'inline-block',
    color: 'white',
    fontWeight: 'bold',
    fontSize: '12px',
    padding: '2px 10px',
    borderRadius: '12px',
    minWidth: 28,
    textAlign: 'center',
  },
  empty: {
    padding: '48px',
    textAlign: 'center',
    color: '#999',
  },
  loading: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    height: 'calc(100vh - 73px)',
    fontSize: '18px',
  },
};

export default AllPlacesPage;
