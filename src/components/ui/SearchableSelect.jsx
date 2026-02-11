import React, { useState, useRef, useEffect } from 'react';
import { Search, ChevronDown, X, Check } from 'lucide-react';

/**
 * SearchableSelect - Autocomplete select for large datasets
 * Supports searching through 1000+ options efficiently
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
      // No search: show first maxDisplayed options
      return options.slice(0, maxDisplayed);
    }

    const term = searchTerm.toLowerCase().trim();

    // Search through ALL options and score by relevance
    const scored = options
      .map(opt => {
        const label = getOptionLabel(opt).toLowerCase();
        let score = 0;

        if (label === term) {
          score = 100; // Exact match
        } else if (label.startsWith(term)) {
          score = 80; // Starts with
        } else if (label.includes(term)) {
          score = 60; // Contains
        } else {
          // Check individual words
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

  // Limit displayed options for performance
  const displayedOptions = filteredOptions.slice(0, maxDisplayed);
  const hasMore = filteredOptions.length > maxDisplayed;

  // Handle outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Focus search input when opened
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

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      {/* Trigger */}
      <div
        onClick={() => !disabled && setIsOpen(!isOpen)}
        className={`
          flex items-center justify-between gap-2 h-9 px-3 rounded cursor-pointer
          bg-[var(--bg-surface)] border border-[var(--border-default)]
          hover:border-[var(--border-strong)] transition-colors
          ${isOpen ? 'border-[var(--accent-primary)] bg-[var(--bg-elevated)]' : ''}
          ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
        `}
      >
        <span className={`flex-1 text-sm truncate ${selectedOption ? 'text-[var(--text-primary)]' : 'text-[var(--text-muted)]'}`}>
          {selectedOption ? getOptionLabel(selectedOption) : placeholder}
        </span>
        <div className="flex items-center gap-1">
          {value && !disabled && (
            <button
              type="button"
              onClick={handleClear}
              className="p-0.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
            >
              <X size={14} strokeWidth={1.5} />
            </button>
          )}
          <ChevronDown
            size={14}
            strokeWidth={1.5}
            className={`text-[var(--text-muted)] transition-transform ${isOpen ? 'rotate-180' : ''}`}
          />
        </div>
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

      {/* Dropdown */}
      {isOpen && (
        <div className="absolute z-50 w-full mt-1 bg-[var(--bg-elevated)] border border-[var(--border-default)] rounded shadow-lg">
          {/* Search input */}
          <div className="p-2 border-b border-[var(--border-subtle)]">
            <div className="relative">
              <Search size={14} strokeWidth={1.5} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                ref={inputRef}
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={searchPlaceholder}
                className="w-full pl-8 pr-3 py-1.5 text-sm bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
              />
            </div>
          </div>

          {/* Options list */}
          <div className="max-h-60 overflow-y-auto">
            {displayedOptions.length === 0 ? (
              <div className="px-3 py-4 text-sm text-[var(--text-muted)] text-center">
                Aucun resultat trouve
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
                  <div className="px-3 py-2 text-xs text-[var(--text-muted)] text-center border-t border-[var(--border-subtle)]">
                    +{filteredOptions.length - maxDisplayed} autres resultats. Affinez votre recherche.
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
