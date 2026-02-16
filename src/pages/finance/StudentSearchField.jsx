import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Search, Check } from 'lucide-react';
import { Button, Muted, Strong } from '../../components/ui';

/**
 * Inline student search component for manual matching
 */
export default function StudentSearchField({ students, onSelect, placeholder = "Rechercher un etudiant..." }) {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef(null);
  const dropdownRef = useRef(null);

  const filteredStudents = useMemo(() => {
    if (!query || query.length < 2) return [];
    const normalizedQuery = query.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    return students
      .filter(s => {
        const fullName = `${s.firstName} ${s.lastName}`.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        const reverseName = `${s.lastName} ${s.firstName}`.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        return fullName.includes(normalizedQuery) || reverseName.includes(normalizedQuery);
      })
      .slice(0, 8);
  }, [query, students]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target) &&
          inputRef.current && !inputRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleKeyDown = (e) => {
    if (!isOpen || filteredStudents.length === 0) return;
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(i => Math.min(i + 1, filteredStudents.length - 1));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(i => Math.max(i - 1, 0));
        break;
      case 'Enter':
        e.preventDefault();
        if (filteredStudents[selectedIndex]) handleSelect(filteredStudents[selectedIndex]);
        break;
      case 'Escape':
        setIsOpen(false);
        break;
    }
  };

  const handleSelect = (student) => {
    onSelect(student);
    setQuery('');
    setIsOpen(false);
    setSelectedIndex(0);
  };

  return (
    <div className="relative flex-1 min-w-[200px]">
      <div className="relative">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(e.target.value.length >= 2);
            setSelectedIndex(0);
          }}
          onFocus={() => query.length >= 2 && setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="w-full pl-9 pr-3 py-2 text-sm border border-[var(--border-default)] rounded-lg
                     focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/20 focus:border-[var(--accent-primary)]
                     bg-white placeholder:text-gray-400"
        />
      </div>

      {isOpen && filteredStudents.length > 0 && (
        <div
          ref={dropdownRef}
          className="absolute z-50 top-full left-0 right-0 mt-1 bg-white border border-[var(--border-default)]
                     rounded-lg shadow-lg max-h-64 overflow-y-auto"
        >
          {filteredStudents.map((student, idx) => (
            <Button
              key={student._id || student.id}
              variant="ghost"
              onClick={() => handleSelect(student)}
              className={`!w-full !justify-start px-3 py-2 text-left text-sm flex items-center gap-3 hover:bg-[var(--bg-surface)] transition-colors
                ${idx === selectedIndex ? 'bg-[var(--accent-primary)]/10' : ''}`}
            >
              <div className="w-8 h-8 rounded-full bg-[var(--accent-primary)]/10 flex items-center justify-center shrink-0">
                <Strong className="text-xs text-[var(--accent-primary)]">
                  {student.firstName?.[0]}{student.lastName?.[0]}
                </Strong>
              </div>
              <div className="flex-1 min-w-0">
                <Strong className="truncate">{student.firstName} {student.lastName}</Strong>
                {student.email && <Muted className="text-xs truncate">{student.email}</Muted>}
              </div>
              {idx === selectedIndex && (
                <Check size={14} className="text-[var(--accent-primary)] shrink-0" />
              )}
            </Button>
          ))}
        </div>
      )}

      {isOpen && query.length >= 2 && filteredStudents.length === 0 && (
        <div className="absolute z-50 top-full left-0 right-0 mt-1 bg-white border border-[var(--border-default)]
                        rounded-lg shadow-lg px-3 py-4 text-center">
          <Muted className="text-sm">Aucun etudiant trouve pour "{query}"</Muted>
        </div>
      )}
    </div>
  );
}
