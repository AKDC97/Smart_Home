import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Lightbulb, Lock, Camera, Activity, Plug, Thermometer, Speaker, Wind, Power, Droplet, Cpu,
  Wifi, WifiOff, AlertTriangle, Search, Filter, Plus, Settings2, ChevronRight, RefreshCw,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '../ui/table';
import { devices, rooms, Device } from '../../data/mockData';

const typeIcon: Record<string, React.ElementType> = {
  light: Lightbulb, lock: Lock, camera: Camera, sensor: Activity,
  plug: Plug, thermostat: Thermometer, speaker: Speaker, fan: Wind,
  switch: Power, sprinkler: Droplet,
};
const typeColor: Record<string, string> = {
  light: 'text-amber-400', lock: 'text-green-400', camera: 'text-primary',
  sensor: 'text-violet-400', plug: 'text-orange-400', thermostat: 'text-blue-400',
  speaker: 'text-pink-400', fan: 'text-sky-400', switch: 'text-muted-foreground',
  sprinkler: 'text-emerald-400',
};

function StatusBadge({ status }: { status: Device['status'] }) {
  if (status === 'online') return (
    <div className="flex items-center gap-1.5">
      <span className="w-1.5 h-1.5 rounded-full bg-green-400 shrink-0" />
      <span className="text-green-400" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '10px' }}>online</span>
    </div>
  );
  if (status === 'warning') return (
    <div className="flex items-center gap-1.5">
      <AlertTriangle className="w-3 h-3 text-amber-400 shrink-0" />
      <span className="text-amber-400" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '10px' }}>warning</span>
    </div>
  );
  return (
    <div className="flex items-center gap-1.5">
      <WifiOff className="w-3 h-3 text-red-400 shrink-0" />
      <span className="text-red-400" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '10px' }}>offline</span>
    </div>
  );
}

function SignalBar({ strength }: { strength: number }) {
  const color = strength > 70 ? '#22c55e' : strength > 40 ? '#f59e0b' : strength > 0 ? '#ef4444' : '#4d6080';
  return (
    <div className="flex items-end gap-0.5 h-3.5">
      {[25, 50, 75, 100].map((threshold, i) => (
        <div
          key={i}
          className="w-1 rounded-sm"
          style={{
            height: `${30 + i * 20}%`,
            background: strength >= threshold ? color : 'rgba(255,255,255,0.1)',
          }}
        />
      ))}
    </div>
  );
}

type FilterType = 'all' | Device['type'];
type FilterStatus = 'all' | Device['status'];

export function DevicesPage() {
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<FilterType>('all');
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all');

  const allTypes = Array.from(new Set(devices.map(d => d.type))) as Device['type'][];

  const filtered = devices.filter(d => {
    const q = search.toLowerCase();
    const matchesSearch = !q || d.name.toLowerCase().includes(q) || d.model.toLowerCase().includes(q) || d.manufacturer.toLowerCase().includes(q);
    const matchesType = filterType === 'all' || d.type === filterType;
    const matchesStatus = filterStatus === 'all' || d.status === filterStatus;
    return matchesSearch && matchesType && matchesStatus;
  });

  const getRoomName = (roomId: string) => rooms.find(r => r.id === roomId)?.name ?? '—';

  const onlineCount = devices.filter(d => d.status === 'online').length;
  const offlineCount = devices.filter(d => d.status === 'offline').length;
  const warningCount = devices.filter(d => d.status === 'warning').length;

  return (
    <div className="p-6 space-y-5">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 style={{ fontFamily: "'Rajdhani', sans-serif", fontSize: '22px', fontWeight: 700, letterSpacing: '0.05em' }} className="text-foreground">DEVICE MANAGEMENT</h1>
          <p className="text-muted-foreground mt-0.5" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '10px' }}>
            {devices.length} registered · {onlineCount} online · {offlineCount} offline · {warningCount} warning
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="border-border text-muted-foreground hover:text-foreground h-8 gap-1.5">
            <RefreshCw className="w-3.5 h-3.5" /> Scan
          </Button>
          <Button size="sm" className="h-8 gap-1.5 bg-primary text-primary-foreground hover:bg-primary/90">
            <Plus className="w-3.5 h-3.5" /> Add Device
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-4">
        <Card className={`border-border cursor-pointer transition-colors ${filterStatus === 'all' ? 'bg-card border-primary/30' : 'bg-card hover:border-border'}`}
          onClick={() => setFilterStatus('all')}>
          <CardContent className="px-4 py-3 flex items-center gap-3">
            <Wifi className="w-4 h-4 text-muted-foreground" />
            <div>
              <p className="text-muted-foreground" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '9px' }}>ALL DEVICES</p>
              <p className="text-foreground" style={{ fontFamily: "'Rajdhani', sans-serif", fontWeight: 700, fontSize: '20px' }}>{devices.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card className={`border-border cursor-pointer transition-colors ${filterStatus === 'offline' ? 'bg-red-400/5 border-red-400/30' : 'bg-card hover:border-border'}`}
          onClick={() => setFilterStatus(filterStatus === 'offline' ? 'all' : 'offline')}>
          <CardContent className="px-4 py-3 flex items-center gap-3">
            <WifiOff className="w-4 h-4 text-red-400" />
            <div>
              <p className="text-muted-foreground" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '9px' }}>OFFLINE</p>
              <p className="text-red-400" style={{ fontFamily: "'Rajdhani', sans-serif", fontWeight: 700, fontSize: '20px' }}>{offlineCount}</p>
            </div>
          </CardContent>
        </Card>
        <Card className={`border-border cursor-pointer transition-colors ${filterStatus === 'warning' ? 'bg-amber-400/5 border-amber-400/30' : 'bg-card hover:border-border'}`}
          onClick={() => setFilterStatus(filterStatus === 'warning' ? 'all' : 'warning')}>
          <CardContent className="px-4 py-3 flex items-center gap-3">
            <AlertTriangle className="w-4 h-4 text-amber-400" />
            <div>
              <p className="text-muted-foreground" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '9px' }}>WARNING</p>
              <p className="text-amber-400" style={{ fontFamily: "'Rajdhani', sans-serif", fontWeight: 700, fontSize: '20px' }}>{warningCount}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="border-border bg-card">
        <CardContent className="px-4 py-3">
          <div className="flex items-center gap-3 flex-wrap">
            {/* Search */}
            <div className="relative flex-1 min-w-48">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
              <Input
                placeholder="Search devices, models..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="pl-8 h-8 bg-input-background border-border text-foreground placeholder:text-muted-foreground/50 focus-visible:ring-primary/40"
                style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '11px' }}
              />
            </div>

            {/* Type filter */}
            <div className="flex items-center gap-1.5">
              <Filter className="w-3 h-3 text-muted-foreground" />
              <div className="flex gap-1">
                <button
                  onClick={() => setFilterType('all')}
                  className={`px-2 py-1 rounded text-[10px] transition-colors ${filterType === 'all' ? 'bg-primary/20 text-primary border border-primary/30' : 'text-muted-foreground hover:text-foreground'}`}
                  style={{ fontFamily: "'JetBrains Mono', monospace" }}
                >
                  ALL
                </button>
                {allTypes.map(type => {
                  const Icon = typeIcon[type] ?? Cpu;
                  return (
                    <button
                      key={type}
                      onClick={() => setFilterType(filterType === type ? 'all' : type)}
                      className={`flex items-center gap-1 px-2 py-1 rounded text-[10px] transition-colors capitalize ${filterType === type ? 'bg-primary/20 text-primary border border-primary/30' : 'text-muted-foreground hover:text-foreground'}`}
                      style={{ fontFamily: "'JetBrains Mono', monospace" }}
                    >
                      <Icon className="w-2.5 h-2.5" /> {type}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Device Table */}
      <Card className="border-border bg-card">
        <CardHeader className="pb-2 pt-4 px-4">
          <CardTitle style={{ fontFamily: "'Rajdhani', sans-serif", fontWeight: 700, fontSize: '13px', letterSpacing: '0.06em' }} className="text-foreground">
            {filtered.length} DEVICE{filtered.length !== 1 ? 'S' : ''} SHOWN
          </CardTitle>
        </CardHeader>
        <CardContent className="px-0 pb-0">
          <Table>
            <TableHeader>
              <TableRow className="border-border hover:bg-transparent">
                {['Device', 'Type', 'Room', 'Status', 'Signal', 'Last Seen', 'Firmware', 'Actions'].map(h => (
                  <TableHead key={h} className="text-muted-foreground px-4" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '9px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                    {h}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map(device => {
                const Icon = typeIcon[device.type] ?? Cpu;
                const color = typeColor[device.type] ?? 'text-muted-foreground';
                return (
                  <TableRow key={device.id} className="border-border hover:bg-muted/20 transition-colors">
                    <TableCell className="px-4">
                      <div className="flex items-center gap-2">
                        <Icon className={`w-3.5 h-3.5 shrink-0 ${color}`} />
                        <div>
                          <p className="text-foreground" style={{ fontSize: '12px', fontWeight: 500 }}>{device.name}</p>
                          <p className="text-muted-foreground" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '9px' }}>{device.model}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="px-4">
                      <span className="text-muted-foreground capitalize" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '10px' }}>{device.type}</span>
                    </TableCell>
                    <TableCell className="px-4">
                      <Link to={`/rooms/${device.roomId}`} className="text-primary hover:underline" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '10px' }}>
                        {getRoomName(device.roomId)}
                      </Link>
                    </TableCell>
                    <TableCell className="px-4">
                      <StatusBadge status={device.status} />
                    </TableCell>
                    <TableCell className="px-4">
                      <div className="flex items-center gap-1.5">
                        <SignalBar strength={device.signalStrength} />
                        <span className="text-muted-foreground" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '9px' }}>{device.signalStrength}%</span>
                      </div>
                    </TableCell>
                    <TableCell className="px-4">
                      <span className="text-muted-foreground" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '10px' }}>{device.lastSeen}</span>
                    </TableCell>
                    <TableCell className="px-4">
                      <span className="text-muted-foreground" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '10px' }}>{device.firmware}</span>
                    </TableCell>
                    <TableCell className="px-4">
                      <Link
                        to={`/devices/${device.id}/settings`}
                        className="flex items-center gap-1 text-muted-foreground hover:text-primary transition-colors"
                        style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '10px' }}
                      >
                        <Settings2 className="w-3.5 h-3.5" />
                        Config
                      </Link>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
          {filtered.length === 0 && (
            <div className="py-12 text-center">
              <p className="text-muted-foreground" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '11px' }}>No devices match the current filters.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
