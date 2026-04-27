import React, { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { 
  ArrowRight, 
  Calendar, 
  FileText, 
  Layers, 
  Activity, 
  Cpu, 
  CheckCircle2, 
  ChevronRight,
  Menu,
  X
} from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { LiveKitRoom, RoomAudioRenderer, VoiceAssistantControlBar } from "@livekit/components-react";
import "@livekit/components-styles";

// --- Utility Functions ---
function cn(...inputs) {
  return twMerge(clsx(inputs));
}

gsap.registerPlugin(ScrollTrigger);

// --- Components ---

const NoiseOverlay = () => (
  <div className="noise-overlay" />
);

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 100);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav className={cn("nav-pill", isScrolled ? "scrolled" : "bg-transparent border-transparent pt-8")}>
      <div className="flex items-center justify-between w-full md:w-auto md:justify-start md:gap-16">
        <div 
          className="text-heading text-2xl tracking-[0.2em] font-black uppercase text-plasma cursor-pointer"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        >
          SHREYA
        </div>
        <div className="hidden md:flex items-center gap-10">
          {['Expertise', 'Process', 'Scale', 'Contact'].map((item) => (
            <a 
              key={item} 
              href={`#${item.toLowerCase()}`}
              className="text-xs font-bold tracking-widest uppercase text-ghost/60 hover:text-plasma transition-colors"
            >
              {item}
            </a>
          ))}
        </div>
        <div className="flex items-center gap-6 ml-auto">
          <a 
            href="/Shreya_Dubey_Resume.pdf" 
            download="Shreya_Dubey_Resume.pdf"
            className="hidden md:flex items-center gap-2 px-6 py-2.5 rounded-full bg-plasma text-void font-bold text-sm hover:shadow-[0_0_25px_rgba(255,143,171,0.6)] hover:scale-105 transition-all duration-300"
          >
            <FileText size={16} />
            CV
          </a>
          <button 
            className="md:hidden text-ghost"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>
    </nav>
  );
};

const VoiceAgentForm = () => {
  const [isInitializing, setIsInitializing] = useState(false);
  const [token, setToken] = useState("");
  const [url, setUrl] = useState("");
  const [connected, setConnected] = useState(false);

  const startAgent = async () => {
    setIsInitializing(true);
    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8040';
      const res = await fetch(`${apiUrl}/token`);
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || `HTTP ${res.status}`);
      }
      const data = await res.json();
      setToken(data.token);
      setUrl(data.url);
      setConnected(true);
    } catch (e) {
      console.error(e);
      alert(`Failed to connect: ${e.message}`);
    }
    setIsInitializing(false);
  };

  if (connected) {
    return (
      <div className="hero-fade-up mt-6 max-w-[320px] w-full p-5 md:p-6 bg-white/5 border border-plasma/50 rounded-container backdrop-blur-3xl group shadow-[0_0_30px_rgba(255,143,171,0.2)]">
        <LiveKitRoom
          serverUrl={url}
          token={token}
          connect={true}
          audio={true}
          video={false}
          onDisconnected={() => setConnected(false)}
        >
          <div className="flex justify-between items-start mb-4">
             <div>
               <h4 className="text-data text-plasma mb-1">VOICE LINK ACTIVE</h4>
               <p className="text-[10px] text-ghost/60 mt-1 font-sans">Speak directly to Shreya's AI Assistant.</p>
             </div>
             <Activity className="text-plasma/60 animate-pulse shrink-0" size={16} />
          </div>
          <RoomAudioRenderer />
          <div className="flex justify-center mt-6" style={{ '--lk-fg': '#ffffff', '--lk-control-bar-bg': 'transparent', '--lk-bg': 'rgba(255,255,255,0.1)' }}>
            <VoiceAssistantControlBar />
          </div>
        </LiveKitRoom>
      </div>
    );
  }

  return (
    <div className="hero-fade-up mt-6 max-w-[320px] w-full p-5 md:p-6 bg-white/5 border border-white/20 rounded-container backdrop-blur-3xl group shadow-[0_25px_50px_-12px_rgba(0,0,0,0.5)]">
      <div className="flex justify-between items-start mb-5">
        <div>
          <h4 className="text-data text-plasma mb-1">VOICE AI ASSISTANT</h4>
          <p className="text-[10px] text-ghost/60 mt-1.5 font-sans pr-4 leading-relaxed">Ask more about my work and experience through my Voice AI Assistant.</p>
        </div>
        <Activity className="text-plasma/60 animate-pulse shrink-0" size={16} />
      </div>

      <button 
        onClick={startAgent}
        disabled={isInitializing}
        className="w-full btn-magnetic py-3 bg-plasma text-void rounded-full text-data font-black flex items-center justify-center gap-2 hover:shadow-[0_0_30px_rgba(255,143,171,0.3)] transition-all"
      >
        {isInitializing ? 'LINKING...' : 'START VOICE AGENT'}
        <span className="bg-layer" />
      </button>
    </div>
  );
};

const Hero = () => {
  const containerRef = useRef(null);
  const imageRef = useRef(null);

  useEffect(() => {
    let ctx = gsap.context(() => {
      gsap.from(".hero-fade-up", {
        y: 60,
        opacity: 0,
        duration: 1.2,
        stagger: 0.1,
        ease: "power3.out"
      });

      gsap.from(imageRef.current, {
        scale: 1.1,
        opacity: 0,
        duration: 2,
        ease: "power2.out"
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={containerRef} className="relative min-h-screen w-full flex flex-col items-start overflow-hidden bg-void">
      {/* Expanded Content Layer */}
      <div className="relative z-30 flex min-h-[100dvh] flex-col justify-center px-8 md:px-24 pt-20 w-full md:max-w-[85%]">
        <div className="space-y-4">
          <h2 className="hero-fade-up text-heading text-4xl md:text-5xl text-ghost uppercase leading-[0.8]">
            AI Solutions <span className="text-plasma block">Architect &</span>
          </h2>
          <h1 className="hero-fade-up text-drama text-[max(8vw,3.5rem)] md:text-[6.5vw] text-plasma leading-[0.8] tracking-tighter -ml-1">
            Project Manager.
          </h1>
        </div>
        
        <p className="hero-fade-up mt-6 max-w-xl text-ghost/60 font-sans text-lg md:text-xl leading-relaxed">
          I design and implement custom AI-powered automation systems. <br />
          <span className="text-ghost/90 font-medium text-xl md:text-2xl mt-2 block">
            Consulted <span className="text-white">900+ clients</span> across 15+ industries with a <span className="text-white">98% on-time</span> delivery rate.
          </span>
          <span className="text-plasma/60 text-data text-xs mt-4 block tracking-[0.4em]">TECHNICAL DEPTH · SALES ACUMEN · EXECUTION SPEED</span>
        </p>

        <VoiceAgentForm />
      </div>

      {/* Right Composited Portrait */}
      <div className="absolute right-0 top-0 w-full md:w-[60%] h-full z-10 pointer-events-none">
        {/* Depth Bloom */}
        <div className="absolute top-1/2 left-1/3 -translate-y-1/2 w-[70%] h-[70%] bg-plasma/10 blur-[180px] rounded-full" />
        
        <div className="relative h-full w-full overflow-hidden">
          {/* Reverting to the high-fidelity shadow overlay */}
          <div className="absolute inset-0 z-20 bg-gradient-to-r md:bg-gradient-to-l from-transparent to-void" />
          <div className="absolute inset-0 z-20 bg-gradient-to-t from-void via-transparent to-transparent " />
          
          <img 
            ref={imageRef}
            src="/shreya.jfif" 
            alt="Shreya Dubey" 
            className="w-full h-full object-cover grayscale brightness-90 transition-all duration-1000"
            style={{ 
              objectPosition: 'center 20%'
            }}
          />
        </div>
      </div>
    </section>
  );
};

const Features = () => {
  const containerRef = useRef(null);

  useEffect(() => {
    let ctx = gsap.context(() => {
      gsap.from(".feature-card", {
        y: 40,
        opacity: 0,
        stagger: 0.15,
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top 80%",
        },
        duration: 1,
        ease: "power3.out"
      });
    }, containerRef);
    return () => ctx.revert();
  }, []);

  return (
    <section id="expertise" ref={containerRef} className="py-32 px-8 md:px-24 bg-void">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Card 1: Diagnostic Shuffler */}
        <div className="feature-card group bg-graphite/40 border border-white/5 rounded-container p-8 h-[500px] flex flex-col justify-between overflow-hidden relative">
          <div>
            <div className="w-12 h-12 rounded-full bg-plasma/10 flex items-center justify-center text-plasma mb-6">
              <Activity size={24} />
            </div>
            <h3 className="text-heading text-2xl mb-4 group-hover:text-plasma transition-colors">98% Precision Delivery</h3>
            <p className="text-ghost/40 text-sm">Expert Agile management for 900+ global consultations across multi-cloud environments.</p>
          </div>
          <ShufflerWidget />
        </div>

        {/* Card 2: Telemetry Typewriter */}
        <div className="feature-card group bg-graphite/40 border border-white/5 rounded-container p-8 h-[500px] flex flex-col justify-between overflow-hidden">
          <div>
            <div className="w-12 h-12 rounded-full bg-plasma/10 flex items-center justify-center text-plasma mb-6">
              <Cpu size={24} />
            </div>
            <h3 className="text-heading text-2xl mb-4 group-hover:text-plasma transition-colors">Autonomous AI Ecosystems</h3>
            <p className="text-ghost/40 text-sm">Designing complex multi-agent workflows that replace manual overhead and scale revenue.</p>
          </div>
          <TelemetryWidget />
        </div>

        {/* Card 3: Cursor Protocol Scheduler */}
        <div className="feature-card group bg-graphite/40 border border-white/5 rounded-container p-8 h-[500px] flex flex-col justify-between overflow-hidden">
          <div>
            <div className="w-12 h-12 rounded-full bg-plasma/10 flex items-center justify-center text-plasma mb-6">
              <Layers size={24} />
            </div>
            <h3 className="text-heading text-2xl mb-4 group-hover:text-plasma transition-colors">Operational Architecture</h3>
            <p className="text-ghost/40 text-sm">Delivering 40% efficiency gains through strategic process automation and technical roadmap alignment.</p>
          </div>
          <SchedulerWidget />
        </div>
      </div>
    </section>
  );
};

const ShufflerWidget = () => {
  const [items, setItems] = useState(['Sprint 104: Optimized', 'Cloud Latency: -12ms', 'QC Pass: 100%', 'Uptime: 99.9%']);
  
  useEffect(() => {
    const timer = setInterval(() => {
      setItems(prev => {
        const next = [...prev];
        const last = next.pop();
        next.unshift(last);
        return next;
      });
    }, 3000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="relative h-32 w-full flex items-center justify-center overflow-hidden grayscale group-hover:grayscale-0 transition-all duration-700">
      {items.map((item, i) => (
        <div 
          key={item}
          className="absolute w-full py-3 px-4 bg-void/80 border border-white/10 rounded-xl text-data text-plasma text-center transition-all duration-700 ease-[cubic-bezier(0.34,1.56,0.64,1)]"
          style={{ 
            transform: `translateY(${(i - 1) * 60}px) scale(${i === 1 ? 1 : 0.8}) rotateX(${(i - 1) * 15}deg)`,
            opacity: i === 1 ? 1 : 0.3,
            zIndex: i === 1 ? 10 : 0
          }}
        >
          {item}
        </div>
      ))}
    </div>
  );
};

const TelemetryWidget = () => {
  const [text, setText] = useState('');
  const messages = [
    '> Initializing Agent Pipeline...',
    '> Mapping Token Constraints...',
    '> Memory Injection: Active',
    '> Scaling Production Cluster...',
    '> Goal Reached: Workflow Valid'
  ];
  const [msgIndex, setMsgIndex] = useState(0);

  useEffect(() => {
    let charIndex = 0;
    const currentMsg = messages[msgIndex];
    
    const timer = setInterval(() => {
      setText(currentMsg.substring(0, charIndex));
      charIndex++;
      
      if (charIndex > currentMsg.length) {
        clearInterval(timer);
        setTimeout(() => {
          setMsgIndex((msgIndex + 1) % messages.length);
        }, 2000);
      }
    }, 50);

    return () => clearInterval(timer);
  }, [msgIndex]);

  return (
    <div className="bg-black/40 rounded-xl p-4 font-mono text-[10px] text-plasma/80 h-32 border border-white/5 relative overflow-hidden group-hover:border-plasma/20 group-hover:bg-void transition-colors duration-700">
      <div className="flex items-center gap-2 mb-2 border-b border-white/5 pb-2">
        <div className="w-1.5 h-1.5 rounded-full bg-plasma animate-pulse" />
        <span className="text-data text-[8px] opacity-40">Agent Feed: 01.0A</span>
      </div>
      <div>{text}<span className="inline-block w-1 h-3 bg-plasma ml-1 animate-ping" /></div>
    </div>
  );
};

const SchedulerWidget = () => {
  const [activeDay, setActiveDay] = useState(null);
  
  useEffect(() => {
    const sequence = async () => {
      while(true) {
        for(let i = 0; i < 7; i++) {
          setActiveDay(i);
          await new Promise(r => setTimeout(r, 1000));
        }
      }
    };
    sequence();
  }, []);

  return (
    <div className="grid grid-cols-7 gap-2 h-32 items-center grayscale group-hover:grayscale-0 transition-all duration-700">
      {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, i) => (
        <div 
          key={i}
          className={cn(
            "aspect-square rounded-lg border border-white/5 flex items-center justify-center text-data text-[10px] transition-all duration-300",
            activeDay === i ? "bg-plasma text-void scale-110 border-plasma" : "bg-white/5 text-ghost/20"
          )}
        >
          {day}
        </div>
      ))}
      <div className="col-span-7 mt-4 flex justify-between items-center px-2">
        <div className="text-[8px] text-data opacity-30">OPTIMIZATION TRACKER</div>
        <div className="text-[8px] text-data text-plasma">ACTIVE</div>
      </div>
    </div>
  );
};

const Philosophy = () => {
  const sectionRef = useRef(null);

  useEffect(() => {
    let ctx = gsap.context(() => {
      const splitText = sectionRef.current.querySelectorAll('.split-text');
      splitText.forEach((el) => {
        gsap.from(el, {
          y: 40,
          opacity: 0,
          duration: 1.2,
          scrollTrigger: {
            trigger: el,
            start: "top 85%",
          },
          ease: "power3.out"
        });
      });
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section id="process" ref={sectionRef} className="py-40 bg-void relative overflow-hidden">
      <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1549490349-8643362247b5?auto=format&fit=crop&q=80&w=2000')] opacity-5 scale-110 grayscale pointer-events-none" />
      <div className="relative z-10 px-8 md:px-24 max-w-6xl mx-auto space-y-24">
        <div className="max-w-2xl">
          <p className="split-text text-data text-plasma/60 mb-6 tracking-[0.3em]">THE MANIFESTO</p>
          <p className="split-text text-2xl md:text-3xl text-ghost/40 leading-relaxed">
            Most management focuses on: <span className="text-ghost/80 italic font-serif">maintaining the status quo and manual oversight.</span>
          </p>
        </div>
        <div className="ml-auto max-w-3xl text-right">
          <h2 className="split-text text-4xl md:text-[5rem] text-ghost leading-none uppercase">
            I FOCUS ON: <br />
            <span className="text-plasma italic font-serif">Autonomous Evolution.</span>
          </h2>
          <p className="split-text mt-8 text-ghost/40 text-lg md:text-xl ml-auto max-w-xl">
            Building self-correcting operation layers that thrive under complexity. I don't just manage projects—I architect systems of autonomous performance.
          </p>
        </div>
      </div>
    </section>
  );
};

const Protocol = () => {
  const containerRef = useRef(null);
  const [activeModal, setActiveModal] = useState(null);

  useEffect(() => {
    let ctx = gsap.context(() => {
      const cards = gsap.utils.toArray('.protocol-card');
      
      cards.forEach((card, i) => {
        if (i < cards.length - 1) {
          gsap.to(card, {
            scale: 0.95,
            opacity: 0.4,
            filter: "blur(10px)",
            scrollTrigger: {
              trigger: cards[i+1],
              start: "top 60%", 
              end: "top 10%",
              scrub: 0.5,
            }
          });
        }
      });
    }, containerRef);
    return () => ctx.revert();
  }, []);

  const steps = [
    {
      num: '01',
      title: 'Discovery Synthesis',
      desc: 'Mapping business logic into technical requirements using high-fidelity discovery calls.',
      details: [
        { label: 'Volume', text: 'Managing 15+ discovery calls daily to gather exact business logic.' },
        { label: 'Scope', text: 'Engaging clients across 15+ complex global industries.' },
        { label: 'Deliverable', text: 'Transforming qualitative requirements into precise technical architecture.' }
      ],
      icon: <WaveformWidget />
    },
    {
      num: '02',
      title: 'Architectural Layering',
      desc: 'Defining the AI-human collaborative boundary and multi-agent workflow orchestration.',
      details: [
        { label: 'Tech Stack', text: 'Architecting custom ecosystems leveraging Make.com, Zapier, Python, and Claude AI.' },
        { label: 'Design', text: 'Drafting precise process maps and integration roadmaps.' },
        { label: 'Speed', text: 'Developing highly complex technical proposals with a 30-minute turnaround.' }
      ],
      icon: <RadarWidget />
    },
    {
      num: '03',
      title: 'Scale Deployment',
      desc: 'Rigorous sprint execution with 98% on-time delivery benchmarks and real-time KPI feeds.',
      details: [
        { label: 'Performance', text: 'Consistently maintaining a 98% on-time execution rate across 900+ clients.' },
        { label: 'Automation', text: 'Automating internal processes perfectly before applying them externally.' },
        { label: 'Autonomy', text: 'Enabling business layers to operate with completely autonomous KPI alignment.' }
      ],
      icon: <RotatingWidget />
    }
  ];

  return (
    <section id="scale" ref={containerRef} className="bg-void relative z-10">
      {steps.map((step, i) => (
        <div key={i} className="protocol-card h-[100dvh] w-full bg-void flex items-center justify-center p-8 md:p-24 border-t border-white/5 sticky top-0 overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center max-w-6xl mx-auto w-full">
            <div className="space-y-6">
              <span className="text-data text-plasma font-black text-6xl opacity-20 block">{step.num}</span>
              <h3 className="text-heading text-4xl md:text-6xl text-ghost uppercase tracking-tighter">{step.title}</h3>
              <p className="text-ghost/40 text-xl leading-relaxed">{step.desc}</p>
              <button 
                onClick={() => setActiveModal(step)}
                className="flex items-center gap-2 text-plasma text-data hover:gap-4 transition-all"
              >
                EXPLORE PROTOCOL <ArrowRight size={16} />
              </button>
            </div>
            <div className="relative aspect-square rounded-[3rem] bg-graphite/40 border border-white/5 flex items-center justify-center overflow-hidden">
               {step.icon}
            </div>
          </div>
        </div>
      ))}

      {/* Fullscreen Overlay Modal */}
      {activeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-void/80 backdrop-blur-md transition-all duration-500 p-8">
          <div className="relative w-full max-w-4xl bg-[#0a0a0a] border border-white/10 rounded-container p-8 md:p-16 shadow-[0_25px_50px_-12px_rgba(0,0,0,0.5)]">
            <button 
              onClick={() => setActiveModal(null)}
              className="absolute top-8 right-8 text-ghost/40 hover:text-plasma transition-colors"
            >
              <X size={32} />
            </button>
            
            <div className="space-y-6">
              <span className="text-data text-plasma font-black text-4xl opacity-40 block">{activeModal.num}</span>
              <h3 className="text-heading text-4xl md:text-5xl text-ghost uppercase tracking-tighter border-b border-white/5 pb-6">
                {activeModal.title}
              </h3>
              <p className="text-xl text-ghost/60 leading-relaxed max-w-2xl">
                {activeModal.desc}
              </p>
              
              <div className="pt-8 grid grid-cols-1 md:grid-cols-3 gap-8">
                {activeModal.details.map((detail, idx) => (
                  <div key={idx} className="space-y-2">
                    <div className="text-data text-plasma mb-2 tracking-widest">{detail.label}</div>
                    <p className="text-sm text-ghost/60 leading-relaxed font-medium">
                      {detail.text}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

const WaveformWidget = () => (
  <svg viewBox="0 0 400 200" className="w-full max-w-[300px] text-plasma opacity-80">
    <path 
      d="M0 100 Q80 20, 160 100 T320 100 T480 100" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2"
      className="animate-[dash_4s_linear_infinite]"
      style={{ strokeDasharray: '400', strokeDashoffset: '400' }}
    />
    <path 
      d="M0 100 Q80 180, 160 100 T320 100 T480 100" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeOpacity="0.3"
    />
    <style>{`
      @keyframes dash {
        to { stroke-dashoffset: 0; }
      }
    `}</style>
  </svg>
);

const RadarWidget = () => (
  <div className="relative w-48 h-48 border border-plasma/20 rounded-full flex items-center justify-center">
    <div className="absolute inset-0 border border-plasma/10 rounded-full scale-150" />
    <div className="w-1 h-24 bg-gradient-to-t from-plasma to-transparent origin-bottom absolute bottom-1/2 animate-[spin_4s_linear_infinite]" />
    <div className="grid grid-cols-4 gap-4">
      {Array.from({length: 16}).map((_, i) => (
        <div key={i} className={cn("w-1 h-1 rounded-full", Math.random() > 0.7 ? "bg-plasma animate-ping" : "bg-white/10")} />
      ))}
    </div>
  </div>
);

const RotatingWidget = () => (
  <div className="relative w-48 h-48 flex items-center justify-center">
    <div className="absolute inset-0 border-[4px] border-dashed border-plasma/20 rounded-full animate-[spin_20s_linear_infinite]" />
    <div className="absolute inset-4 border-[2px] border-plasma/40 rounded-full animate-[spin_10s_linear_infinite_reverse]" />
    <div className="absolute inset-8 border border-plasma/10 rounded-full" />
    <CheckCircle2 size={40} className="text-plasma" />
  </div>
);

const Pricing = () => (
  <section className="py-40 px-8 md:px-24 bg-void relative z-20 border-t border-white/5">
    <div className="max-w-6xl mx-auto space-y-16 relative">
      <div className="text-center space-y-4">
        <h2 className="text-heading text-4xl md:text-5xl uppercase">Deployment Tiers</h2>
        <p className="text-ghost/40 text-lg">Select an operational baseline to begin integration.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {[
          { name: 'Essential', price: 'Direct', features: ['Project Roadmapping', 'Stakeholder Bridge', 'Risk Mitigation'] },
          { name: 'Performance', price: 'Scale', features: ['AI Workflow Orchestration', '24/7 Agent Monitoring', 'SLA Guarantees'], highlight: true },
          { name: 'Enterprise', price: 'Custom', features: ['Custom LLM Pipelines', 'Zero-Revision Output', 'Global Multi-Zone Ops'] },
        ].map((tier, i) => (
          <div key={i} className={cn(
            "rounded-container p-12 flex flex-col justify-between h-[600px] border transition-all duration-500",
            tier.highlight ? "bg-plasma text-void border-plasma scale-105 z-10" : "bg-graphite/40 border-white/5 text-ghost hover:border-plasma/40"
          )}>
            <div>
              <span className="text-data opacity-60 mb-8 block tracking-widest">{tier.name}</span>
              <h3 className="text-4xl md:text-5xl font-black mb-12 uppercase">{tier.price}</h3>
              <ul className="space-y-6">
                {tier.features.map(f => (
                  <li key={f} className="flex items-center gap-3 text-sm font-medium">
                    <div className={cn("w-1 h-1 rounded-full", tier.highlight ? "bg-void" : "bg-plasma")} />
                    {f}
                  </li>
                ))}
              </ul>
            </div>
            <button className={cn(
              "w-full py-5 rounded-full text-data font-black text-center transition-all",
              tier.highlight ? "bg-void text-plasma hover:bg-void/80" : "bg-plasma text-void hover:opacity-90"
            )}>
              SELECT PROTOCOL
            </button>
          </div>
        ))}
      </div>
    </div>
  </section>
);

const Contact = () => (
  <section id="contact" className="py-40 px-8 md:px-24 bg-void relative z-20 border-t border-white/5">
    <div className="max-w-4xl mx-auto text-center space-y-12">
      <div>
        <h2 className="text-heading text-4xl md:text-5xl uppercase mb-6">Get In Touch</h2>
        <p className="text-ghost/40 text-lg md:text-xl leading-relaxed">
          Ready to transform your operations with autonomous AI solutions? Let's discuss your project.
        </p>
      </div>
      <div className="flex flex-col md:flex-row items-center justify-center gap-8">
        <a 
          href="mailto:shreyadubey1806@gmail.com"
          className="flex items-center gap-3 px-8 py-4 bg-graphite/40 border border-white/5 rounded-full text-ghost hover:text-plasma hover:border-plasma/40 transition-all duration-300"
        >
          <span className="text-sm font-medium">shreyadubey1806@gmail.com</span>
        </a>
        <a 
          href="https://www.linkedin.com/in/shreya-dubey-r1806/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 px-8 py-4 bg-graphite/40 border border-white/5 rounded-full text-ghost hover:text-plasma hover:border-plasma/40 transition-all duration-300"
        >
          <span className="text-sm font-medium">LinkedIn Profile</span>
        </a>
      </div>
    </div>
  </section>
);
const Footer = () => (
  <footer className="bg-void border-t border-white/5 rounded-t-[4rem] px-8 md:px-24 py-24 mt-20">
    <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-24">
      <div className="space-y-8">
        <div className="text-heading text-4xl tracking-tighter uppercase font-black">
          SHREYA<span className="text-plasma">DUBEY</span>
        </div>
        <p className="text-ghost/40 max-w-sm leading-relaxed">
          Lead Project Manager & AI Solutions Architect. Bridging the gap between ambitious technical visions and operational reality.
        </p>
      </div>
      <div className="grid grid-cols-2 gap-12">
        <div className="space-y-6">
          <p className="text-data text-plasma">NAVIGATE</p>
          <ul className="space-y-4 text-ghost/40 text-sm">
            <li><a href="#" className="hover:text-plasma transition-colors">Expertise</a></li>
            <li><a href="#" className="hover:text-plasma transition-colors">Methodology</a></li>
            <li><a href="#" className="hover:text-plasma transition-colors">Protocol</a></li>
          </ul>
        </div>
        <div className="space-y-6">
          <p className="text-data text-plasma">CONNECT</p>
          <ul className="space-y-4 text-ghost/40 text-sm">
            <li><a href="https://www.linkedin.com/in/shreya-dubey-r1806/" target="_blank" rel="noopener noreferrer" className="hover:text-plasma transition-colors">LinkedIn</a></li>
            <li><a href="mailto:shreyadubey1806@gmail.com" className="hover:text-plasma transition-colors">Email</a></li>
          </ul>
        </div>
      </div>
    </div>
    <div className="max-w-6xl mx-auto mt-24 pt-12 border-t border-white/5 flex justify-between items-center text-data text-[10px] text-ghost/20">
      <p>© 2026 SHREYA DUBEY. ALL RIGHTS RESERVED.</p>
      <p>DESIGNED FOR HIGH-FIDELITY PERFORMANCE.</p>
    </div>
  </footer>
);

export default function App() {
  return (
    <main className="relative block">
      <NoiseOverlay />
      <Navbar />
      <Hero />
      <Features />
      <Philosophy />
      <Protocol />
      {/* <Pricing /> */}
      <Contact />
      <Footer />
    </main>
  );
}
