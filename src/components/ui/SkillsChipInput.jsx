import React, { useState, useRef, useEffect } from 'react';
import { X, Plus } from 'lucide-react';
import { searchSkills } from '../../config/skills';

/**
 * SkillsChipInput - Chip-based input with auto-suggest for skills
 *
 * @param {string[]} value - Current selected skills
 * @param {Function} onChange - Callback when skills change
 * @param {string} placeholder - Input placeholder
 * @param {number} maxSuggestions - Max suggestions to show (default: 3)
 * @param {boolean} disabled - Disable input
 * @param {string} className - Additional className
 */
export function SkillsChipInput({
  value = [],
  onChange,
  placeholder = 'Ajouter une compétence...',
  maxSuggestions = 3,
  disabled = false,
  className = ''
}) {
  const [inputValue, setInputValue] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const inputRef = useRef(null);
  const containerRef = useRef(null);

  // Update suggestions when input changes
  useEffect(() => {
    if (inputValue.trim().length >= 1) {
      const results = searchSkills(inputValue, maxSuggestions, value);
      setSuggestions(results);
      setShowSuggestions(results.length > 0);
      setSelectedIndex(-1);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  }, [inputValue, value, maxSuggestions]);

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

  const addSkill = (skill) => {
    const trimmedSkill = skill.trim();
    if (trimmedSkill && !value.some(s => s.toLowerCase() === trimmedSkill.toLowerCase())) {
      onChange([...value, trimmedSkill]);
    }
    setInputValue('');
    setSuggestions([]);
    setShowSuggestions(false);
    inputRef.current?.focus();
  };

  const removeSkill = (index) => {
    onChange(value.filter((_, i) => i !== index));
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (selectedIndex >= 0 && suggestions[selectedIndex]) {
        addSkill(suggestions[selectedIndex].skill);
      } else if (inputValue.trim()) {
        addSkill(inputValue);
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
    } else if (e.key === 'Backspace' && !inputValue && value.length > 0) {
      removeSkill(value.length - 1);
    } else if (e.key === 'Tab' && selectedIndex >= 0 && suggestions[selectedIndex]) {
      e.preventDefault();
      addSkill(suggestions[selectedIndex].skill);
    }
  };

  const handleInputChange = (e) => {
    setInputValue(e.target.value);
  };

  const handleSuggestionClick = (skill) => {
    addSkill(skill);
  };

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      {/* Chips container with input */}
      <div
        className={`
          flex flex-wrap items-center gap-2 min-h-[42px] p-2
          bg-[var(--bg-elevated)] border border-[var(--border-default)]
          rounded-lg font-mono text-sm
          transition-colors focus-within:border-[var(--accent-primary)]
          ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-text'}
        `}
        onClick={() => inputRef.current?.focus()}
      >
        {/* Existing chips */}
        {value.map((skill, index) => (
          <span
            key={index}
            className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[var(--accent-muted)] text-[var(--accent-primary)] text-xs"
          >
            {skill}
            {!disabled && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  removeSkill(index);
                }}
                className="hover:text-[var(--text-primary)] transition-colors"
              >
                <X size={12} strokeWidth={2} />
              </button>
            )}
          </span>
        ))}

        {/* Input field */}
        <input
          ref={inputRef}
          type="text"
          value={inputValue}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={() => inputValue.trim() && suggestions.length > 0 && setShowSuggestions(true)}
          placeholder={value.length === 0 ? placeholder : ''}
          disabled={disabled}
          className="flex-1 min-w-[120px] bg-transparent outline-none text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
        />
      </div>

      {/* Suggestions dropdown */}
      {showSuggestions && suggestions.length > 0 && (
        <div className="absolute z-50 w-full mt-1 bg-[var(--bg-elevated)] border border-[var(--border-default)] rounded-lg shadow-lg overflow-hidden">
          {suggestions.map((result, index) => (
            <button
              key={result.skill}
              type="button"
              onClick={() => handleSuggestionClick(result.skill)}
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
              <span>{result.skill}</span>
              <Plus size={14} strokeWidth={1.5} className="text-[var(--text-muted)]" />
            </button>
          ))}

          {/* Option to create new skill if not exact match */}
          {inputValue.trim() && !suggestions.some(s => s.skill.toLowerCase() === inputValue.trim().toLowerCase()) && (
            <button
              type="button"
              onClick={() => addSkill(inputValue)}
              className={`
                w-full px-3 py-2 text-left text-sm font-mono
                flex items-center justify-between border-t border-[var(--border-secondary)]
                text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)]
              `}
            >
              <span>Créer "{inputValue.trim()}"</span>
              <Plus size={14} strokeWidth={1.5} />
            </button>
          )}
        </div>
      )}

      {/* Create new skill when no suggestions */}
      {inputValue.trim() && suggestions.length === 0 && (
        <div className="absolute z-50 w-full mt-1 bg-[var(--bg-elevated)] border border-[var(--border-default)] rounded-lg shadow-lg overflow-hidden">
          <button
            type="button"
            onClick={() => addSkill(inputValue)}
            className="w-full px-3 py-2 text-left text-sm font-mono flex items-center justify-between text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)]"
          >
            <span>Créer "{inputValue.trim()}"</span>
            <Plus size={14} strokeWidth={1.5} />
          </button>
        </div>
      )}
    </div>
  );
}

export default SkillsChipInput;
