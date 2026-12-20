// joyy_dev - Blog Filtering, Search & Article Code Copy
document.addEventListener('DOMContentLoaded', () => {
  // Blog listing search & category filters
  const input = document.getElementById('blogSearch');
  const cards = [...document.querySelectorAll('[data-blog-card]')];
  const buttons = [...document.querySelectorAll('[data-blog-filter]')];
  const empty = document.getElementById('blogEmpty');

  if (cards.length) {
    let category = 'all';
    const filter = () => {
      const query = (input?.value || '').trim().toLowerCase();
      let shown = 0;

      cards.forEach((card) => {
        const categoryMatch = category === 'all' || card.dataset.category === category;
        const searchMatch = !query || (card.dataset.search || card.textContent).toLowerCase().includes(query);
        const visible = categoryMatch && searchMatch;
        card.hidden = !visible;
        if (visible) shown++;
      });

      if (empty) empty.classList.toggle('show', shown === 0);
    };

    if (input) input.addEventListener('input', filter);

    buttons.forEach((button) => {
      button.addEventListener('click', () => {
        category = button.dataset.blogFilter || 'all';
        buttons.forEach((item) => {
          const active = item === button;
          item.classList.toggle('active', active);
          item.setAttribute('aria-pressed', String(active));
        });
        filter();
      });
    });

    filter();
  }

  // Add copy button to code blocks on article pages
  const codeBlocks = document.querySelectorAll('pre:not([data-no-copy])');
  codeBlocks.forEach((block) => {
    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'copy-code-btn';
    copyBtn.textContent = 'Copy';
    copyBtn.setAttribute('aria-label', 'Copy code snippet to clipboard');

    const wrapper = block.closest('.code-block');
    const metaSlot = wrapper?.querySelector('.code-block__meta');

    if (metaSlot) {
      metaSlot.appendChild(copyBtn);
    } else {
      copyBtn.classList.add('copy-code-btn--floating');
      block.style.position = 'relative';
      block.appendChild(copyBtn);
    }

    copyBtn.addEventListener('click', async () => {
      const code = block.querySelector('code')?.textContent || block.innerText;
      try {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(code);
        } else {
          const temp = document.createElement('textarea');
          temp.value = code;
          temp.setAttribute('readonly', '');
          temp.style.position = 'absolute';
          temp.style.left = '-9999px';
          document.body.appendChild(temp);
          temp.select();
          document.execCommand('copy');
          document.body.removeChild(temp);
        }
        copyBtn.textContent = 'Copied!';
        setTimeout(() => {
          copyBtn.textContent = 'Copy';
        }, 2000);
      } catch (err) {
        copyBtn.textContent = 'Failed';
        setTimeout(() => {
          copyBtn.textContent = 'Copy';
        }, 2000);
      }
    });
  });

  // Reading progress bar on article pages
  const progressBar = document.querySelector('.article-progress__bar');
  const articleEl = document.querySelector('main article');
  if (progressBar && articleEl) {
    let ticking = false;
    const updateProgress = () => {
      const rect = articleEl.getBoundingClientRect();
      const total = Math.max(articleEl.offsetHeight - window.innerHeight, 1);
      const scrolled = Math.min(Math.max(-rect.top, 0), total);
      const pct = (scrolled / total) * 100;
      progressBar.style.width = `${pct.toFixed(1)}%`;
      ticking = false;
    };

    window.addEventListener('scroll', () => {
      if (!ticking) {
        window.requestAnimationFrame(updateProgress);
        ticking = true;
      }
    }, { passive: true });
    updateProgress();
  }

  // Table of Contents scroll-spy highlighting
  const tocLinks = [...document.querySelectorAll('.article-toc__link[href^="#"]')];
  if (tocLinks.length && 'IntersectionObserver' in window) {
    const sections = tocLinks
      .map((link) => {
        const id = link.getAttribute('href').slice(1);
        const heading = document.getElementById(id);
        return heading ? { link, heading } : null;
      })
      .filter(Boolean);

    if (sections.length) {
      const setActive = (activeLink) => {
        tocLinks.forEach((link) => {
          const isCurrent = link === activeLink;
          link.classList.toggle('is-active', isCurrent);
          if (isCurrent) {
            link.setAttribute('aria-current', 'location');
          } else {
            link.removeAttribute('aria-current');
          }
        });
      };

      const visible = new Set();
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              visible.add(entry.target);
            } else {
              visible.delete(entry.target);
            }
          });

          const current = sections.find(({ heading }) => visible.has(heading));
          if (current) {
            setActive(current.link);
          } else {
            // Fallback to the last heading scrolled above the trigger line
            const passed = sections.filter(
              ({ heading }) => heading.getBoundingClientRect().top <= 140
            );
            setActive((passed[passed.length - 1] || sections[0]).link);
          }
        },
        { rootMargin: '-96px 0px -68% 0px', threshold: 0 }
      );

      sections.forEach(({ heading }) => observer.observe(heading));
      setActive(sections[0].link);
    }
  }
});
