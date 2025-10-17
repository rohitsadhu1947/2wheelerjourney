"use client"

export function ThemeScript() {
  const themeScript = `
    (function() {
      try {
        const stored = localStorage.getItem('suredrive-theme');
        if (stored) {
          const theme = JSON.parse(stored);
          const root = document.documentElement;
          
          // Apply colors immediately
          if (theme.primaryColor) root.style.setProperty('--primary', theme.primaryColor);
          if (theme.accentColor) root.style.setProperty('--accent', theme.accentColor);
          if (theme.successColor) root.style.setProperty('--color-success', theme.successColor);
          if (theme.warningColor) root.style.setProperty('--color-warning', theme.warningColor);
          if (theme.destructiveColor) root.style.setProperty('--destructive', theme.destructiveColor);
          if (theme.borderRadius) root.style.setProperty('--radius', theme.borderRadius);
          if (theme.fontFamily) root.style.setProperty('--font-sans', theme.fontFamily);
          
          // Apply dark mode immediately
          if (theme.darkMode) {
            root.classList.add('dark');
          } else {
            root.classList.remove('dark');
          }
        }
      } catch (e) {
        console.error('Failed to apply theme', e);
      }
    })();
  `

  return (
    <script
      dangerouslySetInnerHTML={{ __html: themeScript }}
      suppressHydrationWarning
    />
  )
}

