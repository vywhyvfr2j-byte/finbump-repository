import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useKeepsake } from '@/lib/keepsakeStore';
import { actStatus, urgencyScore } from '@/lib/keepsakeUtils';
import TopNav from '@/components/TopNav';
import ActRow from '@/components/ActRow';
import ActBulkBar from '@/components/acts/ActBulkBar';
import BulkEditSheet from '@/components/acts/BulkEditSheet';
import ActEditSheet from '@/components/acts/ActEditSheet';
import ActTemplates from '@/components/acts/ActTemplates';
import CreateVsTrackGuide from '@/components/acts/CreateVsTrackGuide';
import { ACT_TAGS } from '@/lib/actTags';
import { Plus, Home, ChevronDown, ListChecks } from 'lucide-react';
import { useI18n } from '@/lib/i18n/I18nContext';
import { useConfirm } from '@/components/ui/confirm-dialog';

export default function ActDetail() {
  const { t } = useI18n();
  const { acts, checkOffAct, uncheckAct, deleteAct, updateAct, people } = useKeepsake();
  const [selectMode, setSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState(() => new Set());
  const [tagFilter, setTagFilter] = useState('all');
  const [editSheetOpen, setEditSheetOpen] = useState(false);
  const [editAct, setEditAct] = useState(null);
  const [generalExpanded, setGeneralExpanded] = useState(false);
  // Acts ticked off from this page celebrate and then leave the list at once,
  // so one tap clears the row from view.
  const [clearedIds, setClearedIds] = useState(() => new Set());
  const navigate = useNavigate();
  const { confirm, confirmDialog } = useConfirm();
  const { actId } = useParams();
  const focusRef = useRef(null);

  // Deep-link target: when arriving at /acts/:actId (e.g. from a push
  // notification), open the edit sheet for that specific act so the user
  // lands on the exact reminder.
  useEffect(() => {
    if (!actId || focusRef.current === actId) return;
    const a = acts.find((x) => x.id === actId);
    if (a) {
      setEditAct(a);
      focusRef.current = actId;
    }
  }, [actId, acts]);

  const toggleSelect = useCallback((id) =>
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    }),
  []);
  const clearSelection = () => setSelectedIds(new Set());
  const handleToggle = useCallback((a) => {
    if (actStatus(a) === 'fresh') return uncheckAct(a.id);
    setClearedIds((prev) => new Set(prev).add(a.id));
    return checkOffAct(a.id);
  }, [checkOffAct, uncheckAct]);
  const handleEdit = useCallback((a) => setEditAct(a), []);
  const handleSelect = useCallback((a) => toggleSelect(a.id), [toggleSelect]);
  const handleDelete = useCallback(async (a) => {
    const answer = await confirm({ title: t('acts.confirmRemove', { name: a.name }), confirmLabel: t('common.remove') });
    if (answer) deleteAct(a.id);
  }, [deleteAct, t, confirm]);
  const exitSelectMode = () => {
    setSelectMode(false);
    clearSelection();
  };
  const markSelectedComplete = () => {
    const completed = [...selectedIds].filter((id) => {
      const a = acts.find((x) => x.id === id);
      return a && actStatus(a) !== 'fresh';
    });
    completed.forEach((id) => checkOffAct(id));
    setClearedIds((prev) => new Set([...prev, ...completed]));
    clearSelection();
  };

  const deleteSelected = async () => {
    const ids = [...selectedIds];
    if (ids.length === 0) return;
    const answer = await confirm({
      title: t('acts.confirmRemoveMultiple', { count: ids.length, s: ids.length === 1 ? '' : 's' }),
      confirmLabel: t('common.remove'),
    });
    if (!answer) return;
    ids.forEach((id) => deleteAct(id));
    clearSelection();
  };

  const applyBulkEdit = (patch) => {
    [...selectedIds].forEach((id) => updateAct(id, patch));
    clearSelection();
  };

  const filtered = useMemo(() => {
    const byUrgency = (a, b) => urgencyScore(b) - urgencyScore(a);
    const sorted = [...acts].sort(byUrgency);
    let result = sorted;
    if (tagFilter !== 'all') result = result.filter((a) => a.tag === tagFilter);
    return result;
  }, [acts, tagFilter]);

  // Rows the user has just ticked off leave the list — and come back if the
  // completion is undone from the toast, since an act carrying a stored
  // completion is held out of the list. Keyed on the saved completion rather
  // than on the status, because a one-time act keeps its due-date status after
  // being ticked off.
  const listActs = useMemo(
    () => filtered.filter((a) => !(clearedIds.has(a.id) && a.lastCompleted)),
    [filtered, clearedIds]
  );

  const groups = useMemo(() => {
    const map = new Map();
    listActs.forEach((act) => {
      const person = people.find((p) => p.id === act.personId);
      const key = person ? (person.preferredName || person.name) : (act.person || '');
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(act);
    });
    return [...map.entries()].sort(([a], [b]) => (a === '' ? -1 : b === '' ? 1 : a.localeCompare(b)));
  }, [listActs, people]);

  return (
    <div className={`min-h-[100dvh] bg-background max-w-[440px] sm:max-w-[600px] lg:max-w-[680px] mx-auto ${selectMode && selectedIds.size > 0 ? 'pb-44' : 'pb-[calc(5.5rem_+_env(safe-area-inset-bottom))]'}`}>
      <TopNav
        title={t('acts.title')}
        subtitle={t('acts.subtitle')}
        back={false}
        right={
          <>
            <button onClick={() => navigate('/')} className="flex items-center justify-center w-11 h-11 rounded-full hover:bg-secondary/60 " aria-label={t('nav.home')}>
              <Home size={20} />
            </button>
            <button onClick={() => navigate('/add-act')} className="flex items-center justify-center w-11 h-11 rounded-full text-primary hover:bg-secondary/60 " aria-label={t('acts.addActAria')}>
              <Plus size={20} />
            </button>
          </>
        }
      />

      <div className="relative">
      <div className="px-5 mt-2">
        <p className="font-display text-sm font-bold text-rose-900 text-center w-full tracking-wide italic mb-2 whitespace-pre-line">{t('acts.tagline')}</p>
        <p className="text-sm text-muted-foreground leading-relaxed mb-4">
          {t('acts.intro')}
        </p>

        {/* The template picker creates acts, so it lives inside the Create card
            rather than sitting loose between the two halves of the page. */}
        <CreateVsTrackGuide>
          <ActTemplates />
        </CreateVsTrackGuide>

        {/* The tracking workspace — the controls and the list live in one
            encased block, so the page reads as three areas: coral is Create,
            green is the tick legend, this indigo is the list you work in. */}
        <div className="rounded-2xl border border-indigo-400/40 bg-indigo-500/10 p-3.5">
        <div className="flex items-start gap-3 mb-3">
          <span className="shrink-0 w-10 h-10 rounded-full bg-indigo-500 text-primary-foreground flex items-center justify-center shadow-card">
            <ListChecks size={20} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-indigo-600 dark:text-indigo-300">
              Step 2 · Track
            </p>
            <h3 className="font-display text-sm font-semibold leading-tight">
              Acts you are tracking
            </h3>
            <p className="text-xs text-muted-foreground mt-1 leading-snug">
              These are reminders you already created. Filter them by category, then tick the green ✓
              when you have done one.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-3">
          <button
            onClick={() => setTagFilter('all')}
            className={`px-3 py-1 rounded-full text-xs font-medium  ${
              tagFilter === 'all' ? 'bg-foreground text-background' : 'bg-secondary text-secondary-foreground'
            }`}
          >
            All categories
          </button>
          {ACT_TAGS.map((t) => (
            <button
              key={t.key}
              onClick={() => setTagFilter(t.key)}
              className={`px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1.5  ${
                tagFilter === t.key ? 'bg-foreground text-background' : 'bg-secondary text-secondary-foreground'
              }`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${t.dot}`} />
              {t.label}
            </button>
          ))}
        </div>

        <div className="rounded-xl bg-card/80 border border-border/70 px-3 py-3">
        <div className="space-y-6">
          {groups.map(([person, group]) => {
            const isGeneral = person === '';
            const neverDone = isGeneral ? group.filter((a) => !a.lastCompleted) : [];
            const showLimit = isGeneral && !generalExpanded && neverDone.length > 3;
            let ndCount = 0;
            const displayGroup = showLimit
              ? group.filter((a) => {
                  if (a.lastCompleted) return true;
                  if (ndCount < 3) { ndCount++; return true; }
                  return false;
                })
              : group;
            return (
            <div key={person}>
              {person && (
                <h2 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2.5">{person}</h2>
              )}
              <div className="space-y-2.5">
                {displayGroup.map((act) => (
                 <ActRow
                   key={act.id}
                   act={act}
                   selectable={selectMode}
                   selected={selectedIds.has(act.id)}
                   onSelect={handleSelect}
                   onToggle={handleToggle}
                   onEdit={handleEdit}
                   onDelete={handleDelete}
                   onSchedule={handleEdit}
                   personName={person}
                   stacked
                 />
                ))}
              </div>
              {showLimit && (
                <button
                  onClick={() => setGeneralExpanded(true)}
                  className="w-full flex items-center justify-center gap-1.5 py-2 mt-1.5 text-sm font-medium text-primary hover:text-primary/80 "
                >
                  {t('acts.viewAllCount', { count: neverDone.length })}
                  <ChevronDown size={16} />
                </button>
              )}
            </div>
            );
          })}
          {listActs.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <p className="font-medium">{t('acts.nothingOverdue')}</p>
              <p className="text-sm mt-1">{t('acts.allCaughtUp')}</p>
            </div>
          )}

        </div>
        </div>
        </div>
      </div>
      </div>

      <div className="fixed inset-x-0 bottom-20 z-30 flex justify-end pr-4 pointer-events-none" style={{ maxWidth: '440px', margin: '0 auto' }}>
        <button
          onClick={() => navigate('/add-act')}
          className="pointer-events-auto w-14 h-14 rounded-full bg-primary text-primary-foreground shadow-lg flex items-center justify-center hover:bg-primary/90  "
          aria-label={t('acts.addActAria')}
          title={t('acts.addActTitle')}
        >
          <span className="text-3xl font-light leading-none" style={{ color: '#FBF6EE' }}>+</span>
        </button>
      </div>

      <ActBulkBar
        count={selectedIds.size}
        onMarkComplete={markSelectedComplete}
        onClear={clearSelection}
        onDelete={deleteSelected}
        onEdit={() => setEditSheetOpen(true)}
      />

      <BulkEditSheet
        open={editSheetOpen}
        onOpenChange={setEditSheetOpen}
        count={selectedIds.size}
        people={people}
        onApply={applyBulkEdit}
      />

      <ActEditSheet
        act={editAct}
        people={people}
        onClose={() => setEditAct(null)}
        onSave={updateAct}
        onDelete={deleteAct}
      />
      {confirmDialog}
    </div>
  );
}