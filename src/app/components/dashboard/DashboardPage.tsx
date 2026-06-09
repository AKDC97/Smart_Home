import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Cpu, Home, AlertTriangle, Zap, Power, Shield, Thermometer,
  ChevronRight, AlertCircle, Info, CheckCircle2, Activity,
  Lightbulb, Lock, Wind, Camera, Plug, Gauge,
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Switch } from '../ui/switch';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import {
  devices, alerts, hourlyEnergyToday, activityLog, rooms,
} from '../../data/mockData';

const onlineCount = devices.filter(d => d.status === 'online').length;
const offlineCount = devices.filter(d => d.status === 'offline').length;
const warningCount = devices.filter(d => d.status === 'warning').length;
const activeRooms = rooms.filter(r => r.isActive).length;
const activeAlerts = alerts.filter(a => !a.acknowledged).length;
const todayKwh = hourlyEnergyToday.reduce((s, d) => s + d.kwh, 0);

const alertIcon = { warning: AlertTriangle, error: AlertCircle, info: Info };
const alertColor = {
  warning: 'text-amber-400 bg-amber-400/10 border-amber-400/20',
  error: 'text-red-400 bg-red-400/10 border-red-400/20',
  info: 'text-primary bg-primary/10 border-primary/20',
};
const activityTypeColor = {
  toggle: 'bg-primary/15 text-primary',
  alert: 'bg-amber-400/15 text-amber-400',
  automation: 'bg-violet-400/15 text-violet-400',
  system: 'bg-muted text-muted-foreground',
};

function StatCard({ label, value, sub, icon: Icon, accent }: {
  label: string; value: string | number; sub: string; icon: React.ElementType; accent: string;
}) {
  return (
    <Card className="border-border bg-card">
      <CardContent className="pt-4 pb-4">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-muted-foreground mb-1" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{label}</p>
            <p className={`${accent} leading-none`} style={{ fontFamily: "'Rajdhani', sans-serif", fontWeight: 700, fontSize: '28px' }}>{value}</p>
            <p className="text-muted-foreground mt-1.5" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '10px' }}>{sub}</p>
          </div>
          <div className={`p-2 rounded-lg ${accent.replace('text-', 'bg-').replace('primary', 'primary/10').replace('green', 'green').replace('amber', 'amber').replace('red', 'red')} bg-current/10`}>
            <Icon className={`w-5 h-5 ${accent}`} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

interface QuickToggle {
  id: string;
  label: string;
  description: string;
  isOn: boolean;
  icon: React.ElementType;
}

export function DashboardPage() {
  const [masterLights, setMasterLights] = useState(true);
  const [securityArmed, setSecurityArmed] = useState(false);
  const [hvacAuto, setHvacAuto] = useState(true);
  const [nightMode, setNightMode] = useState(false);

  const quickToggles: QuickToggle[] = [
    { id: 'lights', label: 'Master Lights', description: masterLights ? '14 lights active' : 'All lights off', isOn: masterLights, icon: Lightbulb },
    { id: 'security', label: 'Security System', description: securityArmed ? 'Armed · monitoring' : 'Disarmed · standby', isOn: securityArmed, icon: Shield },
    { id: 'hvac', label: 'HVAC Auto', description: hvacAuto ? '72°F · cooling' : 'Manual override', isOn: hvacAuto, icon: Wind },
    { id: 'night', label: 'Night Mode', description: nightMode ? 'Dim & quiet mode' : 'Standard mode', isOn: nightMode, icon: Power },
  ];

  function handleToggle(id: string) {
    if (id === 'lights') setMasterLights(s => !s);
    if (id === 'security') setSecurityArmed(s => !s);
    if (id === 'hvac') setHvacAuto(s => !s);
    if (id === 'night') setNightMode(s => !s);
  }

  const unacked = alerts.filter(a => !a.acknowledged);

  return (
    <div className="p-6 space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-foreground" style={{ fontFamily: "'Rajdhani', sans-serif", fontSize: '22px', fontWeight: 700, letterSpacing: '0.05em' }}>COMMAND CENTER</h1>
          <p className="text-muted-foreground mt-0.5" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '10px' }}>
            {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link to="/analytics">
            <Button variant="outline" size="sm" className="border-border text-muted-foreground hover:text-foreground h-8 gap-1.5">
              <Gauge className="w-3.5 h-3.5" /> Analytics
            </Button>
          </Link>
          <Link to="/devices">
            <Button variant="outline" size="sm" className="border-border text-muted-foreground hover:text-foreground h-8 gap-1.5">
              <Cpu className="w-3.5 h-3.5" /> Devices
            </Button>
          </Link>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Active Devices"
          value={onlineCount}
          sub={`${offlineCount} offline · ${warningCount} warning`}
          icon={Cpu}
          accent="text-primary"
        />
        <StatCard
          label="Online Rooms"
          value={`${activeRooms}/${rooms.length}`}
          sub="6 floors monitored"
          icon={Home}
          accent="text-green-400"
        />
        <StatCard
          label="Active Alerts"
          value={activeAlerts}
          sub={`${alerts.length - activeAlerts} acknowledged`}
          icon={AlertTriangle}
          accent={activeAlerts > 0 ? 'text-amber-400' : 'text-green-400'}
        />
        <StatCard
          label="Energy Today"
          value={`${todayKwh.toFixed(1)}`}
          sub="kWh  ·  est. $1.56 so far"
          icon={Zap}
          accent="text-violet-400"
        />
      </div>

      {/* Middle Row: Quick Actions + Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        {/* Quick Actions */}
        <Card className="border-border bg-card lg:col-span-2">
          <CardHeader className="pb-2 pt-4 px-4">
            <CardTitle style={{ fontFamily: "'Rajdhani', sans-serif", fontWeight: 700, fontSize: '14px', letterSpacing: '0.06em' }} className="text-foreground flex items-center gap-2">
              <Activity className="w-4 h-4 text-primary" /> QUICK ACTIONS
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4 space-y-2">
            {quickToggles.map(toggle => (
              <div
                key={toggle.id}
                className={`flex items-center justify-between p-3 rounded-lg border transition-colors ${
                  toggle.isOn ? 'bg-primary/5 border-primary/20' : 'bg-muted/30 border-border'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div className={`p-1.5 rounded-md ${toggle.isOn ? 'bg-primary/15' : 'bg-secondary'}`}>
                    <toggle.icon className={`w-3.5 h-3.5 ${toggle.isOn ? 'text-primary' : 'text-muted-foreground'}`} />
                  </div>
                  <div>
                    <p className="text-foreground leading-none" style={{ fontSize: '12px', fontWeight: 500 }}>{toggle.label}</p>
                    <p className="text-muted-foreground mt-0.5" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '9px' }}>{toggle.description}</p>
                  </div>
                </div>
                <Switch
                  checked={toggle.isOn}
                  onCheckedChange={() => handleToggle(toggle.id)}
                />
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Active Alerts */}
        <Card className="border-border bg-card lg:col-span-3">
          <CardHeader className="pb-2 pt-4 px-4">
            <div className="flex items-center justify-between">
              <CardTitle style={{ fontFamily: "'Rajdhani', sans-serif", fontWeight: 700, fontSize: '14px', letterSpacing: '0.06em' }} className="text-foreground flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400" /> ACTIVE ALERTS
                {unacked.length > 0 && (
                  <Badge className="bg-amber-400/15 text-amber-400 border-amber-400/30 ml-1 text-[10px] h-4 px-1.5">{unacked.length}</Badge>
                )}
              </CardTitle>
              <Link to="/devices" className="text-primary hover:underline" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '10px' }}>View all</Link>
            </div>
          </CardHeader>
          <CardContent className="px-4 pb-4 space-y-2">
            {unacked.length === 0 ? (
              <div className="flex items-center gap-2 p-3 rounded-lg bg-green-400/5 border border-green-400/20">
                <CheckCircle2 className="w-4 h-4 text-green-400" />
                <span className="text-green-400" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '11px' }}>All systems nominal</span>
              </div>
            ) : (
              unacked.map(alert => {
                const Icon = alertIcon[alert.type];
                return (
                  <div key={alert.id} className={`flex items-start gap-2.5 p-3 rounded-lg border ${alertColor[alert.type]}`}>
                    <Icon className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="leading-none" style={{ fontSize: '12px', fontWeight: 500 }}>{alert.title}</p>
                      <p className="mt-0.5 opacity-70" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '10px' }}>{alert.message}</p>
                    </div>
                    <span className="text-current/50 shrink-0" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '9px' }}>
                      {new Date(alert.timestamp).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>
      </div>

      {/* Bottom Row: Energy Chart + Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        {/* Energy Chart */}
        <Card className="border-border bg-card lg:col-span-3">
          <CardHeader className="pb-2 pt-4 px-4">
            <div className="flex items-center justify-between">
              <CardTitle style={{ fontFamily: "'Rajdhani', sans-serif", fontWeight: 700, fontSize: '14px', letterSpacing: '0.06em' }} className="text-foreground flex items-center gap-2">
                <Zap className="w-4 h-4 text-primary" /> TODAY'S ENERGY
              </CardTitle>
              <Link to="/analytics" className="text-primary hover:underline" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '10px' }}>Full report</Link>
            </div>
            <p className="text-muted-foreground" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '10px' }}>Hourly consumption (kWh)</p>
          </CardHeader>
          <CardContent className="px-4 pb-4">
            <div style={{ height: 160 }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={hourlyEnergyToday} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="energyGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                  <XAxis
                    dataKey="hour"
                    tick={{ fill: '#4d6080', fontSize: 9, fontFamily: "'JetBrains Mono', monospace" }}
                    axisLine={false}
                    tickLine={false}
                    interval={3}
                  />
                  <YAxis
                    tick={{ fill: '#4d6080', fontSize: 9, fontFamily: "'JetBrains Mono', monospace" }}
                    axisLine={false}
                    tickLine={false}
                    domain={[0, 2]}
                  />
                  <Tooltip
                    contentStyle={{ background: '#0c1225', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '6px', padding: '6px 10px' }}
                    labelStyle={{ color: '#4d6080', fontFamily: "'JetBrains Mono', monospace", fontSize: '10px' }}
                    itemStyle={{ color: '#06b6d4', fontFamily: "'JetBrains Mono', monospace", fontSize: '10px' }}
                    formatter={(v: number) => [`${v} kWh`, 'Usage']}
                  />
                  <Area
                    type="monotone"
                    dataKey="kwh"
                    stroke="#06b6d4"
                    strokeWidth={1.5}
                    fill="url(#energyGrad)"
                    dot={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="flex gap-4 mt-2 pt-3 border-t border-border">
              <div>
                <p className="text-muted-foreground" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '9px', textTransform: 'uppercase' }}>Total so far</p>
                <p className="text-primary" style={{ fontFamily: "'Rajdhani', sans-serif", fontWeight: 700, fontSize: '18px' }}>{todayKwh.toFixed(1)} kWh</p>
              </div>
              <div>
                <p className="text-muted-foreground" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '9px', textTransform: 'uppercase' }}>Est. daily total</p>
                <p className="text-foreground" style={{ fontFamily: "'Rajdhani', sans-serif", fontWeight: 700, fontSize: '18px' }}>~22.8 kWh</p>
              </div>
              <div>
                <p className="text-muted-foreground" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '9px', textTransform: 'uppercase' }}>Est. cost today</p>
                <p className="text-green-400" style={{ fontFamily: "'Rajdhani', sans-serif", fontWeight: 700, fontSize: '18px' }}>$2.96</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card className="border-border bg-card lg:col-span-2">
          <CardHeader className="pb-2 pt-4 px-4">
            <CardTitle style={{ fontFamily: "'Rajdhani', sans-serif", fontWeight: 700, fontSize: '14px', letterSpacing: '0.06em' }} className="text-foreground flex items-center gap-2">
              <Activity className="w-4 h-4 text-primary" /> RECENT ACTIVITY
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4 space-y-1">
            {activityLog.map(log => (
              <div key={log.id} className="flex items-start gap-2.5 py-1.5 border-b border-border/50 last:border-0">
                <span className={`px-1.5 py-0.5 rounded text-[9px] leading-none mt-0.5 shrink-0 ${activityTypeColor[log.type]}`} style={{ fontFamily: "'JetBrains Mono', monospace" }}>
                  {log.type.toUpperCase()}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-foreground leading-none" style={{ fontSize: '11px' }}>{log.event}</p>
                  <p className="text-muted-foreground mt-0.5" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '9px' }}>
                    {log.device !== '—' ? `${log.device}` : ''}{log.room !== '—' ? ` · ${log.room}` : ''}
                  </p>
                </div>
                <span className="text-muted-foreground shrink-0" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '9px' }}>{log.timestamp}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Device Type Summary */}
      <Card className="border-border bg-card">
        <CardHeader className="pb-2 pt-4 px-4">
          <CardTitle style={{ fontFamily: "'Rajdhani', sans-serif", fontWeight: 700, fontSize: '14px', letterSpacing: '0.06em' }} className="text-foreground">DEVICE INVENTORY SUMMARY</CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
            {[
              { label: 'Lights', icon: Lightbulb, count: devices.filter(d => d.type === 'light').length, color: 'text-amber-400' },
              { label: 'Locks', icon: Lock, count: devices.filter(d => d.type === 'lock').length, color: 'text-green-400' },
              { label: 'Cameras', icon: Camera, count: devices.filter(d => d.type === 'camera').length, color: 'text-primary' },
              { label: 'Sensors', icon: Activity, count: devices.filter(d => d.type === 'sensor').length, color: 'text-violet-400' },
              { label: 'Plugs', icon: Plug, count: devices.filter(d => d.type === 'plug').length, color: 'text-orange-400' },
              { label: 'Climate', icon: Thermometer, count: devices.filter(d => d.type === 'thermostat' || d.type === 'fan').length, color: 'text-blue-400' },
              { label: 'Other', icon: Cpu, count: devices.filter(d => ['speaker','switch','sprinkler'].includes(d.type)).length, color: 'text-muted-foreground' },
            ].map(item => (
              <div key={item.label} className="flex flex-col items-center gap-1.5 p-3 rounded-lg bg-muted/30 border border-border/50">
                <item.icon className={`w-4 h-4 ${item.color}`} />
                <span className={`${item.color}`} style={{ fontFamily: "'Rajdhani', sans-serif", fontWeight: 700, fontSize: '22px', lineHeight: 1 }}>{item.count}</span>
                <span className="text-muted-foreground" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '9px', textTransform: 'uppercase' }}>{item.label}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
