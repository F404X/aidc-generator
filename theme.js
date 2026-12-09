/* Theme: same dark/light switch and storage key as the F404X portfolio. Classic script so the CSP needs no inline code. */
(() => {
  const root = document.documentElement;
  const read = () => { try { const t = localStorage.getItem('theme'); return t === 'light' || t === 'dark' ? t : null; } catch { return null; } };
  function apply(theme) {
    root.dataset.theme = theme;
    const next = theme === 'dark' ? 'light' : 'dark';
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#0b1018' : '#f3f6fb');
    const button = document.getElementById('themeToggle');
    if (!button) return;
    button.setAttribute('aria-label', `Switch to ${next} mode`);
    document.getElementById('themeToggleText').textContent = next === 'light' ? 'Light mode' : 'Dark mode';
  }
  apply(read() || 'dark');
  document.addEventListener('DOMContentLoaded', () => {
    apply(root.dataset.theme);
    document.getElementById('themeToggle').addEventListener('click', () => {
      const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
      apply(next);
      try { localStorage.setItem('theme', next); } catch { /* Storage can be disabled. */ }
    });
  });
})();
