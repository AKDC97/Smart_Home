import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft, Thermometer, Droplet, Lightbulb, Lock, Camera,
  Activity, Plug, Cpu, Wind, Speaker, Power, ChevronRight, Wifi, WifiOff,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Switch } from '../ui/switch';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { rooms, devices, Device } from '../../data/mockData';

const deviceTypeIcon: Record<string, React.ElementType> = {
  light: Lightbulb,
  lock: Lock,
  camera: Camera,
  sensor: Activity,
  plug: Plug,
  thermostat: Thermometer,
  speaker: Speaker,
  fan: Wind,
  switch: Power,
  sprinkler: Droplet,
};

const deviceTypeColor: Record<string, string> = {
  light: 'text-amber-400',
  lock: 'text-green-400',
  camera: 'text-primary',
  sensor: 'text-violet-400',
  plug: 'text-orange-400',
  thermostat: 'text-blue-400',
  speaker: 'text-pink-400',
  fan: 'text-sky-400',
  switch: 'text-muted-foreground',
  sprinkler: 'text-emerald-400',
};

function DeviceCard({ device: d, onToggle }: { device: Device; onToggle: (id: string) => void }) {
  const Icon = deviceTypeIcon[d.type] ?? Cpu;
  const color = deviceTypeColor[d.type] ?? 'text-muted-foreground';
  const isOnline = d.status === 'online';
  const isWarning = d.status === 'warning';

  return (
    <div className={`flex items-center gap-3 p-3.5 rounded-lg border transition-colors ${
      d.isOn ? 'bg-primary/5 border-primary/20' : isWarning ? 'bg-amber-400/5 border-amber-400/15' : 'bg-muted/20 border-border'
    }`}>
      {/* Icon */}
      <div className={`p-2 rounded-md ${d.isOn ? 'bg-primary/15' : 'bg-secondary'}`}>
        <Icon className={`w-4 h-4 ${d.isOn ? color : 'text-muted-foreground'}`} />
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5">
          <p className="text-foreground leading-none" style={{ fontSize: '12px', fontWeight: 500 }}>{d.name}</p>
          {isWarning && <Badge className="bg-amber-400/10 text-amber-400 border-amber-400/20 text-[9px] h-3.5 px-1">WARN</Badge>}
          {!isOnline && !isWarning && <Badge className="bg-red-400/10 text-red-400 border-red-400/20 text-[9px] h-3.5 px-1">OFFLINE</Badge>}
        </div>
        <div className="flex items-center gap-2 mt-0.5">
          <span className="text-muted-foreground" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '9px', textTransform: 'capitalize' }}>{d.type}</span>
          {d.value !== undefined && (
            <>
              <span className="text-border">·</span>
              <span className="text-primary" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '9px' }}>{d.value}{d.unit}</span>
            </>
          )}
          {d.battery !== undefined && (
            <>
              <span className="text-border">·</span>
              <span className={`${d.battery < 20 ? 'text-red-400' : d.battery < 40 ? 'text-amber-400' : 'text-green-400'}`} style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '9px' }}>
                {d.battery}% batt
              </span>
            </>
          )}
        </div>
        <p className="text-muted-foreground mt-0.5 flex items-center gap-1" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '9px' }}>
          {isOnline ? <Wifi className="w-2.5 h-2.5 text-green-400" /> : <WifiOff className="w-2.5 h-2.5 text-red-400" />}
          {d.lastSeen}
        </p>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-2">
        <Link to={`/devices/${d.id}/settings`} className="p-1.5 rounded-md text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors">
          <ChevronRight className="w-3.5 h-3.5" />
        </Link>
        <Switch
          checked={d.isOn}
          disabled={!isOnline && !isWarning}
          onCheckedChange={() => onToggle(d.id)}
        />
      </div>
    </div>
  );
}

export function RoomDetailPage() {
  const { id } = useParams<{ id: string }>();
  const room = rooms.find(r => r.id === id);
  const roomDevices = devices.filter(d => d.roomId === id);

  const [deviceStates, setDeviceStates] = useState<Record<string, boolean>>(
    Object.fromEntries(roomDevices.map(d => [d.id, d.isOn]))
  );
  const [masterOn, setMasterOn] = useState(room?.isActive ?? true);

  function handleDeviceToggle(deviceId: string) {
    setDeviceStates(s => ({ ...s, [deviceId]: !s[deviceId] }));
  }

  function handleMasterToggle(val: boolean) {
    setMasterOn(val);
    const update: Record<string, boolean> = {};
    roomDevices.forEach(d => { update[d.id] = d.type === 'camera' || d.type === 'sensor' ? d.isOn : val; });
    setDeviceStates(update);
  }

  if (!room) {
    return (
      <div className="p-6">
        <Link to="/rooms" className="flex items-center gap-1.5 text-primary hover:underline mb-4" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '11px' }}>
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Rooms
        </Link>
        <p className="text-muted-foreground">Room not found.</p>
      </div>
    );
  }

  const onlineCount = roomDevices.filter(d => d.status === 'online').length;
  const byType = Array.from(new Set(roomDevices.map(d => d.type)));

  return (
    <div className="p-6 space-y-5">
      {/* Back */}
      <Link to="/rooms" className="flex items-center gap-1.5 text-primary hover:text-primary/80 transition-colors" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '11px' }}>
        <ArrowLeft className="w-3.5 h-3.5" /> All Rooms
      </Link>

      {/* Room Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 style={{ fontFamily: "'Rajdhani', sans-serif", fontSize: '26px', fontWeight: 700, letterSpacing: '0.05em' }} className="text-foreground uppercase">
            {room.name}
          </h1>
          <div className="flex items-center gap-3 mt-1">
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <Thermometer className="w-3.5 h-3.5" />
              <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '11px' }}>{room.temperature}°F</span>
            </div>
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <Droplet className="w-3.5 h-3.5" />
              <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '11px' }}>{room.humidity}% RH</span>
            </div>
            <div className="flex items-center gap-1 text-muted-foreground">
              <span className={`w-1.5 h-1.5 rounded-full ${onlineCount > 0 ? 'bg-green-400' : 'bg-muted-foreground'}`} />
              <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '11px' }}>{onlineCount}/{roomDevices.length} online</span>
            </div>
          </div>
        </div>

        {/* Master control */}
        <Card className="border-border bg-card shrink-0">
          <CardContent className="px-4 py-3 flex items-center gap-3">
            <div>
              <p className="text-muted-foreground" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '9px', textTransform: 'uppercase' }}>Zone Master</p>
              <p className="text-foreground" style={{ fontSize: '12px', fontWeight: 500 }}>{masterOn ? 'Active' : 'Off'}</p>
            </div>
            <Switch checked={masterOn} onCheckedChange={handleMasterToggle} />
          </CardContent>
        </Card>
      </div>

      {/* Device Type Filter Pills */}
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-muted-foreground" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '10px' }}>TYPES:</span>
        {byType.map(type => {
          const Icon = deviceTypeIcon[type] ?? Cpu;
          const color = deviceTypeColor[type] ?? 'text-muted-foreground';
          return (
            <div key={type} className="flex items-center gap-1 px-2 py-1 rounded-md bg-secondary border border-border">
              <Icon className={`w-3 h-3 ${color}`} />
              <span className="text-muted-foreground" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '9px', textTransform: 'capitalize' }}>{type}</span>
            </div>
          );
        })}
      </div>

      {/* Devices Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-2.5">
        {roomDevices.map(device => (
          <DeviceCard
            key={device.id}
            device={{ ...device, isOn: deviceStates[device.id] ?? device.isOn }}
            onToggle={handleDeviceToggle}
          />
        ))}
      </div>

      {/* Room Stats */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="border-border bg-card">
          <CardContent className="p-4 text-center">
            <p className="text-muted-foreground" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '9px', textTransform: 'uppercase' }}>Total Devices</p>
            <p className="text-foreground mt-1" style={{ fontFamily: "'Rajdhani', sans-serif", fontWeight: 700, fontSize: '26px' }}>{roomDevices.length}</p>
          </CardContent>
        </Card>
        <Card className="border-border bg-card">
          <CardContent className="p-4 text-center">
            <p className="text-muted-foreground" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '9px', textTransform: 'uppercase' }}>Currently On</p>
            <p className="text-primary mt-1" style={{ fontFamily: "'Rajdhani', sans-serif", fontWeight: 700, fontSize: '26px' }}>
              {Object.values(deviceStates).filter(Boolean).length}
            </p>
          </CardContent>
        </Card>
        <Card className="border-border bg-card">
          <CardContent className="p-4 text-center">
            <p className="text-muted-foreground" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '9px', textTransform: 'uppercase' }}>Issues</p>
            <p className={`mt-1 ${roomDevices.some(d => d.status !== 'online') ? 'text-amber-400' : 'text-green-400'}`} style={{ fontFamily: "'Rajdhani', sans-serif", fontWeight: 700, fontSize: '26px' }}>
              {roomDevices.filter(d => d.status !== 'online').length}
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
