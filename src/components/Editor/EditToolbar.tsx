'use client';

interface Props {
  isEditMode: boolean;
  onToggle: () => void;
}

export default function EditToolbar({ isEditMode, onToggle }: Props) {
  return (
    <button
      onClick={onToggle}
      className={`fixed top-4 right-4 z-50 flex items-center gap-2 px-4 py-2 rounded-full shadow-lg text-sm font-medium transition-colors ${
        isEditMode
          ? 'bg-blue-600 text-white hover:bg-blue-700'
          : 'bg-white text-slate-700 hover:bg-slate-50 border border-slate-200'
      }`}
      aria-label={isEditMode ? 'Exit edit mode' : 'Enter edit mode'}
    >
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
          d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"/>
      </svg>
      {isEditMode ? 'Done Editing' : 'Edit'}
    </button>
  );
}
