import { useState } from 'react';
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import { Zap, Thermometer, Download, BarChart2, TrendingDown, TrendingUp, Calendar } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import {
  dailyEnergy30, dailyEnergy7, roomEnergyBreakdown, temperatureData7,
} from '../../data/mockData';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '../ui/table';

type Period = '7d' | '30d';

const tooltipStyle = {
  contentStyle: { background: '#0c1225', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '6px', padding: '6px 10px' },
  labelStyle: { color: '#4d6080', fontFamily: "'JetBrains Mono', monospace", fontSize: '10px' },
  itemStyle: { fontFamily: "'JetBrains Mono', monospace", fontSize: '10px' },
};

function StatChip({ label, value, trend, unit = '' }: { label: string; value: string | number; trend?: 'up' | 'down' | 'neutral'; unit?: string }) {
  return (
    <div className="p-4 rounded-lg bg-muted/30 border border-border/60 flex flex-col gap-1">
      <p className="text-muted-foreground" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '9px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{label}</p>
      <div className="flex items-end gap-1.5">
        <p className="text-foreground" style={{ fontFamily: "'Rajdhani', sans-serif", fontWeight: 700, fontSize: '22px', lineHeight: 1 }}>{value}</p>
        {unit && <span className="text-muted-foreground mb-0.5" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '10px' }}>{unit}</span>}
      </div>
      {trend && (
        <div className={`flex items-center gap-1 ${trend === 'down' ? 'text-green-400' : trend === 'up' ? 'text-red-400' : 'text-muted-foreground'}`}>
          {trend === 'down' ? <TrendingDown className="w-3 h-3" /> : trend === 'up' ? <TrendingUp className="w-3 h-3" /> : null}
          <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '9px' }}>
            {trend === 'down' ? '−8% vs last period' : trend === 'up' ? '+12% vs last period' : 'stable'}
          </span>
        </div>
      )}
    </div>
  );
}

const sensorLog = [
  { time: '12:04 PM', device: 'CO₂ / Air Sensor', room: 'Kitchen', reading: '1,250 ppm', status: 'high' },
  { time: '11:30 AM', device: 'Humidity Sensor', room: 'Bathroom', reading: '65 %', status: 'normal' },
  { time: '10:45 AM', device: 'Thermostat', room: 'Living Room', reading: '72 °F', status: 'normal' },
  { time: '09:30 AM', device: 'Motion Sensor', room: 'Backyard', reading: 'Motion', status: 'triggered' },
  { time: '09:15 AM', device: 'CO₂ / Air Sensor', room: 'Kitchen', reading: '890 ppm', status: 'normal' },
  { time: '08:00 AM', device: 'Humidity Sensor', room: 'Bathroom', reading: '72 %', status: 'high' },
  { time: '07:30 AM', device: 'Thermostat', room: 'Living Room', reading: '68 °F', status: 'normal' },
  { time: '06:30 AM', device: 'Motion Sensor', room: 'Garage', reading: 'Motion', status: 'triggered' },
];

const statusBadge: Record<string, string> = {
  normal: 'bg-green-400/10 text-green-400 border-green-400/25',
  high: 'bg-amber-400/10 text-amber-400 border-amber-400/25',
  triggered: 'bg-primary/10 text-primary border-primary/25',
};

export function AnalyticsPage() {
  const [energyPeriod, setEnergyPeriod] = useState<Period>('7d');
  const [activeTab, setActiveTab] = useState<'energy' | 'temperature' | 'sensors'>('energy');

  const energyData = energyPeriod === '7d' ? dailyEnergy7 : dailyEnergy30;
  const totalKwh = energyData.length > 0 ? energyData.reduce((s, d) => s + (d?.kwh || 0), 0) : 0;
  const totalCost = energyData.length > 0 ? energyData.reduce((s, d) => s + (d?.cost || 0), 0) : 0;
  const avgKwh = energyData.length > 0 ? totalKwh / energyData.length : 0;
  const peakDay = energyData.length > 0 ? energyData.reduce((max, d) => (d?.kwh || 0) > (max?.kwh || 0) ? d : max) : null;

  return (
    <div className="p-6 space-y-5">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 style={{ fontFamily: "'Rajdhani', sans-serif", fontSize: '22px', fontWeight: 700, letterSpacing: '0.05em' }} className="text-foreground">TELEMETRY & ANALYTICS</h1>
          <p className="text-muted-foreground mt-0.5" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '10px' }}>
            Historical data · Sensor logs · Energy breakdown
          </p>
        </div>
        <Button variant="outline" size="sm" className="border-border text-muted-foreground hover:text-foreground h-8 gap-1.5">
          <Download className="w-3.5 h-3.5" /> Export CSV
        </Button>
      </div>

      {/* Tab Nav */}
      <div className="flex items-center gap-1.5 border-b border-border pb-0">
        {([
          { key: 'energy', label: 'Energy Usage', icon: Zap },
          { key: 'temperature', label: 'Temperature', icon: Thermometer },
          { key: 'sensors', label: 'Sensor Logs', icon: BarChart2 },
        ] as const).map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setActiveTab(key)}
            className={`flex items-center gap-1.5 px-3 py-2.5 border-b-2 transition-colors -mb-px ${
              activeTab === key
                ? 'border-primary text-primary'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
            style={{ fontFamily: "'Rajdhani', sans-serif", fontWeight: 600, fontSize: '13px', letterSpacing: '0.04em' }}
          >
            <Icon className="w-3.5 h-3.5" />
            {label}
          </button>
        ))}
      </div>

      {/* Energy Tab */}
      {activeTab === 'energy' && (
        <div className="space-y-4">
          {/* Period selector */}
          <div className="flex items-center gap-2">
            <Calendar className="w-3.5 h-3.5 text-muted-foreground" />
            <span className="text-muted-foreground" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '10px' }}>PERIOD:</span>
            {(['7d', '30d'] as Period[]).map(p => (
              <button
                key={p}
                onClick={() => setEnergyPeriod(p)}
                className={`px-2.5 py-1 rounded-md transition-colors ${
                  energyPeriod === p
                    ? 'bg-primary/20 text-primary border border-primary/30'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
                style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '10px' }}
              >
                {p}
              </button>
            ))}
          </div>

          {/* KPI Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <StatChip label="Total Consumption" value={totalKwh.toFixed(1)} unit="kWh" trend="down" />
            <StatChip label="Total Cost" value={`$${totalCost.toFixed(2)}`} trend="down" />
            <StatChip label="Daily Average" value={avgKwh.toFixed(1)} unit="kWh" trend="neutral" />
            <StatChip label="Peak Day" value={peakDay ? peakDay.kwh.toFixed(1) : '—'} unit="kWh" />
          </div>

          {/* Area Chart */}
          <Card className="border-border bg-card">
            <CardHeader className="pb-2 pt-4 px-4">
              <CardTitle className="text-foreground flex items-center gap-2" style={{ fontFamily: "'Rajdhani', sans-serif", fontWeight: 700, fontSize: '13px', letterSpacing: '0.06em' }}>
                <Zap className="w-4 h-4 text-primary" /> DAILY ENERGY CONSUMPTION
                <Badge className="bg-primary/15 text-primary border-primary/30 text-[9px] ml-auto">{energyPeriod.toUpperCase()}</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              <div style={{ height: 200 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={energyData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="kwhGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.2} />
                        <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                    <XAxis
                      dataKey="label"
                      tick={{ fill: '#4d6080', fontSize: 9, fontFamily: "'JetBrains Mono', monospace" }}
                      axisLine={false}
                      tickLine={false}
                      interval={energyPeriod === '30d' ? 4 : 0}
                    />
                    <YAxis
                      tick={{ fill: '#4d6080', fontSize: 9, fontFamily: "'JetBrains Mono', monospace" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      {...tooltipStyle}
                      formatter={(v: number) => [`${v} kWh`, 'Usage']}
                    />
                    <Area
                      type="monotone"
                      dataKey="kwh"
                      stroke="#06b6d4"
                      strokeWidth={1.5}
                      fill="url(#kwhGrad)"
                      dot={energyPeriod === '7d' ? { fill: '#06b6d4', r: 3 } : false}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Room Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card className="border-border bg-card">
              <CardHeader className="pb-2 pt-4 px-4">
                <CardTitle className="text-foreground" style={{ fontFamily: "'Rajdhani', sans-serif", fontWeight: 700, fontSize: '13px', letterSpacing: '0.06em' }}>
                  ENERGY BY ROOM (TODAY)
                </CardTitle>
              </CardHeader>
              <CardContent className="px-4 pb-4">
                <div style={{ height: 200 }}>
                  {roomEnergyBreakdown && roomEnergyBreakdown.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={roomEnergyBreakdown} layout="vertical" margin={{ top: 0, right: 30, left: 0, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" horizontal={false} />
                        <XAxis
                          type="number"
                          tick={{ fill: '#4d6080', fontSize: 9, fontFamily: "'JetBrains Mono', monospace" }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <YAxis
                          dataKey="room"
                          type="category"
                          tick={{ fill: '#4d6080', fontSize: 9, fontFamily: "'JetBrains Mono', monospace" }}
                          axisLine={false}
                          tickLine={false}
                          width={90}
                        />
                        <Tooltip
                          {...tooltipStyle}
                          formatter={(v: number) => [`${v} kWh`, 'Usage']}
                        />
                        <Bar dataKey="kwh" fill="#06b6d4" radius={[0, 3, 3, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-full flex items-center justify-center text-muted-foreground">
                      No energy data available
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Cost Table */}
            <Card className="border-border bg-card">
              <CardHeader className="pb-2 pt-4 px-4">
                <CardTitle className="text-foreground" style={{ fontFamily: "'Rajdhani', sans-serif", fontWeight: 700, fontSize: '13px', letterSpacing: '0.06em' }}>
                  ROOM COST BREAKDOWN
                </CardTitle>
              </CardHeader>
              <CardContent className="px-0 pb-4">
                <Table>
                  <TableHeader>
                    <TableRow className="border-border hover:bg-transparent">
                      {['Room', 'kWh', 'Share', 'Est. Cost'].map(h => (
                        <TableHead key={h} className="px-4 text-muted-foreground" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '9px', textTransform: 'uppercase' }}>{h}</TableHead>
                      ))}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {roomEnergyBreakdown && roomEnergyBreakdown.length > 0 ? (
                      roomEnergyBreakdown.map(row => row ? (
                        <TableRow key={row.room} className="border-border hover:bg-muted/20">
                          <TableCell className="px-4 text-foreground" style={{ fontSize: '11px' }}>{row.room}</TableCell>
                          <TableCell className="px-4 text-primary" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '10px' }}>{row.kwh}</TableCell>
                          <TableCell className="px-4">
                            <div className="flex items-center gap-2">
                              <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                                <div className="h-full bg-primary/60 rounded-full" style={{ width: `${row.percent}%` }} />
                              </div>
                              <span className="text-muted-foreground" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '10px' }}>{row.percent}%</span>
                            </div>
                          </TableCell>
                          <TableCell className="px-4 text-green-400" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '10px' }}>
                            ${(row.kwh * 0.13).toFixed(2)}
                          </TableCell>
                        </TableRow>
                      ) : null)
                    ) : (
                      <TableRow>
                        <TableCell colSpan={4} className="px-4 py-6 text-center text-muted-foreground">
                          No energy data available
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* Temperature Tab */}
      {activeTab === 'temperature' && (
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <StatChip label="Indoor Avg" value="71.8" unit="°F" trend="neutral" />
            <StatChip label="Outdoor Avg" value="74.4" unit="°F" />
            <StatChip label="HVAC Runtime" value="4.2" unit="hr/day" trend="down" />
          </div>

          <Card className="border-border bg-card">
            <CardHeader className="pb-2 pt-4 px-4">
              <CardTitle className="text-foreground flex items-center gap-2" style={{ fontFamily: "'Rajdhani', sans-serif", fontWeight: 700, fontSize: '13px', letterSpacing: '0.06em' }}>
                <Thermometer className="w-4 h-4 text-blue-400" /> 7-DAY TEMPERATURE TREND
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              <div style={{ height: 240 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={temperatureData7} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                    <XAxis
                      dataKey="date"
                      tick={{ fill: '#4d6080', fontSize: 9, fontFamily: "'JetBrains Mono', monospace" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fill: '#4d6080', fontSize: 9, fontFamily: "'JetBrains Mono', monospace" }}
                      axisLine={false}
                      tickLine={false}
                      domain={[60, 85]}
                    />
                    <Tooltip
                      {...tooltipStyle}
                      formatter={(v: number, name: string) => [`${v}°F`, name]}
                    />
                    <Legend
                      wrapperStyle={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '10px', color: '#4d6080', paddingTop: '8px' }}
                    />
                    <Line type="monotone" dataKey="indoor" stroke="#06b6d4" strokeWidth={1.5} dot={{ fill: '#06b6d4', r: 3 }} name="Indoor" />
                    <Line type="monotone" dataKey="outdoor" stroke="#f59e0b" strokeWidth={1.5} dot={{ fill: '#f59e0b', r: 3 }} name="Outdoor" strokeDasharray="4 4" />
                    <Line type="monotone" dataKey="setpoint" stroke="#22c55e" strokeWidth={1} dot={false} name="Setpoint" strokeDasharray="2 4" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Sensors Tab */}
      {activeTab === 'sensors' && (
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <StatChip label="Events Today" value="48" />
            <StatChip label="Active Sensors" value="6" unit="online" />
            <StatChip label="Alerts Triggered" value="3" trend="up" />
          </div>

          <Card className="border-border bg-card">
            <CardHeader className="pb-2 pt-4 px-4">
              <div className="flex items-center justify-between">
                <CardTitle className="text-foreground" style={{ fontFamily: "'Rajdhani', sans-serif", fontWeight: 700, fontSize: '13px', letterSpacing: '0.06em' }}>
                  SENSOR EVENT LOG — TODAY
                </CardTitle>
                <Button variant="outline" size="sm" className="border-border text-muted-foreground hover:text-foreground h-7 gap-1.5 text-xs">
                  <Download className="w-3 h-3" /> Export
                </Button>
              </div>
            </CardHeader>
            <CardContent className="px-0 pb-4">
              <Table>
                <TableHeader>
                  <TableRow className="border-border hover:bg-transparent">
                    {['Time', 'Device', 'Room', 'Reading', 'Status'].map(h => (
                      <TableHead key={h} className="px-4 text-muted-foreground" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '9px', textTransform: 'uppercase' }}>{h}</TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sensorLog.map((log, i) => (
                    <TableRow key={i} className="border-border hover:bg-muted/20">
                      <TableCell className="px-4 text-muted-foreground" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '10px' }}>{log.time}</TableCell>
                      <TableCell className="px-4 text-foreground" style={{ fontSize: '11px' }}>{log.device}</TableCell>
                      <TableCell className="px-4 text-muted-foreground" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '10px' }}>{log.room}</TableCell>
                      <TableCell className="px-4 text-primary" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '10px' }}>{log.reading}</TableCell>
                      <TableCell className="px-4">
                        <Badge className={`${statusBadge[log.status]} text-[9px] h-4 px-1.5 border capitalize`}>
                          {log.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
