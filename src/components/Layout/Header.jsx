import React, { useState } from 'react';
import { Menu, Search, Bell, Settings, User, HelpCircle, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { useAppStore } from '../../store/appStore';
import { Breadcrumb } from '../ui';

export default function Header({ sidebarOpen, setSidebarOpen }) {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const { notifications, markNotificationRead, getUnreadNotificationsCount } = useAppStore();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const unreadCount = getUnreadNotificationsCount();

  return (
    <header className="h-14 bg-[var(--bg-base)] border-b border-[var(--border-subtle)] flex items-center justify-between px-5 sticky top-0 z-30">
      <div className="flex items-center gap-4">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-2 hover:bg-[var(--bg-elevated)] rounded transition-colors"
        >
          <Menu size={18} strokeWidth={1.5} className="text-[var(--text-secondary)]" />
        </button>

        {/* Breadcrumb navigation */}
        <div className="hidden md:block">
          <Breadcrumb />
        </div>
      </div>

      <div className="flex items-center gap-2">
        {/* Search */}
        <div className="relative hidden md:block">
          <Search size={14} strokeWidth={1.5} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="text"
            placeholder="Rechercher..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-56 pl-9 pr-3 py-1.5 text-sm bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--border-strong)] transition-colors"
          />
        </div>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowUserMenu(false);
            }}
            className="relative p-2 hover:bg-[var(--bg-elevated)] rounded transition-colors"
          >
            <Bell size={18} strokeWidth={1.5} className="text-[var(--text-secondary)]" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[var(--accent-primary)] rounded-full" />
            )}
          </button>

          {showNotifications && (
            <>
              <div className="fixed inset-0" onClick={() => setShowNotifications(false)} />
              <div className="absolute right-0 top-full mt-2 w-80 bg-[var(--bg-base)] border border-[var(--border-subtle)] rounded shadow-lg overflow-hidden z-50">
                <div className="px-4 py-3 flex items-center justify-between border-b border-[var(--border-subtle)]">
                  <h3 className="text-sm font-medium text-[var(--text-primary)]">Notifications</h3>
                  {unreadCount > 0 && (
                    <span className="text-xs text-[var(--accent-primary)] font-medium">
                      {unreadCount} nouvelles
                    </span>
                  )}
                </div>
                <div className="max-h-80 overflow-y-auto scrollbar-minimal">
                  {notifications.length > 0 ? (
                    notifications.map(notif => (
                      <div
                        key={notif.id}
                        onClick={() => markNotificationRead(notif.id)}
                        className={`px-4 py-3 hover:bg-[var(--bg-elevated)] cursor-pointer transition-colors border-b border-[var(--border-subtle)] last:border-0 ${
                          !notif.read ? 'bg-[var(--bg-surface)]' : ''
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <div className={`w-1.5 h-1.5 rounded-full mt-1.5 ${
                            notif.type === 'alert' ? 'bg-[var(--accent-error)]' :
                            notif.type === 'warning' ? 'bg-[var(--accent-warning)]' :
                            notif.type === 'success' ? 'bg-[var(--accent-primary)]' :
                            'bg-[var(--accent-info)]'
                          }`} />
                          <div className="flex-1 min-w-0">
                            <p className={`text-sm ${!notif.read ? 'font-medium text-[var(--text-primary)]' : 'text-[var(--text-secondary)]'}`}>
                              {notif.message}
                            </p>
                            <p className="text-xs text-[var(--text-muted)] mt-1">Il y a {notif.time}</p>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="py-10 text-center text-sm text-[var(--text-muted)]">
                      Aucune notification
                    </div>
                  )}
                </div>
                {notifications.length > 0 && (
                  <div className="px-4 py-2 text-center border-t border-[var(--border-subtle)]">
                    <button className="text-xs text-[var(--accent-primary)] font-medium hover:underline">
                      Voir tout
                    </button>
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* User Menu */}
        <div className="relative ml-1">
          <button
            onClick={() => {
              setShowUserMenu(!showUserMenu);
              setShowNotifications(false);
            }}
            className="flex items-center gap-2 p-1 rounded hover:bg-[var(--bg-elevated)] transition-colors"
          >
            <div className="w-8 h-8 bg-[var(--accent-primary)] rounded flex items-center justify-center text-[var(--text-on-accent)] font-medium text-xs">
              {user?.firstName?.[0]}{user?.lastName?.[0]}
            </div>
          </button>

          {showUserMenu && (
            <>
              <div className="fixed inset-0" onClick={() => setShowUserMenu(false)} />
              <div className="absolute right-0 top-full mt-2 w-56 bg-[var(--bg-base)] border border-[var(--border-subtle)] rounded shadow-lg overflow-hidden z-50">
                <div className="px-4 py-3 bg-[var(--bg-surface)] border-b border-[var(--border-subtle)]">
                  <p className="text-sm font-medium text-[var(--text-primary)]">{user?.firstName} {user?.lastName}</p>
                  <p className="text-xs text-[var(--text-tertiary)] mt-0.5">{user?.email}</p>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">{user?.roleInfo?.label}</p>
                </div>
                <div className="p-1">
                  <button className="w-full flex items-center gap-3 px-3 py-2 text-sm text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] rounded transition-colors">
                    <User size={16} strokeWidth={1.5} className="text-[var(--text-muted)]" />
                    Mon profil
                  </button>
                  <button
                    onClick={() => {
                      setShowUserMenu(false);
                      navigate('/settings');
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2 text-sm text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] rounded transition-colors"
                  >
                    <Settings size={16} strokeWidth={1.5} className="text-[var(--text-muted)]" />
                    Paramètres
                  </button>
                  <button className="w-full flex items-center gap-3 px-3 py-2 text-sm text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] rounded transition-colors">
                    <HelpCircle size={16} strokeWidth={1.5} className="text-[var(--text-muted)]" />
                    Aide
                  </button>
                </div>
                <div className="p-1 border-t border-[var(--border-subtle)]">
                  <button
                    onClick={logout}
                    className="w-full flex items-center gap-3 px-3 py-2 text-sm text-[var(--accent-error)] hover:bg-[rgba(239,68,68,0.1)] rounded transition-colors"
                  >
                    <LogOut size={16} strokeWidth={1.5} />
                    Déconnexion
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
