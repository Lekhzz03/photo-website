import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

export function useScrollReveal() {
  const { pathname } = useLocation();

  useEffect(() => {
    const revealImmediatelyIfVisible = (el, observer) => {
      const rect = el.getBoundingClientRect();
      if (rect.top <= window.innerHeight + 60) {
        el.classList.add('revealed');
        observer?.unobserve(el);
        return true;
      }
      return false;
    };

    const allEls = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      allEls.forEach((el) => el.classList.add('revealed'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.02, rootMargin: '0px 0px 40px 0px' }
    );

    const observeNode = (node) => {
      if (!(node instanceof Element)) return;
      if (node.classList.contains('reveal') && !node.classList.contains('revealed')) {
        if (!revealImmediatelyIfVisible(node, observer)) {
          observer.observe(node);
        }
      }
      node.querySelectorAll?.('.reveal:not(.revealed)').forEach((child) => {
        if (!revealImmediatelyIfVisible(child, observer)) {
          observer.observe(child);
        }
      });
    };

    allEls.forEach((el) => observeNode(el));

    const mutObserver = new MutationObserver((mutations) => {
      for (const m of mutations) {
        m.addedNodes.forEach((added) => observeNode(added));
      }
    });
    mutObserver.observe(document.body, { childList: true, subtree: true });

    return () => {
      mutObserver.disconnect();
      observer.disconnect();
    };
  }, [pathname]);
}
