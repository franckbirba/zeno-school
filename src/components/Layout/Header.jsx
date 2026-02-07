import React, { useState } from 'react';
import { Menu, Search, Bell, Settings, User, HelpCircle, LogOut } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useAppStore } from '../../store/appStore';

export default function Header({ sidebarOpen, setSidebarOpen, activeModuleLabel }) {
  const { user, logout } = useAuthStore();
  const { notifications, markNotificationRead, getUnreadNotificationsCount } = useAppStore();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const unreadCount = getUnreadNotificationsCount();

  return (
    <header className="h-16 bg-white flex items-center justify-between px-6 sticky top-0 z-30">
      <div className="flex items-center gap-4">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-2 hover:bg-gray-100 rounded-xl transition-colors"
        >
          <Menu size={20} className="text-gray-500" />
        </button>

        <div className="hidden md:block">
          <h2 className="text-base font-semibold text-gray-900">{activeModuleLabel}</h2>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {/* Search */}
        <div className="relative hidden md:block">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Rechercher..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="input pl-10 w-64"
          />
        </div>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowUserMenu(false);
            }}
            className="relative p-2.5 hover:bg-gray-100 rounded-xl transition-colors"
          >
            <Bell size={20} className="text-gray-500" />
            {unreadCount > 0 && (
              <span className="absolute top-2 right-2 w-2 h-2 bg-primary-500 rounded-full" />
            )}
          </button>

          {showNotifications && (
            <>
              <div className="fixed inset-0" onClick={() => setShowNotifications(false)} />
              <div className="absolute right-0 top-full mt-2 w-80 bg-white rounded-2xl shadow-elevated overflow-hidden z-50">
                <div className="p-4 flex items-center justify-between">
                  <h3 className="font-semibold text-gray-900">Notifications</h3>
                  {unreadCount > 0 && (
                    <span className="text-sm text-primary-500 font-medium">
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
                        className={`px-4 py-3 hover:bg-gray-50 cursor-pointer transition-colors ${
                          !notif.read ? 'bg-primary-50/50' : ''
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <div className={`w-2 h-2 rounded-full mt-1.5 ${
                            notif.type === 'alert' ? 'bg-red-500' :
                            notif.type === 'warning' ? 'bg-amber-500' :
                            notif.type === 'success' ? 'bg-emerald-500' :
                            'bg-primary-500'
                          }`} />
                          <div className="flex-1 min-w-0">
                            <p className={`text-sm ${!notif.read ? 'font-medium text-gray-900' : 'text-gray-600'}`}>
                              {notif.message}
                            </p>
                            <p className="text-xs text-gray-400 mt-1">Il y a {notif.time}</p>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="py-12 text-center text-sm text-gray-500">
                      Aucune notification
                    </div>
                  )}
                </div>
                {notifications.length > 0 && (
                  <div className="p-3 text-center border-t border-gray-100">
                    <button className="text-sm text-primary-500 font-medium hover:underline">
                      Voir tout
                    </button>
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* User Menu */}
        <div className="relative ml-2">
          <button
            onClick={() => {
              setShowUserMenu(!showUserMenu);
              setShowNotifications(false);
            }}
            className="flex items-center gap-3 p-1.5 rounded-xl hover:bg-gray-100 transition-colors"
          >
            <div className="w-9 h-9 bg-primary-500 rounded-xl flex items-center justify-center text-white font-medium text-sm">
              {user?.firstName?.[0]}{user?.lastName?.[0]}
            </div>
          </button>

          {showUserMenu && (
            <>
              <div className="fixed inset-0" onClick={() => setShowUserMenu(false)} />
              <div className="absolute right-0 top-full mt-2 w-60 bg-white rounded-2xl shadow-elevated overflow-hidden z-50">
                <div className="p-4 bg-gray-50">
                  <p className="font-medium text-gray-900">{user?.firstName} {user?.lastName}</p>
                  <p className="text-sm text-gray-500 mt-0.5">{user?.email}</p>
                  <p className="text-xs text-gray-400 mt-1">{user?.roleInfo?.label}</p>
                </div>
                <div className="p-2">
                  <button className="w-full flex items-center gap-3 px-3 py-2.5 text-sm text-gray-900 hover:bg-gray-50 rounded-xl transition-colors">
                    <User size={18} className="text-gray-400" />
                    Mon profil
                  </button>
                  <button className="w-full flex items-center gap-3 px-3 py-2.5 text-sm text-gray-900 hover:bg-gray-50 rounded-xl transition-colors">
                    <Settings size={18} className="text-gray-400" />
                    Paramètres
                  </button>
                  <button className="w-full flex items-center gap-3 px-3 py-2.5 text-sm text-gray-900 hover:bg-gray-50 rounded-xl transition-colors">
                    <HelpCircle size={18} className="text-gray-400" />
                    Aide
                  </button>
                </div>
                <div className="p-2 border-t border-gray-100">
                  <button
                    onClick={logout}
                    className="w-full flex items-center gap-3 px-3 py-2.5 text-sm text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                  >
                    <LogOut size={18} />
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
