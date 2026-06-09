import { Link } from 'react-router-dom';
import { useState } from 'react';
import {
  Sofa, UtensilsCrossed, BedDouble, Droplets, Car, Monitor, Bed, Trees,
  Thermometer, Droplet, ChevronRight, Power,
} from 'lucide-react';
import { Card, CardContent } from '../ui/card';
import { Switch } from '../ui/switch';
import { Badge } from '../ui/badge';
import { rooms, devices } from '../../data/mockData';

const roomIconMap: Record<string, React.ElementType> = {
  Sofa,
  UtensilsCrossed,
  BedDouble,
  Droplets,
  Car,
  Monitor,
  Bed,
  Trees,
};

const floorLabel: Record<number, string> = {
  0: 'Ground / Exterior',
  1: 'First Floor',
  2: 'Second Floor',
};

export function RoomsPage() {
  const [roomStates, setRoomStates] = useState<Record<string, boolean>>(
    Object.fromEntries(rooms.map(r => [r.id, r.isActive]))
  );

  function toggleRoom(id: string) {
    setRoomStates(s => ({ ...s, [id]: !s[id] }));
  }

  const byFloor = [0, 1, 2].map(floor => ({
    floor,
    label: floorLabel[floor],
    rooms: rooms.filter(r => r.floor === floor),
  })).filter(g => g.rooms.length > 0);

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 style={{ fontFamily: "'Rajdhani', sans-serif", fontSize: '22px', fontWeight: 700, letterSpacing: '0.05em' }} className="text-foreground">ROOMS & ZONES</h1>
        <p className="text-muted-foreground mt-0.5" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '10px' }}>
          {rooms.length} zones · {Object.values(roomStates).filter(Boolean).length} active
        </p>
      </div>

      {byFloor.map(({ floor, label, rooms: floorRooms }) => (
        <div key={floor}>
          <div className="flex items-center gap-3 mb-3">
            <span className="text-muted-foreground" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{label}</span>
            <div className="flex-1 h-px bg-border" />
            <span className="text-muted-foreground" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '10px' }}>{floorRooms.length} zones</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {floorRooms.map(room => {
              const Icon = roomIconMap[room.iconName] ?? Sofa;
              const roomDevices = devices.filter(d => d.roomId === room.id);
              const onlineDevices = roomDevices.filter(d => d.status === 'online').length;
              const activeDevices = roomDevices.filter(d => d.isOn).length;
              const isActive = roomStates[room.id];
              const hasWarning = roomDevices.some(d => d.status === 'warning');
              const hasOffline = roomDevices.some(d => d.status === 'offline');

              return (
                <Card key={room.id} className={`border-border bg-card hover:border-primary/30 transition-colors ${isActive ? 'border-primary/20' : ''}`}>
                  <CardContent className="p-4">
                    {/* Room header */}
                    <div className="flex items-start justify-between mb-3">
                      <div className={`p-2.5 rounded-lg ${isActive ? 'bg-primary/15 border border-primary/25' : 'bg-secondary border border-border'}`}>
                        <Icon className={`w-5 h-5 ${isActive ? 'text-primary' : 'text-muted-foreground'}`} />
                      </div>
                      <div className="flex items-center gap-2">
                        {hasOffline && <Badge className="bg-red-400/10 text-red-400 border-red-400/25 text-[9px] h-4 px-1">OFFLINE</Badge>}
                        {hasWarning && <Badge className="bg-amber-400/10 text-amber-400 border-amber-400/25 text-[9px] h-4 px-1">WARN</Badge>}
                        <Switch
                          checked={isActive}
                          onCheckedChange={() => toggleRoom(room.id)}
                        />
                      </div>
                    </div>

                    {/* Room name */}
                    <h3 className="text-foreground leading-none mb-1" style={{ fontFamily: "'Rajdhani', sans-serif", fontWeight: 700, fontSize: '16px', letterSpacing: '0.03em' }}>
                      {room.name}
                    </h3>

                    {/* Stats row */}
                    <div className="flex items-center gap-3 mt-2 mb-3">
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <Thermometer className="w-3 h-3" />
                        <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '10px' }}>{room.temperature}°F</span>
                      </div>
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <Droplet className="w-3 h-3" />
                        <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '10px' }}>{room.humidity}%</span>
                      </div>
                    </div>

                    {/* Device stats */}
                    <div className="flex items-center justify-between pt-3 border-t border-border/60">
                      <div className="flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-green-400" />
                        <span className="text-muted-foreground" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '10px' }}>
                          {onlineDevices}/{roomDevices.length} online
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Power className="w-2.5 h-2.5 text-muted-foreground" />
                        <span className="text-muted-foreground" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '10px' }}>{activeDevices} active</span>
                      </div>
                    </div>

                    {/* View link */}
                    <Link
                      to={`/rooms/${room.id}`}
                      className="flex items-center justify-between mt-3 pt-3 border-t border-border/60 text-primary hover:text-primary/80 transition-colors group"
                    >
                      <span style={{ fontFamily: "'Rajdhani', sans-serif", fontWeight: 600, fontSize: '12px', letterSpacing: '0.05em' }}>VIEW ZONE</span>
                      <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </Link>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
