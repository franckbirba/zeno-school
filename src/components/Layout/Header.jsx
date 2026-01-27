import React, { useState } from 'react';
import { Menu, Search, Bell, Settings, User, HelpCircle, LogOut, X } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useAppStore } from '../../store/appStore';

export default function Header({ sidebarOpen, setSidebarOpen, activeModuleLabel }) {
  const { user, logout } = useAuthStore();
  const { notifications, markNotificationRead, getUnreadNotificationsCount } = useAppStore();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const unreadCount = getUnreadNotificationsCount();

  const notificationStyles = {
    alert: 'bg-red-500',
    warning: 'bg-amber-500',
    success: 'bg-green-500',
    info: 'bg-blue-500',
  };

  return (
    <header className="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-4 sticky top-0 z-30">
      <div className="flex items-center gap-3">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-1.5 hover:bg-gray-100 rounded-md transition-colors"
        >
          <Menu size={17} className="text-gray-600" />
        </button>

        <div className="hidden md:block">
          <h2 className="text-sm font-semibold text-gray-900">{activeModuleLabel}</h2>
          <p className="text-xs text-gray-600">{user?.campus || 'Epitech Abidjan'}</p>
        </div>
      </div>

      <div className="flex items-center gap-1.5">
        {/* Search */}
        <div className="relative hidden md:block">
          <Search size={15} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Rechercher..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-8 pr-3 py-1.5 bg-gray-50 border border-gray-200 rounded-md text-sm w-56 focus:ring-1 focus:ring-primary-500 focus:border-primary-500 focus:bg-white transition-colors"
          />
        </div>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowUserMenu(false);
            }}
            className="relative p-1.5 hover:bg-gray-100 rounded-md transition-colors"
          >
            <Bell size={17} className="text-gray-600" />
            {unreadCount > 0 && (
              <span className="absolute top-0.5 right-0.5 min-w-[15px] h-[15px] bg-red-500 text-white text-[10px] font-semibold rounded-full flex items-center justify-center px-1">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <>
              <div className="fixed inset-0" onClick={() => setShowNotifications(false)} />
              <div className="absolute right-0 top-full mt-1.5 w-80 bg-white rounded-md shadow-lg border border-gray-200 overflow-hidden z-50">
                <div className="p-3 border-b border-gray-200 flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-gray-900">Notifications</h3>
                  {unreadCount > 0 && (
                    <span className="badge-sm badge-error">
                      {unreadCount} nouvelles
                    </span>
                  )}
                </div>
                <div className="max-h-80 overflow-y-auto scrollbar-thin">
                  {notifications.length > 0 ? (
                    notifications.map(notif => (
                      <div
                        key={notif.id}
                        onClick={() => markNotificationRead(notif.id)}
                        className={`p-3 border-b border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors ${
                          !notif.read ? 'bg-blue-50/30' : ''
                        }`}
                      >
                        <div className="flex items-start gap-2">
                          <div className={`w-1.5 h-1.5 rounded-full mt-1.5 ${notificationStyles[notif.type] || 'bg-gray-400'}`} />
                          <div className="flex-1 min-w-0">
                            <p className={`text-sm ${!notif.read ? 'font-medium text-gray-900' : 'text-gray-600'}`}>
                              {notif.message}
                            </p>
                            <p className="text-xs text-gray-500 mt-0.5">Il y a {notif.time}</p>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="p-8 text-center text-sm text-gray-600">
                      Aucune notification
                    </div>
                  )}
                </div>
                <div className="p-2 bg-gray-50 text-center border-t border-gray-200">
                  <button className="text-xs text-primary-600 font-medium hover:text-primary-700 py-1">
                    Voir toutes les notifications
                  </button>
                </div>
              </div>
            </>
          )}
        </div>

        {/* User Menu */}
        <div className="relative">
          <button
            onClick={() => {
              setShowUserMenu(!showUserMenu);
              setShowNotifications(false);
            }}
            className="flex items-center gap-2 pl-3 border-l border-gray-200 ml-1.5"
          >
            <div className="text-right hidden sm:block">
              <p className="text-sm font-medium text-gray-900">
                {user?.firstName} {user?.lastName}
              </p>
              <p className="text-xs text-gray-600">{user?.roleInfo?.label}</p>
            </div>
            <div className="w-8 h-8 bg-primary-600 rounded-md flex items-center justify-center text-white font-semibold text-xs">
              {user?.firstName?.[0]}{user?.lastName?.[0]}
            </div>
          </button>

          {showUserMenu && (
            <>
              <div className="fixed inset-0" onClick={() => setShowUserMenu(false)} />
              <div className="absolute right-0 top-full mt-1.5 w-56 bg-white rounded-md shadow-lg border border-gray-200 overflow-hidden z-50">
                <div className="p-3 border-b border-gray-200 bg-gray-50">
                  <p className="text-sm font-medium text-gray-900">{user?.firstName} {user?.lastName}</p>
                  <p className="text-xs text-gray-600 mt-0.5">{user?.email}</p>
                  <span className="inline-block mt-1.5 badge-sm badge-neutral">
                    {user?.roleInfo?.label}
                  </span>
                </div>
                <div className="p-1.5">
                  <button className="w-full flex items-center gap-2 px-2 py-1.5 text-sm text-gray-700 hover:bg-gray-100 rounded-md transition-colors">
                    <User size={15} className="text-gray-400" />
                    Mon profil
                  </button>
                  <button className="w-full flex items-center gap-2 px-2 py-1.5 text-sm text-gray-700 hover:bg-gray-100 rounded-md transition-colors">
                    <Settings size={15} className="text-gray-400" />
                    Paramètres
                  </button>
                  <button className="w-full flex items-center gap-2 px-2 py-1.5 text-sm text-gray-700 hover:bg-gray-100 rounded-md transition-colors">
                    <HelpCircle size={15} className="text-gray-400" />
                    Aide
                  </button>
                </div>
                <div className="p-1.5 border-t border-gray-200">
                  <button
                    onClick={logout}
                    className="w-full flex items-center gap-2 px-2 py-1.5 text-sm text-red-600 hover:bg-red-50 rounded-md transition-colors"
                  >
                    <LogOut size={15} />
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
