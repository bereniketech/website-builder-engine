'use client';

const BUSINESS_TYPES = [
  '', 'Restaurant', 'Gym / Fitness', 'Law Firm', 'Medical / Clinic', 'Real Estate', 'Salon / Spa',
  'Retail Store', 'Consulting', 'Photography', 'Construction', 'Cleaning Services', 'Tutoring',
  'Event Planning', 'Tech Startup', 'E-commerce', 'Non-Profit', 'Other',
];

interface Props { value: string; onChange: (v: string) => void; }

export default function BusinessTypeSelect({ value, onChange }: Props) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-1">Business Type</label>
      <select
        value={value}
        onChange={e => onChange(e.target.value)}
        className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        {BUSINESS_TYPES.map(t => <option key={t} value={t.toLowerCase()}>{t || 'Select type...'}</option>)}
      </select>
    </div>
  );
}
