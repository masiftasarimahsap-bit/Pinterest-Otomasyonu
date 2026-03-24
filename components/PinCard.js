'use client';

export default function PinCard({ pin, onDelete }) {
  const statusLabels = {
    queued: 'Sırada',
    posted: 'Paylaşıldı',
    failed: 'Başarısız',
  };

  return (
    <div className="pin-card">
      {pin.image_url && (
        <img
          src={pin.image_url}
          alt={pin.title}
          className="pin-image"
          onError={(e) => {
            e.target.style.display = 'none';
          }}
        />
      )}
      <div className="pin-info">
        <div className="pin-title">{pin.title}</div>
        {pin.description && <div className="pin-desc">{pin.description}</div>}
        <div className="pin-meta">
          <span className={`pin-status ${pin.status}`}>
            {pin.status === 'queued' && '🕐'}
            {pin.status === 'posted' && '✅'}
            {pin.status === 'failed' && '❌'}
            {' '}{statusLabels[pin.status] || pin.status}
          </span>
          <div className="pin-actions">
            {onDelete && (
              <button
                className="delete"
                onClick={() => onDelete(pin.id)}
                title="Sil"
              >
                🗑️
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
