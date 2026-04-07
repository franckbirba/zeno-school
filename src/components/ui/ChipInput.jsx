import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { X, Plus, Loader2 } from 'lucide-react';
import { apiService } from '../../services/apiService';

/**
 * ChipInput - Generic chip-based input with API auto-suggest
 *
 * Supports two modes:
 * 1. API mode (dataType): Fetches suggestions from /api/reference-data and saves new entries
 * 2. Local mode (suggestions): Uses provided array for suggestions
 *
 * @param {string[]} value - Current selected values
 * @param {Function} onChange - Callback when values change
 * @param {string} dataType - API data type: any reference data type string (e.g. 'company', 'city', 'currency', 'eventType', ...)
 * @param {string[]} suggestions - Local suggestions array (used if no dataType)
 * @param {string} placeholder - Input placeholder
 * @param {number} maxSuggestions - Max suggestions to show (default: 5)
 * @param {boolean} disabled - Disable input
 * @param {boolean} singleValue - Only allow one value (default: false)
 * @param {boolean} allowCreate - Allow creating new values (default: true)
 * @param {string} className - Additional className
 * @param {Object} metadata - Metadata to save with new entries (API mode only)
 */
export function ChipInput({
  value = [],
  onChange,
  dataType,
  suggestions: localSuggestions,
  placeholder = 'Ajouter...',
  maxSuggestions = 5,
  disabled = false,
  singleValue = false,
  allowCreate = true,
  className = '',
  metadata = {},
}) {
  const [inputValue, setInputValue] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef(null);
  const containerRef = useRef(null);
  const debounceRef = useRef(null);

  // Normalize value to always be an array - memoized with JSON.stringify to prevent infinite loops
  // Using JSON.stringify ensures we only recompute when actual content changes, not reference
  const valueKey = JSON.stringify(value);
  const normalizedValue = useMemo(() => {
    return Array.isArray(value) ? value : (value ? [value] : []);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [valueKey]);

  // Fetch suggestions from API (supports empty query for "show defaults on focus")
  const fetchSuggestions = useCallback(async (query = '') => {
    if (!dataType) {
      setSuggestions([]);
      return;
    }

    setLoading(true);
    try {
      const results = await apiService.searchReferenceData(dataType, query, maxSuggestions);
      // Filter out already selected values
      const filtered = results.filter(
        r => !normalizedValue.some(v => v.toLowerCase() === r.value.toLowerCase())
      );
      setSuggestions(filtered.map(r => ({ value: r.value, metadata: r.metadata })));
      setShowSuggestions(filtered.length > 0 || (allowCreate && query.trim()));
    } catch (error) {
      console.error('Error fetching suggestions:', error);
      setSuggestions([]);
    } finally {
      setLoading(false);
    }
  }, [dataType, maxSuggestions, normalizedValue, allowCreate]);

  // Normalize string for search (lowercase, remove accents)
  const normalizeForSearch = (str) => {
    return str
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  };

  // Search local suggestions
  const searchLocalSuggestions = useCallback((query) => {
    if (!localSuggestions || query.length < 1) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    const normalizedQuery = normalizeForSearch(query);
    const filtered = localSuggestions
      .filter(s => {
        const val = typeof s === 'string' ? s : s.value;
        const normalizedVal = normalizeForSearch(val);
        return normalizedVal.includes(normalizedQuery) &&
          !normalizedValue.some(v => normalizeForSearch(v) === normalizeForSearch(val));
      })
      .slice(0, maxSuggestions)
      .map(s => typeof s === 'string' ? { value: s } : s);

    setSuggestions(filtered);
    setShowSuggestions(filtered.length > 0 || (allowCreate && query.trim()));
  }, [localSuggestions, maxSuggestions, normalizedValue, allowCreate]);

  // Update suggestions when input changes (debounced for API)
  useEffect(() => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    if (dataType) {
      // API mode - debounce (works with empty query too — shows defaults)
      debounceRef.current = setTimeout(() => {
        fetchSuggestions(inputValue.trim());
      }, inputValue.trim().length >= 1 ? 200 : 0);
    } else if (inputValue.trim().length >= 1) {
      if (localSuggestions) {
        // Local mode - instant
        searchLocalSuggestions(inputValue);
      } else if (allowCreate) {
        // Free mode - no suggestions, just allow creation
        setSuggestions([]);
        setShowSuggestions(true);
      }
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }

    setSelectedIndex(-1);

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, [inputValue, dataType, localSuggestions, fetchSuggestions, searchLocalSuggestions, allowCreate]);

  // Close suggestions on click outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Add a value
  const addValue = async (val, itemMetadata = {}) => {
    const trimmedValue = val.trim();
    if (!trimmedValue) return;

    // Check if already exists
    if (normalizedValue.some(v => v.toLowerCase() === trimmedValue.toLowerCase())) {
      setInputValue('');
      return;
    }

    // Save to API if in API mode
    if (dataType) {
      try {
        await apiService.createReferenceData(dataType, trimmedValue, { ...metadata, ...itemMetadata });
      } catch (error) {
        console.error('Error saving career data:', error);
        // Continue anyway - the value will still be added locally
      }
    }

    // Update local state
    if (singleValue) {
      onChange(trimmedValue);
    } else {
      onChange([...normalizedValue, trimmedValue]);
    }

    setInputValue('');
    setSuggestions([]);
    setShowSuggestions(false);
    inputRef.current?.focus();
  };

  // Remove a value
  const removeValue = (index) => {
    if (singleValue) {
      onChange('');
    } else {
      onChange(normalizedValue.filter((_, i) => i !== index));
    }
  };

  // Handle keyboard navigation
  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (selectedIndex >= 0 && suggestions[selectedIndex]) {
        addValue(suggestions[selectedIndex].value, suggestions[selectedIndex].metadata);
      } else if (inputValue.trim() && allowCreate) {
        addValue(inputValue);
      }
    } else if (e.key === 'Escape') {
      setShowSuggestions(false);
      setSelectedIndex(-1);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev =>
        prev < suggestions.length - 1 ? prev + 1 : prev
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => (prev > 0 ? prev - 1 : -1));
    } else if (e.key === 'Backspace' && !inputValue && normalizedValue.length > 0) {
      removeValue(normalizedValue.length - 1);
    } else if (e.key === 'Tab' && selectedIndex >= 0 && suggestions[selectedIndex]) {
      e.preventDefault();
      addValue(suggestions[selectedIndex].value, suggestions[selectedIndex].metadata);
    }
  };

  const handleInputChange = (e) => {
    setInputValue(e.target.value);
  };

  const handleSuggestionClick = (suggestion) => {
    addValue(suggestion.value, suggestion.metadata);
  };

  // Check if current input exactly matches a suggestion
  const hasExactMatch = suggestions.some(
    s => s.value.toLowerCase() === inputValue.trim().toLowerCase()
  );

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      {/* Chips container with input */}
      <div
        className={`
          flex flex-wrap items-center gap-2 min-h-[48px] p-2.5
          bg-[var(--bg-base)] border border-[var(--border-default)]
          rounded-xl font-mono text-base
          transition-colors focus-within:border-[var(--accent-primary)]
          ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-text'}
        `}
        onClick={() => inputRef.current?.focus()}
      >
        {/* Existing chips */}
        {normalizedValue.map((val, index) => (
          <span
            key={index}
            className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[var(--accent-muted)] text-[var(--accent-primary)] text-xs"
          >
            {val}
            {!disabled && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  removeValue(index);
                }}
                className="hover:text-[var(--text-primary)] transition-colors"
              >
                <X size={12} strokeWidth={2} />
              </button>
            )}
          </span>
        ))}

        {/* Input field (hide if singleValue and has value) */}
        {(!singleValue || normalizedValue.length === 0) && (
          <div className="flex-1 min-w-[120px] flex items-center gap-1">
            <input
              ref={inputRef}
              type="text"
              value={inputValue}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              onFocus={() => {
                if (dataType) {
                  // API mode: fetch defaults on focus (even if input is empty)
                  fetchSuggestions(inputValue.trim());
                } else if (inputValue.trim() && (suggestions.length > 0 || allowCreate)) {
                  setShowSuggestions(true);
                }
              }}
              placeholder={normalizedValue.length === 0 ? placeholder : ''}
              disabled={disabled}
              className="flex-1 bg-transparent outline-none text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
            />
            {loading && (
              <Loader2 size={14} className="animate-spin text-[var(--text-muted)]" />
            )}
          </div>
        )}
      </div>

      {/* Suggestions dropdown */}
      {showSuggestions && (
        <div className="absolute z-50 w-full mt-1 bg-[var(--bg-elevated)] border border-[var(--border-default)] rounded-lg shadow-lg overflow-hidden max-h-[200px] overflow-y-auto">
          {suggestions.map((suggestion, index) => (
            <button
              key={suggestion.value}
              type="button"
              onClick={() => handleSuggestionClick(suggestion)}
              onMouseEnter={() => setSelectedIndex(index)}
              className={`
                w-full px-3 py-2 text-left text-sm font-mono
                flex items-center justify-between
                transition-colors
                ${index === selectedIndex
                  ? 'bg-[var(--accent-muted)] text-[var(--accent-primary)]'
                  : 'text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)]'
                }
              `}
            >
              <span>{suggestion.value}</span>
              <Plus size={14} strokeWidth={1.5} className="text-[var(--text-muted)]" />
            </button>
          ))}

          {/* Option to create new value if allowed and not exact match */}
          {allowCreate && inputValue.trim() && !hasExactMatch && (
            <button
              type="button"
              onClick={() => addValue(inputValue)}
              className={`
                w-full px-3 py-2 text-left text-sm font-mono
                flex items-center justify-between
                ${suggestions.length > 0 ? 'border-t border-[var(--border-secondary)]' : ''}
                text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)]
              `}
            >
              <span>Creer "{inputValue.trim()}"</span>
              <Plus size={14} strokeWidth={1.5} />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
