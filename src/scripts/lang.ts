// Boutons FR / EN (en-tête et pied de page).
function apply(lang: string) {
  document.documentElement.dataset.lang = lang;
  document.documentElement.lang = lang;
  document.querySelectorAll<HTMLButtonElement>('[data-set-lang]').forEach((b) => {
    b.setAttribute('aria-pressed', String(b.dataset.setLang === lang));
  });
}
document.querySelectorAll<HTMLButtonElement>('[data-set-lang]').forEach((b) => {
  b.addEventListener('click', () => {
    const lang = b.dataset.setLang!;
    try { localStorage.setItem('lang', lang); } catch {}
    apply(lang);
  });
});
apply(document.documentElement.dataset.lang || 'fr');
