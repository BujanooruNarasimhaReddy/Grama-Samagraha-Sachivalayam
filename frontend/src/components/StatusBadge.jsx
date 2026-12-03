import React from 'react';

export default function StatusBadge({ status }) {
  const s = String(status || '').toLowerCase();
  let cls = 'badge-neutral';
  if (
    s.includes('approv') || s.includes('complet') || s.includes('operat') || s.includes('paid') ||
    s.includes('good') || s.includes('healthy') || s.includes('resolv') || s.includes('open') ||
    s.includes('active') || s.includes('present') || s.includes('verif') || s.includes('restor') ||
    s.includes('clear') || s.includes('disburs') || s.includes('available')
  ) {
    cls = 'badge-success';
  } else if (
    s.includes('pend') || s.includes('review') || s.includes('progress') || s.includes('sched') ||
    s.includes('process') || s.includes('fair') || s.includes('field') || s.includes('due') ||
    s.includes('forward') || s.includes('assign') || s.includes('water') || s.includes('subm')
  ) {
    cls = 'badge-warning';
  } else if (
    s.includes('reject') || s.includes('crit') || s.includes('escal') || s.includes('damage') ||
    s.includes('disput') || s.includes('overdue') || s.includes('absent') || s.includes('need') ||
    s.includes('closed') || s.includes('high')
  ) {
    cls = 'badge-danger';
  } else if (s.includes('publish') || s.includes('info') || s.includes('upcoming')) {
    cls = 'badge-info';
  }

  return <span className={`badge ${cls}`}>{status || 'N/A'}</span>;
}
