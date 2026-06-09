import { useState } from 'react';
import {
  Zap, Clock, Activity, MapPin, Cpu, Plus, Play, Trash2,
  Edit3, ChevronRight, CheckCircle2, X,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Switch } from '../ui/switch';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { automations, Automation } from '../../data/mockData';

const triggerIcon: Record<string, React.ElementType> = {
  time: Clock, sensor: Activity, device: Cpu, location: MapPin,
};
const triggerColor: Record<string, string> = {
  time: 'text-primary', sensor: 'text-violet-400', device: 'text-amber-400', location: 'text-green-400',
};
const categoryColor: Record<string, string> = {
  routine: 'bg-primary/15 text-primary border-primary/30',
  security: 'bg-green-400/15 text-green-400 border-green-400/30',
  energy: 'bg-amber-400/15 text-amber-400 border-amber-400/30',
  comfort: 'bg-violet-400/15 text-violet-400 border-violet-400/30',
};

function formatLastRun(ts: string | null): string {
  if (!ts) return 'Never';
  const d = new Date(ts);
  const now = new Date('2026-06-09T12:05:00');
  const diffMs = now.getTime() - d.getTime();
  const diffH = Math.floor(diffMs / 3600000);
  if (diffH < 1) return 'Just now';
  if (diffH < 24) return `${diffH}h ago`;
  return `${Math.floor(diffH / 24)}d ago`;
}

interface NewAutomation {
  name: string;
  triggerType: string;
  triggerDesc: string;
  conditions: string;
  actions: string;
  category: string;
}

export function AutomationsPage() {
  const [autoStates, setAutoStates] = useState<Record<string, boolean>>(
    Object.fromEntries(automations.map(a => [a.id, a.isEnabled]))
  );
  const [expanded, setExpanded] = useState<string | null>(null);
  const [showBuilder, setShowBuilder] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [newAuto, setNewAuto] = useState<NewAutomation>({
    name: '', triggerType: 'time', triggerDesc: '', conditions: '', actions: '', category: 'routine',
  });
  const [builderSaved, setBuilderSaved] = useState(false);

  function toggleAuto(id: string) {
    setAutoStates(s => ({ ...s, [id]: !s[id] }));
  }

  function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setBuilderSaved(true);
    setTimeout(() => { setBuilderSaved(false); setShowBuilder(false); }, 1500);
  }

  const categories = ['all', 'routine', 'security', 'energy', 'comfort'];
  const filtered = activeCategory === 'all'
    ? automations
    : automations.filter(a => a.category === activeCategory);

  const enabledCount = Object.values(autoStates).filter(Boolean).length;

  return (
    <div className="p-6 space-y-5">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 style={{ fontFamily: "'Rajdhani', sans-serif", fontSize: '22px', fontWeight: 700, letterSpacing: '0.05em' }} className="text-foreground">AUTOMATIONS & ROUTINES</h1>
          <p className="text-muted-foreground mt-0.5" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '10px' }}>
            {automations.length} rules · {enabledCount} active
          </p>
        </div>
        <Button
          size="sm"
          onClick={() => setShowBuilder(true)}
          className="h-8 gap-1.5 bg-primary text-primary-foreground hover:bg-primary/90"
        >
          <Plus className="w-3.5 h-3.5" /> New Routine
        </Button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-4 gap-3">
        {(['all', 'routine', 'security', 'energy', 'comfort'] as const).filter(c => c !== 'all').map(cat => {
          const count = automations.filter(a => a.category === cat).length;
          const enabledCat = automations.filter(a => a.category === cat && autoStates[a.id]).length;
          return (
            <Card
              key={cat}
              className={`border-border bg-card cursor-pointer transition-all hover:border-primary/30 ${activeCategory === cat ? 'border-primary/40 bg-primary/5' : ''}`}
              onClick={() => setActiveCategory(activeCategory === cat ? 'all' : cat)}
            >
              <CardContent className="px-3 py-3 text-center">
                <p className="text-muted-foreground capitalize" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '9px', textTransform: 'uppercase' }}>{cat}</p>
                <p className="text-foreground mt-0.5" style={{ fontFamily: "'Rajdhani', sans-serif", fontWeight: 700, fontSize: '22px' }}>{count}</p>
                <p className="text-muted-foreground" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '9px' }}>{enabledCat} on</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Filter tabs */}
      <div className="flex items-center gap-1.5">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-3 py-1.5 rounded-md capitalize transition-colors ${
              activeCategory === cat
                ? 'bg-primary/20 text-primary border border-primary/30'
                : 'text-muted-foreground hover:text-foreground'
            }`}
            style={{ fontFamily: "'Rajdhani', sans-serif", fontWeight: 600, fontSize: '12px', letterSpacing: '0.04em' }}
          >
            {cat === 'all' ? 'ALL' : cat.toUpperCase()}
          </button>
        ))}
      </div>

      {/* Automations List */}
      <div className="space-y-2">
        {filtered.map(auto => {
          const TriggerIcon = triggerIcon[auto.trigger.type] ?? Zap;
          const tColor = triggerColor[auto.trigger.type] ?? 'text-primary';
          const isEnabled = autoStates[auto.id];
          const isExpanded = expanded === auto.id;

          return (
            <Card key={auto.id} className={`border-border bg-card transition-colors ${isEnabled ? 'border-primary/15' : ''}`}>
              <CardContent className="p-0">
                {/* Compact Row */}
                <div className="flex items-center gap-3 px-4 py-3.5">
                  {/* Trigger icon */}
                  <div className={`p-2 rounded-lg shrink-0 ${isEnabled ? 'bg-primary/10' : 'bg-secondary'}`}>
                    <TriggerIcon className={`w-4 h-4 ${isEnabled ? tColor : 'text-muted-foreground'}`} />
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-foreground" style={{ fontSize: '13px', fontWeight: 500 }}>{auto.name}</p>
                      <Badge className={`${categoryColor[auto.category]} text-[9px] h-4 px-1.5 border`}>
                        {auto.category.toUpperCase()}
                      </Badge>
                      {!isEnabled && (
                        <Badge className="bg-muted text-muted-foreground border-border text-[9px] h-4 px-1.5">DISABLED</Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-3 mt-0.5">
                      <span className={tColor} style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '10px' }}>
                        IF: {auto.trigger.description}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 mt-0.5">
                      <span className="text-muted-foreground" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '10px' }}>
                        ran {auto.runCount}× · last: {formatLastRun(auto.lastRun)}
                      </span>
                    </div>
                  </div>

                  {/* Controls */}
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => setExpanded(isExpanded ? null : auto.id)}
                      className="p-1.5 rounded-md text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
                    >
                      <ChevronRight className={`w-3.5 h-3.5 transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
                    </button>
                    <Switch checked={isEnabled} onCheckedChange={() => toggleAuto(auto.id)} />
                  </div>
                </div>

                {/* Expanded Detail */}
                {isExpanded && (
                  <div className="px-4 pb-4 border-t border-border/60 pt-3 space-y-3">
                    <p className="text-muted-foreground" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '10px' }}>{auto.description}</p>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {/* Trigger */}
                      <div className="p-3 rounded-lg bg-primary/5 border border-primary/15">
                        <p className="text-primary mb-2" style={{ fontFamily: "'Rajdhani', sans-serif", fontWeight: 700, fontSize: '11px', letterSpacing: '0.08em' }}>TRIGGER</p>
                        <p className="text-foreground" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '10px' }}>{auto.trigger.description}</p>
                      </div>

                      {/* Conditions */}
                      <div className="p-3 rounded-lg bg-amber-400/5 border border-amber-400/15">
                        <p className="text-amber-400 mb-2" style={{ fontFamily: "'Rajdhani', sans-serif", fontWeight: 700, fontSize: '11px', letterSpacing: '0.08em' }}>
                          CONDITIONS ({auto.conditions.length})
                        </p>
                        {auto.conditions.length === 0 ? (
                          <p className="text-muted-foreground" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '10px' }}>None — always runs</p>
                        ) : (
                          auto.conditions.map((c, i) => (
                            <p key={i} className="text-foreground" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '10px' }}>• {c}</p>
                          ))
                        )}
                      </div>

                      {/* Actions */}
                      <div className="p-3 rounded-lg bg-green-400/5 border border-green-400/15">
                        <p className="text-green-400 mb-2" style={{ fontFamily: "'Rajdhani', sans-serif", fontWeight: 700, fontSize: '11px', letterSpacing: '0.08em' }}>
                          ACTIONS ({auto.actions.length})
                        </p>
                        {auto.actions.map((a, i) => (
                          <p key={i} className="text-foreground" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '10px' }}>• {a}</p>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        className="border-green-400/30 text-green-400 hover:bg-green-400/10 h-7 text-xs gap-1.5"
                      >
                        <Play className="w-3 h-3" /> Run Now
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="border-border text-muted-foreground hover:text-foreground h-7 text-xs gap-1.5"
                      >
                        <Edit3 className="w-3 h-3" /> Edit Rule
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="border-red-400/30 text-red-400 hover:bg-red-400/10 h-7 text-xs gap-1.5 ml-auto"
                      >
                        <Trash2 className="w-3 h-3" /> Delete
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* New Automation Modal */}
      {showBuilder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <Card className="border-border bg-card w-full max-w-lg shadow-2xl">
            <CardHeader className="pb-2 pt-4 px-5 border-b border-border">
              <div className="flex items-center justify-between">
                <CardTitle style={{ fontFamily: "'Rajdhani', sans-serif", fontWeight: 700, fontSize: '16px', letterSpacing: '0.06em' }} className="text-foreground flex items-center gap-2">
                  <Plus className="w-4 h-4 text-primary" /> NEW ROUTINE
                </CardTitle>
                <button onClick={() => setShowBuilder(false)} className="p-1 rounded text-muted-foreground hover:text-foreground">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </CardHeader>
            <form onSubmit={handleCreate}>
              <CardContent className="px-5 py-4 space-y-4">
                <div className="space-y-1.5">
                  <Label className="text-muted-foreground" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '10px', textTransform: 'uppercase' }}>Routine Name</Label>
                  <Input
                    value={newAuto.name}
                    onChange={e => setNewAuto(s => ({ ...s, name: e.target.value }))}
                    placeholder="e.g. Good Morning"
                    className="bg-input-background border-border text-foreground placeholder:text-muted-foreground/50 focus-visible:ring-primary/40 h-9"
                    style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '12px' }}
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label className="text-muted-foreground" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '10px', textTransform: 'uppercase' }}>Trigger Type</Label>
                    <select
                      value={newAuto.triggerType}
                      onChange={e => setNewAuto(s => ({ ...s, triggerType: e.target.value }))}
                      className="w-full h-9 px-3 rounded-md border border-border bg-input-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
                      style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '12px' }}
                    >
                      <option value="time" style={{ background: '#0c1225' }}>Time / Schedule</option>
                      <option value="sensor" style={{ background: '#0c1225' }}>Sensor Reading</option>
                      <option value="device" style={{ background: '#0c1225' }}>Device State</option>
                      <option value="location" style={{ background: '#0c1225' }}>Location / Presence</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-muted-foreground" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '10px', textTransform: 'uppercase' }}>Category</Label>
                    <select
                      value={newAuto.category}
                      onChange={e => setNewAuto(s => ({ ...s, category: e.target.value }))}
                      className="w-full h-9 px-3 rounded-md border border-border bg-input-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
                      style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '12px' }}
                    >
                      <option value="routine" style={{ background: '#0c1225' }}>Routine</option>
                      <option value="security" style={{ background: '#0c1225' }}>Security</option>
                      <option value="energy" style={{ background: '#0c1225' }}>Energy</option>
                      <option value="comfort" style={{ background: '#0c1225' }}>Comfort</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-muted-foreground" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '10px', textTransform: 'uppercase' }}>
                    IF — Trigger Condition
                  </Label>
                  <Input
                    value={newAuto.triggerDesc}
                    onChange={e => setNewAuto(s => ({ ...s, triggerDesc: e.target.value }))}
                    placeholder="e.g. Weekdays at 6:30 AM"
                    className="bg-input-background border-border text-foreground placeholder:text-muted-foreground/50 focus-visible:ring-primary/40 h-9"
                    style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '12px' }}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-muted-foreground" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '10px', textTransform: 'uppercase' }}>
                    AND — Conditions (optional, one per line)
                  </Label>
                  <textarea
                    value={newAuto.conditions}
                    onChange={e => setNewAuto(s => ({ ...s, conditions: e.target.value }))}
                    placeholder="e.g. Home mode: Active"
                    rows={2}
                    className="w-full px-3 py-2 rounded-md border border-border bg-input-background text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary/40 resize-none"
                    style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '12px' }}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-muted-foreground" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '10px', textTransform: 'uppercase' }}>
                    THEN — Actions (one per line)
                  </Label>
                  <textarea
                    value={newAuto.actions}
                    onChange={e => setNewAuto(s => ({ ...s, actions: e.target.value }))}
                    placeholder="e.g. Turn on bedroom lights to 40%"
                    rows={3}
                    className="w-full px-3 py-2 rounded-md border border-border bg-input-background text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary/40 resize-none"
                    style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '12px' }}
                    required
                  />
                </div>

                <div className="flex gap-2 pt-1">
                  <Button type="submit" className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90 h-9 gap-1.5">
                    {builderSaved ? (
                      <><CheckCircle2 className="w-3.5 h-3.5" /> Created!</>
                    ) : (
                      <><Plus className="w-3.5 h-3.5" /> Create Routine</>
                    )}
                  </Button>
                  <Button type="button" variant="outline" onClick={() => setShowBuilder(false)} className="border-border text-muted-foreground hover:text-foreground h-9">
                    Cancel
                  </Button>
                </div>
              </CardContent>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}
