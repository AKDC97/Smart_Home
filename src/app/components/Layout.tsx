import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Home, Cpu, Zap, BarChart2, Settings, LogOut,
  Wifi, Bell, ChevronRight, Shield,
} from 'lucide-react';
import { Badge } from './ui/badge';
import { alerts } from '../data/mockData';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/rooms', label: 'Rooms & Zones', icon: Home },
  { to: '/devices', label: 'Devices', icon: Cpu },
  { to: '/automations', label: 'Automations', icon: Zap },
  { to: '/analytics', label: 'Analytics', icon: BarChart2 },
];

const unacknowledgedCount = alerts.filter(a => !a.acknowledged).length;

export function Layout() {
  const navigate = useNavigate();

  function handleLogout() {
    localStorage.removeItem('nexus_auth');
    navigate('/login');
  }

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background">
      {/* Sidebar */}
      <aside className="flex flex-col w-56 shrink-0 bg-sidebar border-r border-sidebar-border">
        {/* Brand */}
        <div className="flex items-center gap-2.5 px-4 py-4 border-b border-sidebar-border">
          <div className="flex items-center justify-center w-7 h-7 rounded bg-primary/15 border border-primary/30">
            <Shield className="w-3.5 h-3.5 text-primary" />
          </div>
          <div>
            <p className="text-sidebar-foreground leading-none tracking-widest" style={{ fontFamily: "'Rajdhani', sans-serif", fontWeight: 700, fontSize: '13px' }}>NEXUS HOME</p>
            <p className="text-muted-foreground leading-none mt-0.5" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '9px' }}>v2.4.1 · CONNECTED</p>
          </div>
        </div>

        {/* System Status Strip */}
        <div className="flex items-center gap-1.5 px-4 py-2 border-b border-sidebar-border bg-green-400/5">
          <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
          <Wifi className="w-3 h-3 text-green-400" />
          <span className="text-green-400" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '10px' }}>All systems nominal</span>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-3 space-y-0.5 px-2 overflow-y-auto">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-2.5 px-2.5 py-2 rounded-md text-sm transition-colors group ${
                  isActive
                    ? 'bg-sidebar-accent text-sidebar-primary border-l-2 border-sidebar-primary pl-[calc(0.625rem-2px)]'
                    : 'text-muted-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-foreground'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-sidebar-primary' : ''}`} />
                  <span className="flex-1">{label}</span>
                  {isActive && <ChevronRight className="w-3 h-3 text-sidebar-primary/60" />}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Bottom Controls */}
        <div className="border-t border-sidebar-border p-2 space-y-0.5">
          <NavLink
            to="/devices"
            className="flex items-center gap-2.5 px-2.5 py-2 rounded-md text-sm text-muted-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-foreground transition-colors"
          >
            <Settings className="w-4 h-4" />
            <span>Settings</span>
          </NavLink>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2.5 px-2.5 py-2 w-full rounded-md text-sm text-muted-foreground hover:bg-red-500/10 hover:text-red-400 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Log Out</span>
          </button>
        </div>

        {/* User Profile */}
        <div className="border-t border-sidebar-border px-3 py-3 flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-full bg-primary/20 border border-primary/40 flex items-center justify-center shrink-0">
            <span className="text-primary" style={{ fontFamily: "'Rajdhani', sans-serif", fontWeight: 700, fontSize: '12px' }}>JD</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sidebar-foreground text-xs leading-none truncate" style={{ fontWeight: 500 }}>James Doe</p>
            <p className="text-muted-foreground leading-none mt-0.5 truncate" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '9px' }}>ADMIN</p>
          </div>
          {unacknowledgedCount > 0 && (
            <Badge className="bg-destructive/20 text-destructive border-destructive/30 px-1 py-0 h-4 text-[9px]">
              {unacknowledgedCount}
            </Badge>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Bar */}
        <header className="flex items-center justify-between px-6 py-3 border-b border-border bg-card/40 shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '11px' }}>nexus.local</span>
            <span className="text-border">·</span>
            <span className="text-muted-foreground" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '11px' }}>
              {new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
            </span>
            <span className="text-border">·</span>
            <span className="text-primary" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '11px' }}>
              {new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 text-muted-foreground" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '10px' }}>
              <span className="text-green-400">●</span>
              <span>24 online</span>
              <span className="text-border mx-1">·</span>
              <span className="text-red-400">●</span>
              <span>1 offline</span>
            </div>
            <button className="relative p-1.5 rounded-md text-muted-foreground hover:text-sidebar-foreground hover:bg-sidebar-accent transition-colors">
              <Bell className="w-4 h-4" />
              {unacknowledgedCount > 0 && (
                <span className="absolute top-0.5 right-0.5 w-2 h-2 rounded-full bg-destructive" />
              )}
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
