import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown } from 'lucide-react';

export interface Option {
  value: string;
  label: string;
}

interface CustomSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: Option[];
  placeholder?: string;
  style?: React.CSSProperties;
  className?: string;
}

export default function CustomSelect({ value, onChange, options, placeholder = 'Select...', style, className }: CustomSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [rect, setRect] = useState<DOMRect | null>(null);

  const updatePosition = () => {
    if (containerRef.current) {
      setRect(containerRef.current.getBoundingClientRect());
    }
  };

  useEffect(() => {
    if (isOpen) {
      updatePosition();
      const handleScroll = () => updatePosition();
      window.addEventListener('resize', handleScroll);
      document.addEventListener('scroll', handleScroll, true); // true to capture scroll on any element
      return () => {
        window.removeEventListener('resize', handleScroll);
        document.removeEventListener('scroll', handleScroll, true);
      };
    }
  }, [isOpen]);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const isInsideContainer = containerRef.current && containerRef.current.contains(event.target as Node);
      const isInsideDropdown = dropdownRef.current && dropdownRef.current.contains(event.target as Node);
      if (!isInsideContainer && !isInsideDropdown) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  const selectedOption = options.find((opt) => opt.value === value);

  return (
    <div
      ref={containerRef}
      style={{ position: 'relative', width: '100%', ...style }}
      className={className}
    >
      <button
        type="button"
        className="input-field"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          cursor: 'pointer',
          background: 'var(--glass-bg)',
          textAlign: 'left',
          width: '100%',
        }}
        onClick={() => setIsOpen((prev) => !prev)}
      >
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown size={16} style={{ color: 'var(--text-tertiary)', flexShrink: 0, marginLeft: 8 }} />
      </button>

      {isOpen && rect && createPortal(
        <div
          ref={dropdownRef}
          className="glass-card custom-select-dropdown"
          style={{
            position: 'fixed',
            top: rect.bottom + 210 > window.innerHeight ? rect.top - 204 : rect.bottom + 4,
            left: rect.left,
            width: rect.width,
            zIndex: 99999,
            padding: '4px',
            maxHeight: '200px',
            overflowY: 'auto',
            background: 'var(--bg-secondary)',
            animation: 'scaleIn 0.15s ease-out forwards',
            transformOrigin: rect.bottom + 210 > window.innerHeight ? 'bottom center' : 'top center',
            boxShadow: 'var(--shadow-lg)',
          }}
        >
          {options.length === 0 ? (
            <div style={{ padding: '8px 12px', color: 'var(--text-tertiary)', fontSize: '0.875rem' }}>
              No options
            </div>
          ) : (
            options.map((option) => (
              <div
                key={option.value}
                onClick={() => {
                  onChange(option.value);
                  setIsOpen(false);
                }}
                style={{
                  padding: '8px 12px',
                  cursor: 'pointer',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.875rem',
                  color: value === option.value ? 'white' : 'var(--text-primary)',
                  background: value === option.value ? 'var(--accent-primary)' : 'transparent',
                  transition: 'background 0.15s',
                }}
                onMouseEnter={(e) => {
                  if (value !== option.value) {
                    e.currentTarget.style.background = 'var(--glass-hover)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (value !== option.value) {
                    e.currentTarget.style.background = 'transparent';
                  }
                }}
              >
                {option.label}
              </div>
            ))
          )}
        </div>,
        document.body
      )}
    </div>
  );
}
