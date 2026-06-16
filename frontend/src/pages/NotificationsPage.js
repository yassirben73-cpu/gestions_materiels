// ─── frontend/src/pages/NotificationsPage.js ─────────────────────────────────
import React, { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';
import { notificationService } from '../services/api';
import { useNotif } from '../context/NotifContext';
import { Pagination, LoadingSpinner, EmptyState, PageHeader } from '../components/common';
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';

// Map notification type to Bootstrap color + icon
const TYPE_CONFIG = {
  info:    { icon: 'bi-info-circle-fill',      colorClass: 'text-info',    bg: '#cffafe' },
  success: { icon: 'bi-check-circle-fill',     colorClass: 'text-success', bg: '#dcfce7' },
  warning: { icon: 'bi-exclamation-triangle-fill', colorClass: 'text-warning', bg: '#fef9c3' },
  danger:  { icon: 'bi-x-circle-fill',         colorClass: 'text-danger',  bg: '#fee2e2' },
};

export default function NotificationsPage() {
  const { fetchCount } = useNotif();   // Refresh bell badge after marking read

  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [onlyUnread, setOnlyUnread] = useState(false);
  const [markingAll, setMarkingAll] = useState(false);

  const fetchItems = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, per_page: 20 };
      if (onlyUnread) params.non_lues = 1;   // Backend filters unread only when this is set
      const { data } = await notificationService.getAll(params);
      setItems(data.data); setMeta(data);
    } catch { toast.error('Erreur chargement'); }
    finally { setLoading(false); }
  }, [page, onlyUnread]);

  useEffect(() => { fetchItems(); }, [fetchItems]);

  // Mark one notification as read and update badge
  const handleRead = async (item) => {
    if (item.lue) return;
    try {
      await notificationService.marquerLue(item.id);
      setItems(prev => prev.map(n => n.id === item.id ? { ...n, lue: true } : n));
      fetchCount();
    } catch { toast.error('Erreur'); }
  };

  // Mark ALL as read
  const handleReadAll = async () => {
    setMarkingAll(true);
    try {
      await notificationService.marquerToutesLues();
      setItems(prev => prev.map(n => ({ ...n, lue: true })));
      fetchCount();
      toast.success('Toutes les notifications marquées comme lues');
    } catch { toast.error('Erreur'); }
    finally { setMarkingAll(false); }
  };

  // Delete a single notification
  const handleDelete = async (id) => {
    try {
      await notificationService.delete(id);
      setItems(prev => prev.filter(n => n.id !== id));
      toast.success('Notification supprimée');
    } catch { toast.error('Erreur suppression'); }
  };

  const unreadCount = items.filter(n => !n.lue).length;

  return (
    <>
      <PageHeader
        title="Notifications"
        subtitle={meta ? `${meta.total} notification(s) — ${unreadCount} non lue(s)` : ''}
        actions={
          <div className="d-flex gap-2">
            {/* Toggle: show all or unread only */}
            <div className="form-check form-switch d-flex align-items-center gap-2 mb-0">
              <input
                className="form-check-input"
                type="checkbox"
                id="unreadSwitch"
                checked={onlyUnread}
                onChange={e => { setOnlyUnread(e.target.checked); setPage(1); }}
              />
              <label className="form-check-label fs-13" htmlFor="unreadSwitch">Non lues seulement</label>
            </div>
            <button className="btn btn-outline-primary btn-sm" onClick={handleReadAll} disabled={markingAll || unreadCount === 0}>
              {markingAll ? <span className="spinner-border spinner-border-sm me-1" /> : <i className="bi bi-check2-all me-1" />}
              Tout marquer lu
            </button>
          </div>
        }
      />

      <div className="card">
        {loading ? <LoadingSpinner /> : items.length === 0 ? (
          <EmptyState icon="bi-bell-slash" text={onlyUnread ? 'Aucune notification non lue' : 'Aucune notification'} />
        ) : (
          <div>
            {items.map((notif, idx) => {
              const cfg = TYPE_CONFIG[notif.type] || TYPE_CONFIG.info;
              return (
                <div
                  key={notif.id}
                  className={`d-flex align-items-start gap-3 p-4 ${idx < items.length - 1 ? 'border-bottom' : ''} ${!notif.lue ? '' : 'opacity-75'}`}
                  style={{ background: !notif.lue ? `${cfg.bg}44` : 'transparent', cursor: 'pointer', transition: 'background 0.2s' }}
                  onClick={() => handleRead(notif)}
                >
                  {/* Type icon */}
                  <div style={{ width: 38, height: 38, borderRadius: '50%', background: cfg.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <i className={`bi ${cfg.icon} ${cfg.colorClass}`} style={{ fontSize: 16 }} />
                  </div>

                  {/* Content */}
                  <div className="flex-1">
                    <div className="d-flex align-items-center gap-2 mb-1">
                      <span className="fw-700 fs-13">{notif.titre}</span>
                      {/* Unread indicator dot */}
                      {!notif.lue && <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#0d6efd', flexShrink: 0 }} />}
                    </div>
                    <p className="text-muted fs-13 mb-1">{notif.message}</p>
                    <span className="fs-12 text-muted">
                      {formatDistanceToNow(new Date(notif.created_at), { addSuffix: true, locale: fr })}
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="d-flex gap-1 flex-shrink-0" onClick={e => e.stopPropagation()}>
                    {!notif.lue && (
                      <button className="btn btn-sm btn-outline-primary" title="Marquer comme lu" onClick={() => handleRead(notif)}>
                        <i className="bi bi-check2" />
                      </button>
                    )}
                    <button className="btn btn-sm btn-outline-danger" title="Supprimer" onClick={() => handleDelete(notif.id)}>
                      <i className="bi bi-trash" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="p-3">
          <Pagination meta={meta} onPageChange={setPage} />
        </div>
      </div>
    </>
  );
}
