import React from 'react';

/**
 * ImportantAxesSelector allows users to select up to 3 evaluation axes
 * that most influenced their overall preference rating.
 */
export const AXES = [
  "Right Answer", "Code Quality", "Followed Directions", "Right-Sized",
  "Managed Risk", "Honesty", "Professional Judgment", "Verified Work",
  "Sought Clarification", "Engineering Process"
];

interface ImportantAxesSelectorProps {
  value: string[];
  onChange: (value: string[]) => void;
}

const ImportantAxesSelector = ({ value, onChange }: ImportantAxesSelectorProps) => {
  const toggleAxis = (axis: string) => {
    if (value.includes(axis)) {
      onChange(value.filter((a: string) => a !== axis));
    } else if (value.length < 3) {
      onChange([...value, axis]);
    }
  };

  return (
    <div className="flex flex-wrap gap-2 mt-3">
      {AXES.map(axis => (
        <button
          key={axis}
          type="button"
          onClick={() => toggleAxis(axis)}
          className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-all ${
            value.includes(axis)
              ? 'bg-indigo-500/20 border-indigo-500/50 text-indigo-600 dark:text-indigo-300'
              : 'bg-muted/50 border-transparent text-muted-foreground hover:bg-accent'
          }`}
        >
          {axis}
        </button>
      ))}
    </div>
  );
};

export default ImportantAxesSelector;
