export function StarDisplay({ value, count, emptyText = 'No ratings' }) {
  if (value == null) {
    return <span style={{ color: '#888', fontSize: '13px' }}>{emptyText}</span>;
  }

  const rounded = Math.round(value);
  return (
    <span>
      {[1, 2, 3, 4, 5].map((star) => (
        <span key={star} className={star <= rounded ? 'star-gold' : 'star-gray'}>
          ★
        </span>
      ))}{' '}
      <strong>{Number(value).toFixed(1)}</strong>
      {typeof count === 'number' && (
        <span style={{ color: '#666', fontSize: '12px' }}> ({count})</span>
      )}
    </span>
  );
}

export function StarSelector({ value, onChange }) {
  return (
    <div className="star-picker">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          onClick={() => onChange(star)}
          className={`star-btn ${star <= (value || 0) ? 'active star-gold' : 'star-gray'}`}
          aria-label={`Rate ${star} out of 5`}
        >
          ★
        </button>
      ))}
      <span style={{ fontSize: '14px', marginLeft: '6px' }}>
        {value ? `${value} / 5` : 'Select 1 to 5'}
      </span>
    </div>
  );
}
