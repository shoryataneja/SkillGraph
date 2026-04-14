'use client';

interface Props {
  onZoomIn: () => void;
  onZoomOut: () => void;
  onFit: () => void;
}

export default function Controls({ onZoomIn, onZoomOut, onFit }: Props) {
  return (
    <div
      className="flex flex-col gap-1 backdrop-blur rounded-lg p-1 shadow-lg"
      style={{ background: 'var(--bg-hover)', border: '1px solid var(--border)' }}
    >
      {[
        { label: '+', title: 'Zoom in',       action: onZoomIn  },
        { label: '−', title: 'Zoom out',      action: onZoomOut },
        { label: '⊡', title: 'Fit to screen', action: onFit     },
      ].map(({ label, title, action }) => (
        <button
          key={title}
          onClick={action}
          title={title}
          className="w-8 h-8 flex items-center justify-center rounded transition-colors text-sm font-medium"
          style={{ color: 'var(--text-secondary)' }}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
