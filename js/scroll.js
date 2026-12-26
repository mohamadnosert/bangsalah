// Fade and slide content in as it scrolls into view.
(() => {
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const items = document.querySelectorAll(
    '.hero .wrap > *, .info > :not(.cols):not(.pair), .cols > *, .pair > *, #lessons, main > .narrow, footer.site .wrap'
  );

  const watcher = new IntersectionObserver((entries) => {
    entries.filter((entry) => entry.isIntersecting).forEach(({ target }, order) => {
      // Items appearing together follow one another.
      target.style.transitionDelay = `${order * 100}ms`;
      target.classList.add('shown');
      watcher.unobserve(target);
      // Clean up so hover effects behave normally afterwards.
      setTimeout(() => {
        target.classList.remove('reveal', 'shown');
        target.style.transitionDelay = '';
      }, 700 + order * 100);
    });
  });

  items.forEach((item) => {
    item.classList.add('reveal');
    watcher.observe(item);
  });
})();
