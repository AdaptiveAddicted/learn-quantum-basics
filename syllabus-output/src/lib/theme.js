export const theme = {
  name: 'Quantum Notebook',
  mode: 'light',
  colors: {
    bg: '#f7f4ea',
    surface: '#fffdf7',
    surfaceElevated: '#ffffff',
    text: '#1f2937',
    textMuted: '#4b5563',
    heading: '#111827',
    primary: '#1d4ed8',
    primarySoft: '#dbeafe',
    accent: '#0f766e',
    accentSoft: '#ccfbf1',
    success: '#15803d',
    warning: '#a16207',
    danger: '#b91c1c',
    border: '#d4d4d8',
    focus: '#1d4ed8',
    codeBg: '#f3f4f6',
    codeText: '#111827'
  },
  gradients: {
    hero: 'linear-gradient(120deg, #1d4ed8 0%, #0f766e 55%, #9333ea 100%)',
    surface: 'linear-gradient(180deg, #fffefb 0%, #f8f5ee 100%)',
    card: 'linear-gradient(145deg, rgba(255,255,255,0.9) 0%, rgba(247,244,234,0.9) 100%)',
    mesh: 'radial-gradient(circle at 10% 20%, rgba(29,78,216,0.14), transparent 45%), radial-gradient(circle at 85% 15%, rgba(15,118,110,0.14), transparent 45%), radial-gradient(circle at 50% 90%, rgba(147,51,234,0.12), transparent 40%)'
  },
  glass: {
    bg: 'rgba(255,255,255,0.72)',
    blur: '14px',
    border: '1px solid rgba(31,41,55,0.12)'
  },
  glow: {
    primary: '0 0 0 1px rgba(29,78,216,0.2), 0 10px 30px rgba(29,78,216,0.2)',
    accent: '0 0 0 1px rgba(15,118,110,0.2), 0 10px 26px rgba(15,118,110,0.2)'
  },
  animations: {
    pageTransition: {
      hidden: { opacity: 0, y: 16 },
      show: { opacity: 1, y: 0, transition: { duration: 0.25, ease: 'easeOut' } },
      exit: { opacity: 0, y: -8, transition: { duration: 0.2, ease: 'easeIn' } }
    },
    stagger: {
      container: { hidden: {}, show: { transition: { staggerChildren: 0.08, delayChildren: 0.04 } } },
      item: { hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0, transition: { duration: 0.22, ease: 'easeOut' } } }
    },
    hover: {
      card: {
        rest: { y: 0, scale: 1 },
        hover: { y: -2, scale: 1.01, transition: { type: 'spring', stiffness: 400, damping: 25 } },
        tap: { scale: 0.98, transition: { duration: 0.1 } }
      },
      navItem: {
        rest: { x: 0 },
        hover: { x: 4, transition: { duration: 0.15, ease: 'easeOut' } }
      },
      button: {
        rest: { scale: 1 },
        hover: { scale: 1.02, transition: { duration: 0.12, ease: 'easeOut' } },
        tap: { scale: 0.97, transition: { duration: 0.08 } }
      }
    },
    celebration: {
      confetti: true,
      particleCount: 40
    }
  },
  audio: {
    miniPlayerHeight: 64,
    miniPlayerHeightMobile: 72,
    miniPlayerPosition: 'bottom',
    expandedMaxWidth: 500,
    listenModeSwipe: true,
    playButtonSize: 80,
    seekBarHeight: 8,
    speedOptions: [0.75, 1, 1.25, 1.5, 2],
    surface: 'rgba(255,255,255,0.9)',
    border: '1px solid rgba(31,41,55,0.14)',
    shadow: '0 14px 40px rgba(17,24,39,0.18)'
  },
  typography: {
    displayFamily: 'Space Grotesk, Segoe UI, sans-serif',
    bodyFamily: 'IBM Plex Sans, Segoe UI, sans-serif',
    codeFamily: 'JetBrains Mono, Consolas, monospace',
    headingGradient: true,
    bodyLineHeight: 1.75,
    bodySize: 16,
    codeTheme: 'prism'
  },
  layout: {
    sidebar: { width: 280, floating: true, glass: true },
    content: { maxWidth: 760, centered: true, readableMeasure: '72ch' },
    topBar: { sticky: true, glass: true, progressHeight: 6 },
    breakpoints: { mobile: 640, tablet: 1024 },
    mobile: {
      sidebar: { drawer: true, width: '86vw' },
      contentPadding: 16,
      topBarHeight: 64
    },
    desktop: {
      pagePadding: 24,
      gutter: 24
    }
  }
};
