import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, Eye, EyeOff, Wifi, Lock, AlertCircle } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';

type Mode = 'login' | 'register' | 'reset';

export function LoginPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>('login');
  const [email, setEmail] = useState('admin@nexushome.local');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    setTimeout(() => {
      setLoading(false);
      if (mode === 'login') {
        if (email && password.length >= 4) {
          localStorage.setItem('nexus_auth', JSON.stringify({ email, role: 'admin' }));
          navigate('/dashboard');
        } else {
          setError('Invalid credentials. Try any email with a password ≥ 4 characters.');
        }
      } else if (mode === 'register') {
        localStorage.setItem('nexus_auth', JSON.stringify({ email, role: 'admin' }));
        navigate('/dashboard');
      } else {
        setResetSent(true);
      }
    }, 800);
  }

  return (
    <div className="min-h-screen w-full bg-background flex items-center justify-center p-4">
      {/* Background grid texture */}
      <div
        className="fixed inset-0 opacity-[0.03]"
        style={{
          backgroundImage: 'linear-gradient(rgba(6,182,212,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(6,182,212,0.5) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />

      {/* Glow */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle, #06b6d4, transparent 70%)' }} />
      </div>

      <div className="relative w-full max-w-sm">
        {/* Brand Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl mb-4 border border-primary/30 bg-primary/10">
            <Shield className="w-7 h-7 text-primary" />
          </div>
          <h1 className="text-foreground" style={{ fontFamily: "'Rajdhani', sans-serif", fontSize: '26px', fontWeight: 700, letterSpacing: '0.1em' }}>
            NEXUS HOME
          </h1>
          <p className="text-muted-foreground mt-1" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '11px' }}>
            Intelligent Home Control System
          </p>
        </div>

        {/* Mode Tabs */}
        <div className="flex rounded-lg border border-border bg-card p-1 mb-6">
          {(['login', 'register', 'reset'] as Mode[]).map((m) => (
            <button
              key={m}
              onClick={() => { setMode(m); setError(''); setResetSent(false); }}
              className={`flex-1 py-1.5 rounded-md text-xs transition-all capitalize ${
                mode === m
                  ? 'bg-primary/20 text-primary border border-primary/30'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
              style={{ fontFamily: "'Rajdhani', sans-serif", fontWeight: 600, fontSize: '12px', letterSpacing: '0.05em' }}
            >
              {m === 'reset' ? 'Recovery' : m.charAt(0).toUpperCase() + m.slice(1)}
            </button>
          ))}
        </div>

        {/* Card */}
        <div className="bg-card border border-border rounded-xl p-6 shadow-2xl">
          {/* Connection status */}
          <div className="flex items-center gap-2 mb-5 pb-4 border-b border-border">
            <Wifi className="w-3.5 h-3.5 text-green-400" />
            <span className="text-green-400" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '10px' }}>192.168.1.1 · nexus.local</span>
            <div className="ml-auto w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
          </div>

          {resetSent ? (
            <div className="text-center py-4">
              <div className="w-10 h-10 rounded-full bg-green-400/10 border border-green-400/30 flex items-center justify-center mx-auto mb-3">
                <Lock className="w-5 h-5 text-green-400" />
              </div>
              <p className="text-foreground text-sm mb-1" style={{ fontFamily: "'Rajdhani', sans-serif", fontWeight: 600 }}>Recovery Email Sent</p>
              <p className="text-muted-foreground text-xs">Check {email} for reset instructions.</p>
              <button onClick={() => { setMode('login'); setResetSent(false); }} className="mt-4 text-primary text-xs hover:underline">
                Return to login
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="flex items-start gap-2 p-2.5 rounded-md bg-destructive/10 border border-destructive/30">
                  <AlertCircle className="w-3.5 h-3.5 text-destructive shrink-0 mt-0.5" />
                  <p className="text-destructive text-xs">{error}</p>
                </div>
              )}

              <div className="space-y-1.5">
                <Label className="text-foreground text-xs" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
                  {mode === 'register' ? 'EMAIL ADDRESS' : 'IDENTIFIER'}
                </Label>
                <Input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="user@nexushome.local"
                  className="bg-input-background border-border text-foreground placeholder:text-muted-foreground/50 focus-visible:ring-primary/50 focus-visible:border-primary/60 h-9"
                  style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '12px' }}
                  required
                />
              </div>

              {mode !== 'reset' && (
                <div className="space-y-1.5">
                  <Label className="text-foreground text-xs" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
                    {mode === 'register' ? 'SET PASSWORD' : 'PASSWORD'}
                  </Label>
                  <div className="relative">
                    <Input
                      type={showPass ? 'text' : 'password'}
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      placeholder={mode === 'register' ? 'Choose a secure password' : '••••••••'}
                      className="bg-input-background border-border text-foreground placeholder:text-muted-foreground/50 focus-visible:ring-primary/50 focus-visible:border-primary/60 h-9 pr-9"
                      style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '12px' }}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass(s => !s)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {showPass ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              )}

              {mode === 'register' && (
                <div className="space-y-1.5">
                  <Label className="text-foreground text-xs" style={{ fontFamily: "'JetBrains Mono', monospace" }}>CONFIRM PASSWORD</Label>
                  <Input
                    type="password"
                    placeholder="Re-enter password"
                    className="bg-input-background border-border text-foreground placeholder:text-muted-foreground/50 focus-visible:ring-primary/50 focus-visible:border-primary/60 h-9"
                    style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '12px' }}
                    required
                  />
                </div>
              )}

              <Button
                type="submit"
                disabled={loading}
                className="w-full h-9 bg-primary text-primary-foreground hover:bg-primary/90 mt-2"
                style={{ fontFamily: "'Rajdhani', sans-serif", fontWeight: 700, letterSpacing: '0.08em', fontSize: '13px' }}
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full border-2 border-primary-foreground/30 border-t-primary-foreground animate-spin" />
                    AUTHENTICATING...
                  </span>
                ) : mode === 'login' ? 'AUTHENTICATE' : mode === 'register' ? 'CREATE ACCOUNT' : 'SEND RECOVERY LINK'}
              </Button>

              {mode === 'login' && (
                <button
                  type="button"
                  onClick={() => setMode('reset')}
                  className="w-full text-center text-muted-foreground text-xs hover:text-primary transition-colors mt-1"
                  style={{ fontFamily: "'JetBrains Mono', monospace" }}
                >
                  Forgot credentials?
                </button>
              )}
            </form>
          )}
        </div>

        <p className="text-center text-muted-foreground mt-4" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '10px' }}>
          Secured · TLS 1.3 · End-to-end encrypted
        </p>
      </div>
    </div>
  );
}
