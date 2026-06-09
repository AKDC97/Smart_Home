import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft, Save, Trash2, RefreshCw, Wifi, WifiOff, AlertTriangle,
  Lightbulb, Lock, Camera, Activity, Plug, Thermometer, Speaker, Wind,
  Power, Cpu, Clock, ChevronDown, ChevronUp, Droplet,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Switch } from '../ui/switch';
import { Badge } from '../ui/badge';
import { devices, rooms } from '../../data/mockData';

const typeIcon: Record<string, React.ElementType> = {
  light: Lightbulb, lock: Lock, camera: Camera, sensor: Activity,
  plug: Plug, thermostat: Thermometer, speaker: Speaker, fan: Wind,
  switch: Power, sprinkler: Droplet,
};

const dayAbbr = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function DeviceSettingsPage() {
  const { id } = useParams<{ id: string }>();
  const device = devices.find(d => d.id === id);

  const [name, setName] = useState(device?.name ?? '');
  const [roomId, setRoomId] = useState(device?.roomId ?? '');
  const [scheduleOn, setScheduleOn] = useState(false);
  const [onTime, setOnTime] = useState('06:30');
  const [offTime, setOffTime] = useState('23:00');
  const [activeDays, setActiveDays] = useState([1, 2, 3, 4, 5]);
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [saved, setSaved] = useState(false);

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  function toggleDay(day: number) {
    setActiveDays(s => s.includes(day) ? s.filter(d => d !== day) : [...s, day]);
  }

  if (!device) {
    return (
      <div className="p-6">
        <Link to="/devices" className="flex items-center gap-1.5 text-primary hover:underline mb-4" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '11px' }}>
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Devices
        </Link>
        <p className="text-muted-foreground">Device not found.</p>
      </div>
    );
  }

  const Icon = typeIcon[device.type] ?? Cpu;

  return (
    <div className="p-6 space-y-5 max-w-3xl">
      {/* Back */}
      <Link to="/devices" className="flex items-center gap-1.5 text-primary hover:text-primary/80 transition-colors" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '11px' }}>
        <ArrowLeft className="w-3.5 h-3.5" /> All Devices
      </Link>

      {/* Device Header */}
      <div className="flex items-start gap-4">
        <div className={`p-3 rounded-xl border ${device.status === 'online' ? 'bg-primary/10 border-primary/25' : 'bg-secondary border-border'}`}>
          <Icon className={`w-6 h-6 ${device.status === 'online' ? 'text-primary' : 'text-muted-foreground'}`} />
        </div>
        <div className="flex-1">
          <h1 style={{ fontFamily: "'Rajdhani', sans-serif", fontSize: '22px', fontWeight: 700, letterSpacing: '0.05em' }} className="text-foreground">
            {device.name}
          </h1>
          <div className="flex items-center gap-3 mt-1 flex-wrap">
            <span className="text-muted-foreground capitalize" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '10px' }}>{device.type}</span>
            <span className="text-border">·</span>
            <span className="text-muted-foreground" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '10px' }}>{device.manufacturer} {device.model}</span>
            <span className="text-border">·</span>
            {device.status === 'online' ? (
              <div className="flex items-center gap-1 text-green-400">
                <Wifi className="w-3 h-3" />
                <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '10px' }}>online</span>
              </div>
            ) : device.status === 'warning' ? (
              <div className="flex items-center gap-1 text-amber-400">
                <AlertTriangle className="w-3 h-3" />
                <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '10px' }}>warning</span>
              </div>
            ) : (
              <div className="flex items-center gap-1 text-red-400">
                <WifiOff className="w-3 h-3" />
                <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '10px' }}>offline</span>
              </div>
            )}
          </div>
        </div>
        {saved && (
          <Badge className="bg-green-400/15 text-green-400 border-green-400/30 px-2 py-1">
            ✓ Saved
          </Badge>
        )}
      </div>

      {/* Connection Info */}
      <Card className="border-border bg-card">
        <CardHeader className="pb-2 pt-4 px-4">
          <CardTitle style={{ fontFamily: "'Rajdhani', sans-serif", fontWeight: 700, fontSize: '13px', letterSpacing: '0.06em' }} className="text-foreground flex items-center gap-2">
            <Wifi className="w-3.5 h-3.5 text-primary" /> CONNECTION INFO
          </CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {[
              { label: 'IP ADDRESS', value: device.ip },
              { label: 'MAC ADDRESS', value: device.mac },
              { label: 'SIGNAL', value: `${device.signalStrength}%` },
              { label: 'FIRMWARE', value: device.firmware },
              { label: 'LAST SEEN', value: device.lastSeen },
              ...(device.battery !== undefined ? [{ label: 'BATTERY', value: `${device.battery}%` }] : []),
            ].map(item => (
              <div key={item.label} className="p-3 rounded-lg bg-muted/30 border border-border/60">
                <p className="text-muted-foreground" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '9px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{item.label}</p>
                <p className="text-foreground mt-1" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '11px' }}>{item.value}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Edit Form */}
      <form onSubmit={handleSave}>
        <Card className="border-border bg-card">
          <CardHeader className="pb-2 pt-4 px-4">
            <CardTitle style={{ fontFamily: "'Rajdhani', sans-serif", fontWeight: 700, fontSize: '13px', letterSpacing: '0.06em' }} className="text-foreground">DEVICE SETTINGS</CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4 space-y-4">
            <div className="space-y-1.5">
              <Label className="text-muted-foreground" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '10px', textTransform: 'uppercase' }}>Display Name</Label>
              <Input
                value={name}
                onChange={e => setName(e.target.value)}
                className="bg-input-background border-border text-foreground focus-visible:ring-primary/40 h-9"
                style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '12px' }}
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-muted-foreground" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '10px', textTransform: 'uppercase' }}>Assigned Room</Label>
              {/* using native select — no kit Select component conflicts */}
              <select
                value={roomId}
                onChange={e => setRoomId(e.target.value)}
                className="w-full h-9 px-3 rounded-md border border-border bg-input-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
                style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '12px' }}
              >
                {rooms.map(r => (
                  <option key={r.id} value={r.id} style={{ background: '#0c1225' }}>{r.name}</option>
                ))}
              </select>
            </div>

            {/* Schedule */}
            <div className="space-y-3 pt-2 border-t border-border">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-foreground" style={{ fontSize: '12px', fontWeight: 500 }}>Auto Schedule</p>
                  <p className="text-muted-foreground mt-0.5" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '10px' }}>Automatically turn on/off on a schedule</p>
                </div>
                <Switch checked={scheduleOn} onCheckedChange={setScheduleOn} />
              </div>

              {scheduleOn && (
                <div className="space-y-3 pt-2">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label className="text-muted-foreground flex items-center gap-1.5" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '10px', textTransform: 'uppercase' }}>
                        <Clock className="w-3 h-3" /> Turn On
                      </Label>
                      <Input
                        type="time"
                        value={onTime}
                        onChange={e => setOnTime(e.target.value)}
                        className="bg-input-background border-border text-foreground focus-visible:ring-primary/40 h-9"
                        style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '12px' }}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-muted-foreground flex items-center gap-1.5" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '10px', textTransform: 'uppercase' }}>
                        <Clock className="w-3 h-3" /> Turn Off
                      </Label>
                      <Input
                        type="time"
                        value={offTime}
                        onChange={e => setOffTime(e.target.value)}
                        className="bg-input-background border-border text-foreground focus-visible:ring-primary/40 h-9"
                        style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '12px' }}
                      />
                    </div>
                  </div>
                  <div>
                    <p className="text-muted-foreground mb-2" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '10px', textTransform: 'uppercase' }}>Active Days</p>
                    <div className="flex gap-1.5">
                      {dayAbbr.map((day, i) => (
                        <button
                          key={day}
                          type="button"
                          onClick={() => toggleDay(i)}
                          className={`w-8 h-8 rounded-md text-[11px] transition-colors ${
                            activeDays.includes(i)
                              ? 'bg-primary/20 text-primary border border-primary/30'
                              : 'bg-secondary text-muted-foreground border border-border hover:border-primary/30'
                          }`}
                          style={{ fontFamily: "'Rajdhani', sans-serif", fontWeight: 600 }}
                        >
                          {day[0]}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Advanced */}
            <div className="pt-2 border-t border-border">
              <button
                type="button"
                onClick={() => setAdvancedOpen(s => !s)}
                className="flex items-center justify-between w-full text-left"
              >
                <p className="text-muted-foreground" style={{ fontFamily: "'Rajdhani', sans-serif", fontWeight: 600, fontSize: '12px', letterSpacing: '0.05em' }}>ADVANCED OPTIONS</p>
                {advancedOpen ? <ChevronUp className="w-3.5 h-3.5 text-muted-foreground" /> : <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />}
              </button>
              {advancedOpen && (
                <div className="mt-3 space-y-3">
                  <div className="flex items-center justify-between py-2.5 px-3 rounded-lg bg-muted/30 border border-border">
                    <div>
                      <p className="text-foreground" style={{ fontSize: '12px', fontWeight: 500 }}>Include in energy reporting</p>
                      <p className="text-muted-foreground" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '10px' }}>Track this device's power consumption</p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                  <div className="flex items-center justify-between py-2.5 px-3 rounded-lg bg-muted/30 border border-border">
                    <div>
                      <p className="text-foreground" style={{ fontSize: '12px', fontWeight: 500 }}>Away mode override</p>
                      <p className="text-muted-foreground" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '10px' }}>Force off when Away Mode activates</p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                  <div className="flex items-center justify-between py-2.5 px-3 rounded-lg bg-muted/30 border border-border">
                    <div>
                      <p className="text-foreground" style={{ fontSize: '12px', fontWeight: 500 }}>Offline alerts</p>
                      <p className="text-muted-foreground" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '10px' }}>Notify when device goes offline</p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                  <div className="p-3 rounded-lg bg-red-400/5 border border-red-400/15">
                    <p className="text-red-400 mb-2" style={{ fontFamily: "'Rajdhani', sans-serif", fontWeight: 600, fontSize: '12px' }}>DANGER ZONE</p>
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="border-amber-400/30 text-amber-400 hover:bg-amber-400/10 h-7 text-xs gap-1.5"
                      >
                        <RefreshCw className="w-3 h-3" /> Factory Reset
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="border-red-400/30 text-red-400 hover:bg-red-400/10 h-7 text-xs gap-1.5"
                      >
                        <Trash2 className="w-3 h-3" /> Remove Device
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex gap-2 pt-2">
              <Button type="submit" className="bg-primary text-primary-foreground hover:bg-primary/90 h-9 gap-1.5">
                <Save className="w-3.5 h-3.5" /> Save Settings
              </Button>
              <Button
                type="button"
                variant="outline"
                size="default"
                className="border-border text-muted-foreground hover:text-foreground h-9 gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Check Firmware
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  );
}
