import React, { useState, useMemo } from 'react';
import { useKeepsake } from '@/lib/keepsakeStore';
import { useEnsureEntities } from '@/hooks/useEnsureEntities';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import ResponsiveSelect from '@/components/ui/responsive-select';
import { useI18n } from '@/lib/i18n/I18nContext';

// Overall goals bar graph showing goals completed per month for the past 6
// months. A filter dropdown lets the user choose "all" or any individual
// connection (including partner/spouse, who is a Person in the people list).
export default function GoalsBarChart() {
  useEnsureEntities(['goals']);
  const { t } = useI18n();
  const { goals, people } = useKeepsake();
  const [filter, setFilter] = useState('all');

  const connections = useMemo(
    () => people.map((p) => ({ id: p.id, name: p.preferredName || p.name || t('goals.unknown') })),
    [people]
  );

  const filteredGoals = useMemo(() => {
    if (filter === 'all') return goals;
    return goals.filter((g) => (g.personId || '') === filter);
  }, [goals, filter]);

  const chartData = useMemo(() => {
    const months = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push({
        key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`,
        label: d.toLocaleDateString(undefined, { month: 'short' }),
        count: 0,
      });
    }
    for (const g of filteredGoals) {
      if (!g.done) continue;
      const dateStr = g.completedAt || g.updated_date || g.created_date;
      if (!dateStr) continue;
      const d = new Date(dateStr);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const m = months.find((mo) => mo.key === key);
      if (m) m.count++;
    }
    return months;
  }, [filteredGoals]);

  const totalCompleted = chartData.reduce((s, m) => s + m.count, 0);

  // Completed goals for every connection, over the same six months the chart
  // covers, so each person's number adds up to the total shown above. People
  // with none are still listed (with 0) so the whole connections list is
  // accounted for, not just the ones who happen to have goals.
  const perPerson = useMemo(() => {
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth() - 5, 1);
    const counts = new Map();
    for (const g of goals) {
      if (!g.done || !g.personId) continue;
      const dateStr = g.completedAt || g.updated_date || g.created_date;
      if (!dateStr) continue;
      if (new Date(dateStr) < start) continue;
      counts.set(g.personId, (counts.get(g.personId) || 0) + 1);
    }
    return connections
      .map((c) => ({ ...c, count: counts.get(c.id) || 0 }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  }, [goals, connections]);

  return (
    <div className="rounded-2xl border border-border bg-card p-4 space-y-3 mb-6">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-sm font-semibold">{t('goals.completed')}</h2>
        <ResponsiveSelect
          value={filter}
          onValueChange={setFilter}
          options={[
            { value: 'all', label: t('goals.allConnections') },
            ...connections.map((c) => ({ value: c.id, label: c.name })),
          ]}
          ariaLabel={t('goals.filterAria')}
          className="w-[150px] h-8 text-xs"
        />
      </div>
      <div className="text-xs text-muted-foreground">
        {totalCompleted === 1 ? t('goals.completedSingle', { count: totalCompleted }) : t('goals.completedPlural', { count: totalCompleted })}
      </div>
      <ResponsiveContainer width="100%" height={180}>
        <BarChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
          <XAxis dataKey="label" tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
          <YAxis allowDecimals={false} tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
          <Tooltip
            contentStyle={{
              backgroundColor: 'hsl(var(--card))',
              border: '1px solid hsl(var(--border))',
              borderRadius: '8px',
              fontSize: '12px',
            }}
          />
          <Bar dataKey="count" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
      {perPerson.length > 0 && (
        <div className="border-t border-border pt-3">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground mb-2">
            {t('goals.byPerson')}
          </p>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-1.5">
            {perPerson.map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-2 text-sm">
                <span className="truncate">{p.name}</span>
                <span className="shrink-0 min-w-7 text-center rounded-full bg-secondary px-2 py-0.5 text-xs font-semibold tabular-nums">
                  {p.count}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}