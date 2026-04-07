import React, { useState, useRef, useEffect } from 'react';
import { Search, X, Check } from 'lucide-react';

/**
 * SearchableSelect - Inline autocomplete select
 *
 * When idle: displays the selected value or placeholder.
 * When active: the field becomes a search input and suggestions appear
 * directly below, replacing the field content until a selection is made.
 */
export function SearchableSelect({
  value,
  onChange,
  options = [],
  placeholder = 'Selectionner...',
  searchPlaceholder = 'Rechercher...',
  disabled = false,
  required = false,
  className = '',
  renderOption,
  getOptionLabel = (opt) => opt.label,
  getOptionValue = (opt) => opt.value,
  maxDisplayed = 100,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const containerRef = useRef(null);
  const inputRef = useRef(null);

  // Find selected option
  const selectedOption = options.find(opt => getOptionValue(opt) === value);

  // Filter and sort options based on search
  const filteredOptions = React.useMemo(() => {
    if (!searchTerm) {
      return options.slice(0, maxDisplayed);
    }

    const term = searchTerm.toLowerCase().trim();

    const scored = options
      .map(opt => {
        const label = getOptionLabel(opt).toLowerCase();
        let score = 0;

        if (label === term) {
          score = 100;
        } else if (label.startsWith(term)) {
          score = 80;
        } else if (label.includes(term)) {
          score = 60;
        } else {
          const words = label.split(/\s+/);
          for (const word of words) {
            if (word.startsWith(term)) {
              score = Math.max(score, 40);
            } else if (word.includes(term)) {
              score = Math.max(score, 20);
            }
          }
        }

        return { opt, score };
      })
      .filter(item => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .map(item => item.opt);

    return scored;
  }, [options, searchTerm, maxDisplayed, getOptionLabel]);

  const displayedOptions = filteredOptions.slice(0, maxDisplayed);
  const hasMore = filteredOptions.length > maxDisplayed;

  // Handle outside click → close
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
        setSearchTerm('');
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Auto-focus the inline input when opened
  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  const handleSelect = (opt) => {
    onChange(getOptionValue(opt));
    setIsOpen(false);
    setSearchTerm('');
  };

  const handleClear = (e) => {
    e.stopPropagation();
    onChange('');
    setSearchTerm('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      setIsOpen(false);
      setSearchTerm('');
    }
    if (e.key === 'Enter' && displayedOptions.length === 1) {
      e.preventDefault();
      handleSelect(displayedOptions[0]);
    }
  };

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      {/* Inline field — switches between display mode and search mode */}
      <div
        className={`
          flex items-center gap-2.5 h-12 px-4 rounded-xl
          bg-[var(--bg-surface)] border transition-colors
          ${isOpen
            ? 'border-[var(--accent-primary)] bg-[var(--bg-elevated)]'
            : 'border-[var(--border-default)] hover:border-[var(--border-strong)]'}
          ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-text'}
        `}
        onClick={() => {
          if (!disabled && !isOpen) setIsOpen(true);
        }}
      >
        <Search size={16} strokeWidth={1.5} className="text-[var(--text-muted)] flex-shrink-0" />

        {isOpen ? (
          /* Search mode — input takes over the field */
          <input
            ref={inputRef}
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={selectedOption ? getOptionLabel(selectedOption) : searchPlaceholder}
            className="flex-1 min-w-0 text-base bg-transparent text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
          />
        ) : (
          /* Display mode — show selected value or placeholder */
          <span className={`flex-1 min-w-0 text-base truncate ${selectedOption ? 'text-[var(--text-primary)]' : 'text-[var(--text-muted)]'}`}>
            {selectedOption ? getOptionLabel(selectedOption) : placeholder}
          </span>
        )}

        {value && !disabled && !isOpen && (
          <button
            type="button"
            onClick={handleClear}
            className="p-0.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors flex-shrink-0"
          >
            <X size={14} strokeWidth={1.5} />
          </button>
        )}
        {isOpen && searchTerm && (
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); setSearchTerm(''); inputRef.current?.focus(); }}
            className="p-0.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors flex-shrink-0"
          >
            <X size={14} strokeWidth={1.5} />
          </button>
        )}
      </div>

      {/* Hidden required input for form validation */}
      {required && (
        <input
          type="text"
          required
          value={value || ''}
          onChange={() => {}}
          className="sr-only"
          tabIndex={-1}
        />
      )}

      {/* Inline suggestions — appear directly under the field */}
      {isOpen && (
        <div className="absolute z-50 w-full mt-0.5 bg-[var(--bg-elevated)] border border-[var(--border-default)] rounded shadow-lg overflow-hidden">
          {displayedOptions.length === 0 ? (
            <div className="px-3 py-3 text-sm text-[var(--text-muted)] text-center">
              Aucun resultat
            </div>
          ) : (
            <>
              {displayedOptions.map((opt, index) => {
                const optValue = getOptionValue(opt);
                const isSelected = optValue === value;
                return (
                  <div
                    key={optValue || index}
                    onClick={() => handleSelect(opt)}
                    className={`
                      flex items-center gap-2 px-3 py-2 cursor-pointer transition-colors
                      ${isSelected ? 'bg-[var(--accent-primary-subtle)]' : 'hover:bg-[var(--bg-surface)]'}
                    `}
                  >
                    <div className="flex-1 min-w-0">
                      {renderOption ? (
                        renderOption(opt)
                      ) : (
                        <span className="text-sm text-[var(--text-primary)] truncate block">
                          {getOptionLabel(opt)}
                        </span>
                      )}
                    </div>
                    {isSelected && (
                      <Check size={14} strokeWidth={2} className="text-[var(--accent-primary)] flex-shrink-0" />
                    )}
                  </div>
                );
              })}
              {hasMore && (
                <div className="px-3 py-1.5 text-xs text-[var(--text-muted)] text-center border-t border-[var(--border-subtle)]">
                  +{filteredOptions.length - maxDisplayed} resultats. Affinez votre recherche.
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
