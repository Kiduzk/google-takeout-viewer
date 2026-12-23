import React from 'react';

interface TabButtonProps {
  label: string;
  icon: React.ElementType;
  count: number;
  isActive: boolean;
  darkMode: boolean;
  onClick: () => void;
}

export const TabButton: React.FC<TabButtonProps> = ({
  label,
  icon: Icon,
  count,
  isActive,
  darkMode,
  onClick
}) => {
  return (
    <button
      onClick={onClick}
      aria-current={isActive ? 'page' : undefined}
      className={`tab-button ${
        isActive
          ? 'tab-button-active'
          : darkMode
            ? 'tab-button-inactive-dark'
            : 'tab-button-inactive-light'
      }`}
    >
      <Icon size={20} />
      <span>{label}</span>
      <span
        className={`tab-count ${
          isActive
            ? 'tab-count-active'
            : darkMode
              ? 'tab-count-inactive-dark'
              : 'tab-count-inactive-light'
        }`}
      >
        {count.toLocaleString()}
      </span>
    </button>
  );
};