import React, { useState } from 'react';
import { MessageCircle, X } from 'lucide-react';
import { useChat } from '../../contexts/ChatContext';
import ChatWindow from './ChatWindow';

/**
 * ChatWidget - Floating chat button with notification badge
 *
 * Respects Zeno design system:
 * - Minimal, clean design
 * - Terminal-style colors
 * - Smooth animations
 *
 * @param {object} props
 * @param {string} props.category - Chat category (admission, support, etc.)
 * @param {string} props.contactType - Type of contact (candidate, parent, etc.)
 */
export default function ChatWidget({ category = 'general', contactType = 'candidate' }) {
  const [isOpen, setIsOpen] = useState(false);
  const { unreadCount } = useChat();

  return (
    <>
      {/* Floating Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`
          fixed bottom-6 right-6 z-50
          w-14 h-14 rounded-full
          bg-[var(--accent-primary)] hover:bg-[#7C3AED]
          text-white
          shadow-lg hover:shadow-xl
          transition-all duration-200
          flex items-center justify-center
          ${isOpen ? 'rotate-90' : ''}
        `}
        aria-label="Chat"
      >
        {isOpen ? (
          <X size={24} strokeWidth={2} />
        ) : (
          <>
            <MessageCircle size={24} strokeWidth={2} />
            {unreadCount > 0 && (
              <span className="
                absolute -top-1 -right-1
                w-5 h-5 rounded-full
                bg-[var(--accent-error)] text-white
                text-[10px] font-medium
                flex items-center justify-center
              ">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </>
        )}
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-24 right-6 z-40">
          <ChatWindow
            category={category}
            contactType={contactType}
            onClose={() => setIsOpen(false)}
          />
        </div>
      )}
    </>
  );
}
