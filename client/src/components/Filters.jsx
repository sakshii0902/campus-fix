import { CATEGORIES, STATUSES } from '../constants.js';

export default function Filters({ filters, onChange }) {
  const set = (key) => (e) => onChange({ ...filters, [key]: e.target.value });

  return (
    <div className="card filters" role="search" aria-label="Filter issues">
      <input type="search" aria-label="Search issues" placeholder="Search title, description, location..." value={filters.search} onChange={set('search')} />
      <select aria-label="Filter by status" value={filters.status} onChange={set('status')}>
        <option value="">All statuses</option>
        {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
      </select>
      <select aria-label="Filter by category" value={filters.category} onChange={set('category')}>
        <option value="">All categories</option>
        {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
      </select>
    </div>
  );
}
