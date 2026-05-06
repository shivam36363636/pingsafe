'use client';

import Link from 'next/link';
import { Shield, QrCode, Bell, Lock, Car, Clock, ChevronRight, Zap, Eye, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';

const features = [
  { icon: QrCode, title: 'QR-Based Identity', desc: 'Each vehicle gets a unique QR code. Scan to communicate — no phone numbers exchanged.' },
  { icon: Shield, title: 'Privacy First', desc: 'Your personal info stays hidden. Only share what you choose, when you choose.' },
  { icon: Bell, title: 'Instant Alerts', desc: 'Get push notifications and SMS when someone reports an issue with your vehicle.' },
  { icon: Lock, title: 'Abuse Protection', desc: 'Rate limiting, spam detection, and scanner blocking keep you safe from misuse.' },
  { icon: Clock, title: 'Parking Timer', desc: 'Let others know when you\'ll be back. Set a timer visible to anyone who scans.' },
  { icon: Users, title: 'Smart Escalation', desc: 'If you don\'t respond, alerts go to your emergency contact. Never miss a critical alert.' },
];

const reasons = [
  { emoji: '🚗', label: 'Blocking Vehicle' },
  { emoji: '💥', label: 'Accident' },
  { emoji: '💡', label: 'Lights On' },
  { emoji: '🪟', label: 'Window Open' },
  { emoji: '🔧', label: 'Flat Tyre' },
  { emoji: '🚨', label: 'Towing Risk' },
  { emoji: '👁', label: 'Suspicious Activity' },
  { emoji: '🆘', label: 'Emergency' },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                <Shield className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold gradient-text">PingSafe</span>
            </div>
            <div className="flex items-center gap-3">
              <Link href="/login">
                <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
                  Login
                </Button>
              </Link>
              <Link href="/login">
                <Button size="sm" className="bg-primary hover:bg-primary/90 text-primary-foreground">
                  Get Started
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-4 sm:px-6 lg:px-8 overflow-hidden">
        {/* Background gradient orbs */}
        <div className="absolute top-20 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-1/4 w-80 h-80 bg-chart-2/10 rounded-full blur-3xl" />
        
        <div className="relative max-w-5xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-primary/20 bg-primary/5 text-sm text-primary mb-8 animate-fade-in">
            <Zap className="w-3.5 h-3.5" />
            Privacy-first vehicle communication
          </div>
          
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight mb-6 animate-slide-up">
            Your vehicle&apos;s
            <br />
            <span className="gradient-text">silent guardian</span>
          </h1>
          
          <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 animate-slide-up" style={{ animationDelay: '100ms' }}>
            Someone blocking your car? Lights left on? Get notified instantly through QR codes — 
            without sharing your phone number or personal details.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-slide-up" style={{ animationDelay: '200ms' }}>
            <Link href="/login">
              <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-6 text-lg rounded-xl animate-pulse-glow">
                Get Your QR Code
                <ChevronRight className="w-5 h-5 ml-1" />
              </Button>
            </Link>
            <Link href="#how-it-works">
              <Button variant="outline" size="lg" className="px-8 py-6 text-lg rounded-xl border-border/50">
                See How It Works
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">How it works</h2>
            <p className="text-muted-foreground text-lg">Three simple steps to protect your vehicle</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { step: '01', icon: QrCode, title: 'Get Your QR', desc: 'Sign up, add your vehicle, and download your unique QR code sticker.' },
              { step: '02', icon: Eye, title: 'Someone Scans', desc: 'When someone needs to reach you, they scan the QR and pick a reason.' },
              { step: '03', icon: Bell, title: 'You Get Notified', desc: 'Receive an instant alert on your phone. Respond and resolve.' },
            ].map((item, i) => (
              <div key={i} className="relative group">
                <div className="glass rounded-2xl p-8 transition-all duration-300 hover:scale-[1.02] hover:border-primary/20">
                  <span className="text-5xl font-bold text-primary/10 absolute top-4 right-6">{item.step}</span>
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-5">
                    <item.icon className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="text-xl font-semibold mb-3">{item.title}</h3>
                  <p className="text-muted-foreground">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Scan Reasons Preview */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-card/50">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Every situation covered</h2>
            <p className="text-muted-foreground text-lg">Scanners choose from predefined reasons — no awkward phone calls</p>
          </div>
          
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-3xl mx-auto">
            {reasons.map((r, i) => (
              <div 
                key={i} 
                className="glass rounded-xl p-4 text-center transition-all duration-300 hover:scale-105 hover:border-primary/20 cursor-default"
                style={{ animationDelay: `${i * 50}ms` }}
              >
                <span className="text-3xl mb-2 block">{r.emoji}</span>
                <span className="text-sm font-medium">{r.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Built for the real world</h2>
            <p className="text-muted-foreground text-lg">Every feature designed for safety and privacy</p>
          </div>
          
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <div key={i} className="glass rounded-2xl p-6 transition-all duration-300 hover:border-primary/20 group">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                  <f.icon className="w-5 h-5 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">{f.title}</h3>
                <p className="text-sm text-muted-foreground">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto text-center">
          <div className="glass rounded-3xl p-12 relative overflow-hidden">
            <div className="absolute -top-20 -right-20 w-40 h-40 bg-primary/20 rounded-full blur-3xl" />
            <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-chart-2/20 rounded-full blur-3xl" />
            
            <div className="relative">
              <Car className="w-12 h-12 text-primary mx-auto mb-6 animate-float" />
              <h2 className="text-3xl sm:text-4xl font-bold mb-4">Ready to protect your vehicle?</h2>
              <p className="text-muted-foreground mb-8 max-w-lg mx-auto">
                Join thousands of vehicle owners who trust PingSafe for safe, private communication.
              </p>
              <Link href="/login">
                <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground px-10 py-6 text-lg rounded-xl">
                  Get Started Free
                  <ChevronRight className="w-5 h-5 ml-1" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/50 py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-primary flex items-center justify-center">
              <Shield className="w-3.5 h-3.5 text-primary-foreground" />
            </div>
            <span className="font-semibold gradient-text">PingSafe</span>
          </div>
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} PingSafe. Privacy-first, always.
          </p>
        </div>
      </footer>
    </div>
  );
}
