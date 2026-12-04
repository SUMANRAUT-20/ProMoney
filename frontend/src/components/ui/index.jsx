import { useEffect } from 'react';
import { X } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import { money } from '../../utils/formatters';

export function PageHeading({ title, subtitle, action }) {
  return (
    <div className="page-heading">
      <div>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {action && <div className="page-action">{action}</div>}
    </div>
  );
}

export function Metric({ icon: Icon, label, value, small, accent = false }) {
  return (
    <div className={accent ? 'metric card card-accent' : 'metric card'}>
      <span className="metric-icon">
        <Icon size={21} />
      </span>
      <div>
        <div className="metric-label">{label}</div>
        <div className="metric-number">{value}</div>
        {small && <div className="muted small">{small}</div>}
      </div>
    </div>
  );
}

export function ProgressBar({ current, target, color = 'green' }) {
  const percent = target > 0 ? Math.min(100, Math.max(0, (current / target) * 100)) : 0;
  return (
    <div
      className={`progress-track ${color}`}
      role="progressbar"
      aria-valuenow={Math.round(percent)}
      aria-valuemin="0"
      aria-valuemax="100"
    >
      <span style={{ width: `${percent}%` }} />
    </div>
  );
}

export function Modal({ title, onClose, inactive = false, children }) {
  const { t } = useFinance();
  useEffect(() => {
    if (inactive) return;
    const keyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', keyDown);
    return () => window.removeEventListener('keydown', keyDown);
  }, [onClose, inactive]);

  return (
    <div
      className="modal-backdrop"
      inert={inactive ? '' : undefined}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <section className="modal card" role="dialog" aria-modal={!inactive} aria-label={title}>
        <div className="modal-heading">
          <h2>{title}</h2>
          <button className="icon-button" type="button" onClick={onClose} aria-label={t('common.close')}>
            <X size={20} />
          </button>
        </div>
        {children}
      </section>
    </div>
  );
}

export function EmptyState({ icon = '✨', title, description, action }) {
  return (
    <div className="empty-state">
      <div className="empty-icon" aria-hidden="true">{icon}</div>
      <h3>{title}</h3>
      {description && <p>{description}</p>}
      {action && <div className="empty-actions">{action}</div>}
    </div>
  );
}

export function Amount({ amount, type }) {
  return (
    <span className={type === 'income' ? 'positive' : 'negative'}>
      {type === 'income' ? '+' : '−'}
      {money(Math.abs(Number(amount || 0)))}
    </span>
  );
}
