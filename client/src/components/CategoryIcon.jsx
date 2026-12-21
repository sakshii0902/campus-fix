const icons = {
  water: <><path d="M12 3s6 6.4 6 11a6 6 0 1 1-12 0c0-4.6 6-11 6-11Z" /><path d="M9 15a3 3 0 0 0 3 3" /></>,
  electricity: <path d="m13 2-8 12h6l-1 8 9-13h-6l1-7Z" />,
  wifi: <><path d="M3 9a14 14 0 0 1 18 0M6.5 12.5a9 9 0 0 1 11 0M10 16a4 4 0 0 1 4 0" /><circle cx="12" cy="19" r="1" fill="currentColor" stroke="none" /></>,
  hostel: <><path d="M4 21V5l8-3 8 3v16M8 9h2m4 0h2M8 13h2m4 0h2M10 21v-4h4v4" /></>,
  classroom: <><path d="M3 20h18M5 17V5h14v12M8 9h3m2 0h3m-8 4h3m2 0h3" /><path d="M10 17v-2h4v2" /></>,
};

export default function CategoryIcon({ category }) {
  return (
    <span className={`category-icon category-icon-${category}`} aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        {icons[category] || <><circle cx="12" cy="12" r="9" /><path d="M12 8v8m-4-4h8" /></>}
      </svg>
    </span>
  );
}
