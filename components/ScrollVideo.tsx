"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

// Register ScrollTrigger plugin
gsap.registerPlugin(ScrollTrigger);

// Starting coordinates for AURALIS wordmark entrance
const letterStartingStates = [
  { x: -250, y: -150, rotate: -25, scale: 1.6, opacity: 0, blur: 20 }, // A
  { x: -100, y: 250, rotate: 15, scale: 0.7, opacity: 0, blur: 15 },  // U
  { x: -20, y: -300, rotate: -10, scale: 1.3, opacity: 0, blur: 25 }, // R
  { x: 50, y: 300, rotate: 20, scale: 0.5, opacity: 0, blur: 25 },    // A
  { x: 150, y: -250, rotate: -15, scale: 1.4, opacity: 0, blur: 20 }, // L
  { x: 250, y: -50, rotate: 30, scale: 0.8, opacity: 0, blur: 15 },   // I
  { x: 300, y: 200, rotate: -20, scale: 1.8, opacity: 0, blur: 20 },  // S
];

// Exit coordinates for AURALIS wordmark scroll dispersion
const letterScrollExitStates = [
  { x: -350, y: 100, rotate: -30, scale: 0.4, opacity: 0 },   // A
  { x: -200, y: 200, rotate: 15, scale: 0.6, opacity: 0 },    // U
  { x: -100, y: -250, rotate: -10, scale: 2.2, opacity: 0 },  // R
  { x: 100, y: 300, rotate: 10, scale: 2.5, opacity: 0 },     // A
  { x: 250, y: -200, rotate: -20, scale: 0.5, opacity: 0 },   // L
  { x: 350, y: -100, rotate: 25, scale: 0.7, opacity: 0 },    // I
  { x: 450, y: 150, rotate: -15, scale: 2.0, opacity: 0 },    // S
];

// Text content mapping for telemetry scene labels
const sceneLabels = [
  "SCENE 01 // WELCOME WORDMARK",
  "SCENE 02 // NARRATIVE PHILOSOPHY",
  "SCENE 03 // DESIGN DNA ANALYSIS",
  "SCENE 04 // ILLUMINATION SIGNATURE",
  "SCENE 05 // SYSTEM STATE TRANSITION",
  "SCENE 06 // SPECIFICATIONS TERMINUS",
  "SCENE 07 // SPECTRUM CALIBRATION",
  "SCENE 08 // CAD DOSSIER ARCHIVE",
];

export default function ScrollVideo() {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const letterRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const lenisRef = useRef<Lenis | null>(null);

  // Loading, error, UI framework states
  const [loading, setLoading] = useState(true);
  const [duration, setDuration] = useState(0);
  const [error, setError] = useState<string | null>(null);
  
  // OS dynamic HUD states
  const [scrollPercent, setScrollPercent] = useState("00.00");
  const [activeScene, setActiveScene] = useState(sceneLabels[0]);
  const [isMuted, setIsMuted] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activePaint, setActivePaint] = useState<"default" | "aurum" | "obsidian" | "chrome">("default");

  // Telemetry details mapping to Paint finish selection
  const paintTelemetry = {
    default: { code: "AUR-DFT", spec: "RAW HIGH-VACUUM RAW SHIELD", lightRef: "1.00R", temp: "34°C" },
    aurum: { code: "AUR-AUR", spec: "METALLIC 24K COLORED OXIDE SHIELD", lightRef: "1.42R", temp: "38°C" },
    obsidian: { code: "AUR-OBS", spec: "MONOCHROME ULTRA-ABSORB CARBON SHIELD", lightRef: "0.12R", temp: "29°C" },
    chrome: { code: "AUR-CHM", spec: "HIGH-REFLECT SPUN IONIZED SHIELD", lightRef: "2.10R", temp: "31°C" },
  };

  // Handle video metadata loaded
  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      const dur = videoRef.current.duration;
      if (dur && !isNaN(dur) && dur > 0) {
        setDuration(dur);
        setLoading(false);
      }
    }
  };

  // Fallback checks
  useEffect(() => {
    const video = videoRef.current;
    if (video) {
      if (video.readyState >= 1 && video.duration) {
        handleLoadedMetadata();
      }
    }
  }, []);

  // Wordmark Entrance Animation
  useEffect(() => {
    if (loading || error) return;

    letterRefs.current.forEach((el, index) => {
      if (!el) return;
      const start = letterStartingStates[index];
      gsap.set(el, {
        x: start.x,
        y: start.y,
        rotation: start.rotate,
        scale: start.scale,
        opacity: start.opacity,
        filter: `blur(${start.blur}px)`,
      });
    });

    gsap.to(letterRefs.current, {
      x: 0,
      y: 0,
      rotation: 0,
      scale: 1,
      opacity: 1,
      filter: "blur(0px)",
      duration: 2.2,
      ease: "power4.out",
      stagger: {
        each: 0.08,
        from: "random",
      },
    });
  }, [loading, error]);

  // Master GSAP ScrollTrigger timeline configuration
  useEffect(() => {
    if (loading || duration <= 0 || !containerRef.current || !videoRef.current) {
      return;
    }

    const video = videoRef.current;
    const container = containerRef.current;

    video.pause();

    // Initialize Lenis Smooth Scroll
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
      wheelMultiplier: 1.0,
      touchMultiplier: 1.4,
    });
    lenisRef.current = lenis;

    // Connect Lenis to GSAP
    function updateLenis(time: number) {
      lenis.raf(time * 1000);
    }
    gsap.ticker.add(updateLenis);
    gsap.ticker.lagSmoothing(0);

    lenis.on("scroll", ScrollTrigger.update);

    // Calculate long scroll height based on video duration
    const scrollDistance = Math.max(3000, duration * 1500);

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: container,
          start: "top top",
          end: `+=${scrollDistance}`,
          scrub: 1.2,
          pin: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            // 1. Update Left HUD Sidebar progress percentage state
            const progress = self.progress;
            setScrollPercent((progress * 100).toFixed(2));

            // 2. Dynamically calculate active Scene context label
            let activeIdx = 0;
            if (progress < 0.12) activeIdx = 0;
            else if (progress < 0.22) activeIdx = 1;
            else if (progress < 0.35) activeIdx = 2;
            else if (progress < 0.48) activeIdx = 3;
            else if (progress < 0.62) activeIdx = 4;
            else if (progress < 0.76) activeIdx = 5;
            else if (progress < 0.88) activeIdx = 6;
            else activeIdx = 7;

            setActiveScene(sceneLabels[activeIdx]);
          },
        },
      });

      // Unified Playhead seek logic (duration 16 points)
      const scrollProxy = { currentTime: 0.001 };
      video.currentTime = 0.001;

      tl.to(scrollProxy, {
        currentTime: duration - 0.05,
        ease: "none",
        duration: 16,
        onUpdate: () => {
          if (video) {
            try {
              video.currentTime = scrollProxy.currentTime;
            } catch (e) {
              console.warn("Failed seeking:", e);
            }
          }
        },
      }, 0);

      // Scene 01: AURALIS Wordmark Disperses (Timeline 0.0 to 2.4)
      letterRefs.current.forEach((el, index) => {
        if (!el) return;
        const exit = letterScrollExitStates[index];
        tl.to(el, {
          x: exit.x,
          y: exit.y,
          rotation: exit.rotate,
          scale: exit.scale,
          opacity: exit.opacity,
          ease: "power1.inOut",
          duration: 2.4,
        }, 0);
      });

      // Scene 02: Vehicle Philosophy Reveal (Timeline 1.8 to 4.2)
      tl.to(".section-philosophy-container", { opacity: 1, pointerEvents: "auto", duration: 0.8 }, 1.8);
      tl.to(".section-philosophy-container", { opacity: 0, pointerEvents: "none", duration: 0.8 }, 3.4);

      // Scene 03: Design DNA Analysis Grid (Timeline 3.4 to 5.8)
      tl.to(".section-design-lang-container", { opacity: 1, pointerEvents: "auto", duration: 0.8 }, 3.4);
      tl.to(".section-design-lang-container", { opacity: 0, pointerEvents: "none", duration: 0.8 }, 5.0);

      // Scene 04: Illumination Signature (Timeline 5.0 to 7.4)
      tl.to(".section-light-arch-container", { opacity: 1, pointerEvents: "auto", duration: 0.8 }, 5.0);
      tl.fromTo(".light-blade-graphic", 
        { boxShadow: "0 0 5px 0px rgba(255, 255, 255, 0.4)", opacity: 0.4 },
        { boxShadow: "0 0 35px 5px rgba(255, 255, 255, 0.95)", opacity: 1, duration: 1.0, repeat: 1, yoyo: true },
        5.4
      );
      tl.to(".section-light-arch-container", { opacity: 0, pointerEvents: "none", duration: 0.8 }, 6.6);

      // Scene 05: System Transition / Reality Shift (Timeline 6.6 to 9.2)
      tl.to(".section-reality-shift-container", { opacity: 1, pointerEvents: "auto", duration: 0.8 }, 6.6);
      tl.to(".video-element", { scale: 1.05, duration: 2.0, ease: "power1.inOut" }, 6.6);
      tl.to(".reality-grid-overlay", { opacity: 1, duration: 0.8 }, 6.8);
      tl.to(".reality-shift-active-border", { opacity: 1, duration: 0.8 }, 6.8);
      tl.to(".section-reality-shift-container", { opacity: 0, pointerEvents: "none", duration: 0.8 }, 8.4);
      tl.to(".video-element", { scale: 1.0, duration: 1.5, ease: "power1.inOut" }, 8.4);

      // Scene 06: Specifications Terminus (Timeline 8.4 to 11.2)
      tl.to(".section-spec-container", { opacity: 1, pointerEvents: "auto", duration: 0.8 }, 8.4);
      // Animate specification stats bars
      tl.to(".bar-fill-01", { width: "95%", duration: 1.5, ease: "power2.out" }, 8.8);
      tl.to(".bar-fill-02", { width: "82%", duration: 1.5, ease: "power2.out" }, 9.0);
      tl.to(".bar-fill-03", { width: "74%", duration: 1.5, ease: "power2.out" }, 9.2);
      tl.to(".section-spec-container", { opacity: 0, pointerEvents: "none", duration: 0.8 }, 10.4);

      // Scene 07: Calibration Configurator Panel (Timeline 10.4 to 13.0)
      tl.to(".section-configurator-container", { opacity: 1, pointerEvents: "auto", duration: 0.8 }, 10.4);
      tl.to(".section-configurator-container", { opacity: 0, pointerEvents: "none", duration: 0.8 }, 12.2);

      // Scene 08: CAD Dossier Slide Up (Timeline 12.2 to 16.0)
      tl.to(".section-six-container", { y: "0%", ease: "power2.inOut", duration: 3.8 }, 12.2);
      tl.to(".blueprint-grid", { opacity: 1, duration: 2.0 }, 12.8);
      tl.fromTo(".blueprint-scan-line", { y: 0 }, { y: "100vh", ease: "none", duration: 3.8 }, 12.2);
      
      tl.from(".dossier-left > *", { opacity: 0, y: 40, stagger: 0.3, duration: 1.6, ease: "power2.out" }, 13.0);
      tl.from(".annotation-item", { opacity: 0, x: 40, stagger: 0.4, duration: 1.8, ease: "power2.out" }, 13.4);
      tl.from(".hud-item", { opacity: 0, duration: 1.0, stagger: 0.2 }, 12.8);

    }, container);

    return () => {
      ctx.revert();
      gsap.ticker.remove(updateLenis);
      lenis.destroy();
    };
  }, [loading, duration]);

  // Audio sensory toggle handler
  const toggleMute = () => {
    if (videoRef.current) {
      const nextMute = !videoRef.current.muted;
      videoRef.current.muted = nextMute;
      setIsMuted(nextMute);
    }
  };

  // Directory anchor navigation scrollToScene method
  const handleSceneJump = (sceneIndex: number) => {
    setMenuOpen(false);
    if (!lenisRef.current) return;

    const scrollDistance = Math.max(3000, duration * 1500);
    const jumpOffsets = [0.0, 0.15, 0.28, 0.42, 0.55, 0.68, 0.80, 0.95];
    const targetScroll = jumpOffsets[sceneIndex] * scrollDistance;

    lenisRef.current.scrollTo(targetScroll, {
      duration: 1.8,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t))
    });
  };

  const handleVideoError = () => {
    setError("Cinematic video sequence failed to initialize. Confirm asset placement.");
    setLoading(false);
  };

  // Dynamic filter application to background video
  const getVideoFilterClass = () => {
    switch(activePaint) {
      case "aurum": return "video-element filter-aurum";
      case "obsidian": return "video-element filter-obsidian";
      case "chrome": return "video-element filter-chrome";
      default: return "video-element filter-default";
    }
  };

  return (
    <div ref={containerRef} className="video-section-container">
      
      {/* --- PERSISTENT DIGITAL OS OVERLAYS --- */}
      
      {/* 1. Fine Editorial Grid Overlay */}
      <div className="os-grid-lines">
        <div className="os-grid-line-v" style={{ left: "20vw" }} />
        <div className="os-grid-line-v" style={{ left: "40vw" }} />
        <div className="os-grid-line-v" style={{ left: "60vw" }} />
        <div className="os-grid-line-v" style={{ left: "80vw" }} />
        <div className="os-grid-line-h" style={{ top: "80px" }} />
        <div className="os-grid-line-h" style={{ bottom: "80px" }} />
      </div>

      {/* 2. Top Operating Navigation */}
      <header className="os-header">
        <a href="#" className="os-brand" onClick={(e) => { e.preventDefault(); handleSceneJump(0); }}>
          Auralis
        </a>
        <div className="os-header-telemetry">
          SYS.DIAG_ACTIVE // LAT: 48.2082 // LON: 16.3738 // SYSTEM OPERATIONAL
        </div>
        <button className="os-menu-trigger" onClick={() => setMenuOpen(!menuOpen)}>
          <span className="os-menu-trigger-dot" />
          {menuOpen ? "Close Terminal" : "Directory"}
        </button>
      </header>

      {/* 3. Left Progress Sidebar */}
      <aside className="os-sidebar-left">
        <span className="os-sidebar-label">Auralis Progress Matrix</span>
        <div className="os-progress-container">
          <div className="os-progress-bar" style={{ height: `${scrollPercent}%` }} />
        </div>
        <span className="os-sidebar-counter">{scrollPercent}%</span>
      </aside>

      {/* 4. Bottom Diagnostic Telemetry */}
      <footer className="os-footer">
        <div className="os-footer-section">
          <span className="os-footer-dot" />
          <span className="os-footer-text">MDL_2027_V1 // CORE ACTIVE</span>
        </div>
        <div className="os-footer-center">
          {activeScene}
        </div>
        <div className="os-footer-section">
          <button className="os-audio-toggle" onClick={toggleMute}>
            Sensory Audio: {isMuted ? "Disabled" : "Enabled"}
          </button>
        </div>
      </footer>

      {/* 5. Directory Jump Menu Drawer */}
      <nav className={`os-menu-drawer ${menuOpen ? "open" : ""}`}>
        <div>
          <h2 className="os-menu-title">OS Directory Nodes</h2>
          <div className="os-menu-links">
            {sceneLabels.map((label, idx) => (
              <a
                key={idx}
                href="#"
                className="os-menu-link-item"
                onClick={(e) => {
                  e.preventDefault();
                  handleSceneJump(idx);
                }}
              >
                <span className="os-menu-link-num">0{idx + 1} //</span>
                {label.split("//")[1]?.trim() || label}
              </a>
            ))}
          </div>
        </div>
        <div className="os-menu-dossier-code">
          AURALIS OS CORE // SECURE DATABASE<br />
          AUTHENTICATION: PASS // ENCRYPT: SHA-256<br />
          READY_INDEX // BOOT_SUCCESSFUL
        </div>
      </nav>

      {/* --- SCENIC STORYTELLING MODULES --- */}

      {/* Immersive radial gradient vignette */}
      <div className="vignette-overlay" />

      {/* Video element - controlled by paint finish class filters */}
      <div className="video-wrapper">
        <video
          ref={videoRef}
          src="/videos/hero-scroll.mp4"
          className={getVideoFilterClass()}
          muted
          playsInline
          preload="auto"
          onLoadedMetadata={handleLoadedMetadata}
          onError={handleVideoError}
        />
      </div>

      {/* Scene 01 — AURALIS Monumental Wordmark */}
      <div className="hero-wordmark-container">
        {["A", "U", "R", "A", "L", "I", "S"].map((char, index) => (
          <span
            key={index}
            ref={(el) => {
              letterRefs.current[index] = el;
            }}
            className="hero-letter"
          >
            {char}
          </span>
        ))}
      </div>

      {/* Scene 02 — Vehicle Philosophy Reveal */}
      <div className="section-story-container section-philosophy-container">
        <div className="philosophy-wrapper">
          <div className="story-label">Scene 02 // Vehicle Philosophy</div>
          <h2 className="story-headline">
            <span>The Shape Of</span>
            <span>Silent Velocity.</span>
          </h2>
          <p className="story-copy">
            A sculptural masterpiece. Crafted to command attention without demanding it.
            Designed to create a presence that endures before motion.
          </p>
        </div>
      </div>

      {/* Scene 03 — Design DNA Analysis Grid */}
      <div className="section-story-container section-design-lang-container">
        <div className="story-label">Scene 03 // Design DNA Analysis</div>
        <h2 className="story-headline" style={{ marginBottom: "20px" }}>Sculpted By Light</h2>
        
        <div className="design-lang-grid">
          <div className="design-lang-col">
            <h3 className="design-lang-col-title">Silhouette & Proportions</h3>
            <p className="design-lang-col-text">
              A profile sculpted within high-velocity wind tunnels, achieving a perfect architectural stance and low-slung, performance-tuned dimensions.
            </p>
          </div>
          <div className="design-lang-col">
            <h3 className="design-lang-col-title">Surfaces & Shadows</h3>
            <p className="design-lang-col-text">
              Monolithic exterior skins reacting dynamically to daylight, morphing lines and visual density as the chassis moves.
            </p>
          </div>
        </div>
      </div>

      {/* Scene 04 — Illumination Signature */}
      <div className="section-story-container section-light-arch-container">
        <div className="light-arch-wrapper">
          <div className="story-label">Scene 04 // Illumination Stance</div>
          <h2 className="story-headline">The Light Signature</h2>
          <p className="story-copy" style={{ maxWidth: "550px" }}>
            A singular, continuous beam of coherent laser light defining the vehicle&apos;s face.
            Illuminating trajectories with absolute clarity across impossible distances.
          </p>
          
          <div className="light-blade-showcase">
            <div className="light-blade-hud">Laser Module Telemetry // Source: 850nm Coherent Laser</div>
            <div className="light-blade-graphic" />
          </div>
        </div>
      </div>

      {/* Scene 05 — System Transition / Reality Shift */}
      <div className="section-story-container section-reality-shift-container">
        <div className="reality-grid-overlay" />
        <div className="reality-shift-active-border" />
        
        <div className="reality-shift-wrapper">
          <div className="story-label">Scene 05 // Reality Shift</div>
          <h2 className="story-headline">Reality Calibration</h2>
          <p className="story-copy" style={{ maxWidth: "550px" }}>
            Transitioning ambient fields from raw motion to numeric systems.
            Deploying the structural grid matrix across physical chassis elements.
          </p>
        </div>
      </div>

      {/* Scene 06 — Specifications Terminus (NEW Content Section) */}
      <div className="section-story-container section-spec-container">
        <div className="spec-wrapper">
          <div className="spec-editorial">
            <div className="story-label">Scene 06 // Technical Terminus</div>
            <h2 className="story-headline" style={{ textAlign: "left", marginBottom: "20px" }}>
              <span>High-Performance</span>
              <span>Diagnostics.</span>
            </h2>
            <p className="story-copy" style={{ textAlign: "left", margin: 0 }}>
              Operating at the limits of physics. Integrated power arrays and cooling nodes designed to deliver sustained output without performance degradation.
            </p>
          </div>
          
          <div className="spec-stats-grid">
            <div className="spec-stat-item">
              <div className="spec-stat-header">
                <span className="spec-stat-title">Output Rating</span>
                <span className="spec-stat-value">1,040 HP</span>
              </div>
              <div className="spec-stat-bar-track">
                <div className="spec-stat-bar-fill bar-fill-01" />
              </div>
            </div>

            <div className="spec-stat-item">
              <div className="spec-stat-header">
                <span className="spec-stat-title">0 - 100 KM/H Acceleration</span>
                <span className="spec-stat-value">1.89 SEC</span>
              </div>
              <div className="spec-stat-bar-track">
                <div className="spec-stat-bar-fill bar-fill-02" />
              </div>
            </div>

            <div className="spec-stat-item">
              <div className="spec-stat-header">
                <span className="spec-stat-title">Aerodynamic drag</span>
                <span className="spec-stat-value">0.19 CD</span>
              </div>
              <div className="spec-stat-bar-track">
                <div className="spec-stat-bar-fill bar-fill-03" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Scene 07 — Calibration Configurator Terminal (NEW Content Section) */}
      <div className="section-story-container section-configurator-container">
        <div className="configurator-wrapper">
          <div className="configurator-board">
            <div className="configurator-title-row">
              <div className="configurator-panel-title">Operating Calibration // Paint Configurator</div>
              <div className="configurator-panel-desc">Select active color spectrum to shift vehicle visual skin.</div>
            </div>
            
            <div className="configurator-options-stack">
              <button 
                className={`config-btn ${activePaint === "default" ? "active" : ""}`}
                onClick={() => setActivePaint("default")}
              >
                <span>01 // Default Raw Titanium</span>
                <span className="config-btn-indicator" />
              </button>

              <button 
                className={`config-btn ${activePaint === "aurum" ? "active" : ""}`}
                onClick={() => setActivePaint("aurum")}
              >
                <span>02 // Aurum Metallic Finish</span>
                <span className="config-btn-indicator" />
              </button>

              <button 
                className={`config-btn ${activePaint === "obsidian" ? "active" : ""}`}
                onClick={() => setActivePaint("obsidian")}
              >
                <span>03 // Obsidian Carbon Weave</span>
                <span className="config-btn-indicator" />
              </button>

              <button 
                className={`config-btn ${activePaint === "chrome" ? "active" : ""}`}
                onClick={() => setActivePaint("chrome")}
              >
                <span>04 // Chrome Reflective Shield</span>
                <span className="config-btn-indicator" />
              </button>
            </div>
          </div>

          <div className="configurator-details-col">
            <div className="story-label" style={{ marginBottom: "12px" }}>Scene 07 // Calibration Module</div>
            <h2 className="story-headline" style={{ textAlign: "left", fontSize: "32px", marginBottom: "20px" }}>
              SPECTRUM SHIFT
            </h2>
            <p className="story-copy" style={{ textAlign: "left", margin: 0, fontSize: "14px", color: "rgba(255,255,255,0.5)" }}>
              Directly adjust the chassis visual frequency. Custom presets configure advanced light reflections on structural skin components.
            </p>
            
            <div className="configurator-telemetry-box">
              <div className="config-tel-header">Spectrum telemetry stats</div>
              <div className="config-tel-row">
                <span>Finish Code:</span>
                <span style={{ color: "#ffffff", fontFamily: "monospace" }}>{paintTelemetry[activePaint].code}</span>
              </div>
              <div className="config-tel-row">
                <span>Material Spec:</span>
                <span style={{ color: "#ffffff", fontFamily: "monospace" }}>{paintTelemetry[activePaint].spec}</span>
              </div>
              <div className="config-tel-row">
                <span>Refraction Constant:</span>
                <span style={{ color: "var(--accent)", fontFamily: "monospace" }}>{paintTelemetry[activePaint].lightRef}</span>
              </div>
              <div className="config-tel-row">
                <span>Surface Thermals:</span>
                <span style={{ color: "#ffffff", fontFamily: "monospace" }}>{paintTelemetry[activePaint].temp}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Scene 08 — DESIGN DOSSIER (Original Section 02 Blueprint) */}
      <div className="section-two-container section-six-container">
        <div className="blueprint-grid" />

        <div className="crosshair crosshair-tl" />
        <div className="crosshair crosshair-tr" />
        <div className="crosshair crosshair-bl" />
        <div className="crosshair crosshair-br" />

        <div className="blueprint-scan-line" />

        <div className="dossier-left">
          <div className="dossier-label hud-item">Scene 08 // Design Dossier</div>
          <h2 className="dossier-headline hud-item">
            <span>Crafted With</span>
            <span>Obsession.</span>
            <span style={{ color: "var(--accent)" }}>No Compromise.</span>
          </h2>
          <div className="dossier-copy hud-item">
            <p>Every contour optimized.</p>
            <p>Every element calibrated.</p>
            <p>Every line deliberate.</p>
            <p style={{ marginTop: "24px", color: "rgba(255, 255, 255, 0.7)", fontWeight: 300 }}>
              The Auralis Digital OS is a monument to design excellence.
            </p>
          </div>
        </div>

        <div className="dossier-right">
          <div className="annotation-item">
            <div className="annotation-header">
              <span className="annotation-num">01 //</span>
              <span>Light Architecture</span>
            </div>
            <p className="annotation-text">
              A continuous illuminated signature designed to remain recognizable from impossible distances.
            </p>
          </div>

          <div className="annotation-item">
            <div className="annotation-header">
              <span className="annotation-num">02 //</span>
              <span>Aerodynamic Sculpting</span>
            </div>
            <p className="annotation-text">
              Every contour exists for both beauty and performance.
            </p>
          </div>

          <div className="annotation-item">
            <div className="annotation-header">
              <span className="annotation-num">03 //</span>
              <span>Silent Presence</span>
            </div>
            <p className="annotation-text">
              Designed to dominate attention without demanding it.
            </p>
          </div>
        </div>

        <div className="hud-measurement hud-item">
          Scale 1 : 10 // Ref: CAD-4028 // CHASSIS ARCHITECTURE
        </div>

        <div className="hud-coordinates hud-item">
          SYS.LOC // 48.2082° N, 16.3738° E // CORE_DIAG_OK
        </div>
      </div>

      {/* Luxury Loading Screen Overlay */}
      {loading && (
        <div
          className="loader-overlay"
          style={{ opacity: loading ? 1 : 0, pointerEvents: loading ? "all" : "none" }}
        >
          <div className="loader-container">
            <div className="loader-spinner" />
            <div className="loader-dot" />
          </div>
          <div className="loader-text">
            Readying Experience
          </div>
        </div>
      )}

      {/* Error State Display */}
      {error && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black p-4 text-center">
          <div className="max-w-md rounded border border-red-900 bg-zinc-950 p-6 shadow-2xl">
            <h2 className="mb-2 text-lg font-semibold text-red-500 uppercase tracking-widest">System Alert</h2>
            <p className="text-sm text-zinc-400 font-mono">{error}</p>
          </div>
        </div>
      )}
    </div>
  );
}
