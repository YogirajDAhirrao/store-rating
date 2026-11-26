export default function StarRating({ value = 0, onChange, readonly = false }) {
  return (
    <div className="stars">
      {[1, 2, 3, 4, 5].map((n) => (
        <span
          key={n}
          className={n <= value ? 'filled' : ''}
          onClick={() => { if (!readonly && onChange) onChange(n); }}
          style={{ cursor: readonly ? 'default' : 'pointer' }}
        >
          ★
        </span>
      ))}
    </div>
  );
}
