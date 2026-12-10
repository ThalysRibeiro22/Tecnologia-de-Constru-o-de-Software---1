import React from 'react';

export default function Stat({ value, label, active = false, highlight = false, onClick }) {
  const classes = ['stat', active && 'stat-active', highlight && value > 0 && 'stat-highlight'].filter(Boolean).join(' ');
  return <button type="button" className={classes} onClick={onClick} aria-pressed={active} aria-label={`${label}: ${value}. Filtrar a lista`}><span>{value}</span><small>{label}</small></button>;
}
