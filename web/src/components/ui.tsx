import React from 'react';

export function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <div className={`bg-slate-900 border border-slate-800 rounded-lg p-4 ${className}`}>{children}</div>;
}

export function Btn({ children, onClick, variant = 'primary', disabled, className = '' }: {
  children: React.ReactNode; onClick?: () => void; variant?: 'primary' | 'ghost' | 'danger'; disabled?: boolean; className?: string;
}) {
  const v = variant === 'primary'
    ? 'bg-blue-600 hover:bg-blue-500 text-white'
    : variant === 'danger'
    ? 'bg-red-600 hover:bg-red-500 text-white'
    : 'bg-slate-800 hover:bg-slate-700 text-slate-200';
  return (
    <button disabled={disabled} onClick={onClick}
      className={`px-3 py-1.5 rounded text-sm font-medium disabled:opacity-50 ${v} ${className}`}>
      {children}
    </button>
  );
}

export function Pill({ kind, children }: { kind: string; children?: React.ReactNode }) {
  const map: Record<string, string> = {
    owned: 'bg-emerald-700 text-emerald-50',
    friendly: 'bg-green-800 text-green-100',
    neutral: 'bg-slate-700 text-slate-100',
    negative: 'bg-red-700 text-red-100',
    unknown: 'bg-slate-700 text-slate-300',
    positive: 'bg-emerald-700 text-emerald-50',
    critical: 'bg-red-700 text-red-100',
    warn: 'bg-amber-700 text-amber-100',
    info: 'bg-blue-700 text-blue-100',
  };
  const cls = map[kind] || 'bg-slate-700 text-slate-200';
  return <span className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${cls}`}>{children ?? kind}</span>;
}

export function H1({ children }: { children: React.ReactNode }) {
  return <h1 className="text-2xl font-semibold mb-4">{children}</h1>;
}
export function H2({ children }: { children: React.ReactNode }) {
  return <h2 className="text-lg font-semibold mb-2">{children}</h2>;
}

export function TextInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`bg-slate-800 border border-slate-700 rounded px-3 py-1.5 text-sm w-full ${props.className || ''}`} />;
}
export function TextArea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={`bg-slate-800 border border-slate-700 rounded px-3 py-1.5 text-sm w-full font-mono ${props.className || ''}`} />;
}
export function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={`bg-slate-800 border border-slate-700 rounded px-3 py-1.5 text-sm ${props.className || ''}`} />;
}
