/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Corporate Color Palette (Material Design / Corporate Classic hybrid)
        primary: '#00113a',
        'on-primary': '#ffffff',
        'primary-container': '#002366',
        'on-primary-container': '#758dd5',
        'inverse-primary': '#b3c5ff',
        
        secondary: '#006c49',
        'on-secondary': '#ffffff',
        'secondary-container': '#6cf8bb',
        'on-secondary-container': '#00714d',
        
        tertiary: '#201100',
        'on-tertiary': '#ffffff',
        'tertiary-container': '#3c2300',
        'on-tertiary-container': '#c88000',
        
        error: '#ba1a1a',
        'on-error': '#ffffff',
        'error-container': '#ffdad6',
        'on-error-container': '#93000a',
        
        // Canvas Surfaces
        background: '#f8f9ff',
        'on-background': '#0b1c30',
        surface: '#f8f9ff',
        'surface-dim': '#cbdbf5',
        'surface-bright': '#f8f9ff',
        'surface-container-lowest': '#ffffff',
        'surface-container-low': '#eff4ff',
        'surface-container': '#e5eeff',
        'surface-container-high': '#dce9ff',
        'surface-container-highest': '#d3e4fe',
        'on-surface': '#0b1c30',
        'on-surface-variant': '#444650',
        'inverse-surface': '#213145',
        'inverse-on-surface': '#eaf1ff',
        
        outline: '#757682',
        'outline-variant': '#c5c6d2',
        'surface-tint': '#435b9f',
        
        // Fixed color variations (from DESIGN.md)
        'primary-fixed': '#dbe1ff',
        'primary-fixed-dim': '#b3c5ff',
        'on-primary-fixed': '#00174a',
        'on-primary-fixed-variant': '#2a4386',
        'secondary-fixed': '#6ffbbe',
        'secondary-fixed-dim': '#4edea3',
        'on-secondary-fixed': '#002113',
        'on-secondary-fixed-variant': '#005236',
        'tertiary-fixed': '#ffddb8',
        'tertiary-fixed-dim': '#ffb95f',
        'on-tertiary-fixed': '#2a1700',
        'on-tertiary-fixed-variant': '#653e00',
      },
      borderRadius: {
        // Shapes radius (rounded-DEFAULT is 8px / 0.5rem)
        'sm': '0.25rem',      // 4px
        'DEFAULT': '0.5rem',  // 8px (default cards, fields, containers radius)
        'md': '0.75rem',     // 12px
        'lg': '1rem',        // 16px
        'xl': '1.5rem',      // 24px
        'full': '9999px',     // Pill buttons and FABs
      },
      spacing: {
        // Spacing system parameters
        'base': '4px',
        'xs': '4px',
        'sm': '8px',
        'md': '16px',
        'lg': '24px',
        'xl': '32px',
        'gutter': '16px',
        'margin-mobile': '16px',
        'margin-desktop': '40px',
      },
      fontFamily: {
        // Dual-font strategy configuration
        'headline-lg': ['"Plus Jakarta Sans"', 'sans-serif'],
        'headline-md': ['"Plus Jakarta Sans"', 'sans-serif'],
        'headline-sm': ['"Plus Jakarta Sans"', 'sans-serif'],
        'headline-lg-mobile': ['"Plus Jakarta Sans"', 'sans-serif'],
        'body-lg': ['Inter', 'sans-serif'],
        'body-md': ['Inter', 'sans-serif'],
        'label-md': ['Inter', 'sans-serif'],
        sans: ['Inter', 'sans-serif'],
      },
      fontSize: {
        // Design-specific font sizes & line-height pairs
        'headline-lg': ['30px', { lineHeight: '38px', letterSpacing: '-0.02em', fontWeight: '700' }],
        'headline-md': ['24px', { lineHeight: '32px', letterSpacing: '-0.01em', fontWeight: '600' }],
        'headline-sm': ['20px', { lineHeight: '28px', fontWeight: '600' }],
        'headline-lg-mobile': ['26px', { lineHeight: '32px', fontWeight: '700' }],
        'body-lg': ['16px', { lineHeight: '24px', fontWeight: '400' }],
        'body-md': ['14px', { lineHeight: '20px', fontWeight: '400' }],
        'label-md': ['12px', { lineHeight: '16px', letterSpacing: '0.05em', fontWeight: '600' }],
      }
    },
  },
  plugins: [],
}
