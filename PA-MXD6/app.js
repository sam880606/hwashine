document.addEventListener('DOMContentLoaded', () => {
  // Solutions page tag filter
  const filterBar = document.querySelector('.filter-bar');
  if (filterBar) {
    const filters = filterBar.querySelectorAll('.tag-filter');
    const articles = document.querySelectorAll('.solution-article');

    const applyFilter = (activeTag) => {
      // Filter articles
      articles.forEach(article => {
        const articleTags = article.dataset.tags || '';
        const shouldShow = activeTag === 'all' || articleTags.includes(activeTag);
        article.style.display = shouldShow ? 'block' : 'none';
      });

      // Update active state on buttons
      filters.forEach(f => {
        if (f.dataset.tag === activeTag) {
          f.classList.add('active');
        } else {
          f.classList.remove('active');
        }
      });
    };

    filters.forEach(filter => {
      filter.addEventListener('click', () => {
        const activeTag = filter.dataset.tag;
        applyFilter(activeTag);
      });
    });

    // Check for filter in URL on page load
    const urlParams = new URLSearchParams(window.location.search);
    const filterTag = urlParams.get('filter');
    if (filterTag) {
      applyFilter(filterTag);
    }
  }

  // Animation logic
  const animateOnLoad = document.querySelectorAll('.animate-on-load');
  animateOnLoad.forEach((el, i) => {
    const delay = (el.dataset.delay || i) * 100;
    setTimeout(() => {
      el.classList.add('visible');
    }, delay);
  });

  const animateOnScroll = document.querySelectorAll('.animate-on-scroll');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  animateOnScroll.forEach(el => {
    observer.observe(el);
  });
});