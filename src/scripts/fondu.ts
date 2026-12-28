// Fondu entre les vignettes d'une tuile, toutes les 3 s, décalé d'une tuile à l'autre.
// Images suivantes chargées après la page, seulement quand la tuile est visible.
// Rien ne bouge si l'utilisateur a demandé moins d'animations.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const tuiles = [...document.querySelectorAll<HTMLElement>('[data-fondu]')];
  const visibles = new Set<HTMLElement>();
  const io = new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? visibles.add(e.target as HTMLElement) : visibles.delete(e.target as HTMLElement))));
  const demarrer = () => {
    tuiles.forEach((t, n) => {
      for (const img of t.querySelectorAll<HTMLImageElement>('img[data-src]')) {
        img.srcset = img.dataset.srcset!;
        img.src = img.dataset.src!;
        img.removeAttribute('data-src');
      }
      io.observe(t);
      setTimeout(() => setInterval(() => {
        if (!visibles.has(t) || document.hidden) return;
        const imgs = [...t.querySelectorAll<HTMLImageElement>('img')];
        const k = imgs.findIndex((x) => x.classList.contains('on'));
        const suiv = imgs[(k + 1) % imgs.length];
        if (!suiv.complete) return;
        imgs[k].classList.remove('on');
        suiv.classList.add('on');
      }, 3000), (n % 3) * 1000);
    });
  };
  if (document.readyState === 'complete') demarrer(); else addEventListener('load', demarrer, { once: true });
}
