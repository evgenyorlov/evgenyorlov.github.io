const article = document.querySelector<HTMLElement>('.post')!;
const content = article.querySelector<HTMLElement>('.post-content')!;
const zen = article.querySelector<HTMLButtonElement>('.zen-toggle')!;
const zenLabel = zen.querySelector<HTMLElement>('[data-zen-label]')!;

function setZenMode(enabled: boolean) {
  document.documentElement.classList.toggle('zen-mode', enabled);
  zen.setAttribute('aria-pressed', String(enabled));
  zenLabel.textContent = enabled ? 'Exit Zen mode' : 'Zen mode';
}

zen.hidden = false;
zen.addEventListener('click', () => setZenMode(zen.getAttribute('aria-pressed') !== 'true'));
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && zen.getAttribute('aria-pressed') === 'true') {
    setZenMode(false);
  }
});

const sections = Array.from(article.querySelectorAll<HTMLAnchorElement>('.post-contents a')).flatMap((link) => {
  const heading = document.getElementById(link.getAttribute('href')!.slice(1));
  return heading ? [{ link, heading }] : [];
});

if (sections.length) {
  let active: HTMLAnchorElement | undefined;
  let frame = 0;

  function updateContents() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const next = sections.findLast(({ heading }) => heading.getBoundingClientRect().top <= 100)?.link;
      if (next === active) return;
      active?.removeAttribute('aria-current');
      next?.setAttribute('aria-current', 'location');
      active = next;
    });
  }

  window.addEventListener('scroll', updateContents, { passive: true });
  window.addEventListener('resize', updateContents);
  updateContents();
}

if (navigator.clipboard) {
  for (const code of content.querySelectorAll<HTMLElement>('pre.astro-code > code')) {
    const block = code.parentElement!;
    const wrapper = document.createElement('div');
    wrapper.className = 'code-block';
    const toolbar = document.createElement('div');
    toolbar.className = 'code-toolbar';
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = 'Copy code';
    const status = document.createElement('span');
    status.setAttribute('role', 'status');

    toolbar.append(status, button);
    block.replaceWith(wrapper);
    wrapper.append(toolbar, block);

    let timer = 0;
    button.addEventListener('click', async () => {
      clearTimeout(timer);
      try {
        await navigator.clipboard.writeText(code.textContent ?? '');
        status.textContent = 'Copied';
      } catch {
        status.textContent = 'Could not copy';
      }
      timer = window.setTimeout(() => { status.textContent = ''; }, 2200);
    });
  }
}
