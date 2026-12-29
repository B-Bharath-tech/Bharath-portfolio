import { useLayoutEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default function useScrollAnimations({
  enabled = true,
} = {}) {
  useLayoutEffect(() => {
    if (!enabled) return undefined;

    const context = gsap.context(() => {
      // ==========================================
      // 1. HERO SECTION
      // ==========================================

      const hero = document.querySelector('#home');
      const heroTitle = hero?.querySelector('.hero-display-title');
      const heroContent = hero?.querySelector('.hero-bottom-grid');

      // Hero title scroll-away animation
      if (hero && heroTitle) {
        gsap.fromTo(
          heroTitle,
          {
            clipPath: 'inset(0% 0% 0% 0%)',
          },
          {
            clipPath: 'inset(0% 0% 100% 0%)',
            ease: 'none',
            scrollTrigger: {
              trigger: hero,
              start: 'top top',
              end: 'bottom top',
              scrub: 1,
              invalidateOnRefresh: true,
            },
          }
        );
      }

      // Hero bottom content scroll-away animation
      if (hero && heroContent) {
        gsap.fromTo(
          heroContent,
          {
            clipPath: 'inset(0% 0% 0% 0%)',
          },
          {
            clipPath: 'inset(0% 0% 100% 0%)',
            ease: 'none',
            scrollTrigger: {
              trigger: hero,
              start: '25% top',
              end: 'bottom top',
              scrub: 1,
            },
          }
        );
      }

      // ==========================================
      // 2. TICKER / SKILLS MARQUEE
      // ==========================================

      const ticker = document.querySelector('.ticker-band');

      if (ticker) {
        gsap.fromTo(
          ticker,
          {
            clipPath: 'inset(0% 100% 0% 0%)',
          },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            ease: 'none',
            scrollTrigger: {
              trigger: ticker,
              start: 'top 90%',
              end: 'top 55%',
              scrub: 0.8,
            },
          }
        );
      }

      // ==========================================
      // 3. ABOUT SECTION
      // ==========================================

      const aboutElements = gsap.utils.toArray(
        [
          '#about .eyebrow-mono',
          '#about .section-title',
          '#about .about-lead',
          '#about .about-body p',
          '#about .about-cta-link',
          '#about .ledger-item',
        ].join(',')
      );

      aboutElements.forEach((element) => {
        gsap.fromTo(
          element,
          {
            clipPath: 'inset(0% 0% 100% 0%)',
          },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            ease: 'none',
            scrollTrigger: {
              trigger: element,
              start: 'top 88%',
              end: 'top 52%',
              scrub: 0.8,
            },
          }
        );
      });

      // ==========================================
      // 4. PROJECTS SECTION
      // ==========================================

      const projectElements = gsap.utils.toArray(
        [
          '#projects .section-header-row',
          '#projects .filter-bar',
          '#projects .projects-db-note',
        ].join(',')
      );

      projectElements.forEach((element) => {
        gsap.fromTo(
          element,
          {
            clipPath: 'inset(0% 0% 100% 0%)',
          },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            ease: 'none',
            scrollTrigger: {
              trigger: element,
              start: 'top 88%',
              end: 'top 50%',
              scrub: 0.8,
            },
          }
        );
      });

      // ==========================================
      // 5. EDUCATION & LEARNING TIMELINE
      // ==========================================

      const journeyElements = gsap.utils.toArray(
        [
          '#journey .eyebrow-mono',
          '#journey .section-title',
          '#journey .section-subtitle',
          '#journey .timeline-item',
        ].join(',')
      );

      journeyElements.forEach((element) => {
        gsap.fromTo(
          element,
          {
            clipPath: 'inset(0% 0% 100% 0%)',
          },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            ease: 'none',
            scrollTrigger: {
              trigger: element,
              start: 'top 88%',
              end: 'top 52%',
              scrub: 0.8,
            },
          }
        );
      });

      // ==========================================
      // 6. CONTACT SECTION
      // ==========================================

      const contactElements = gsap.utils.toArray(
        [
          '#contact .contact-headline',
          '#contact .contact-intro',
          '#contact .contact-row',
          '#contact .contact-form',
        ].join(',')
      );

      contactElements.forEach((element) => {
        gsap.fromTo(
          element,
          {
            clipPath: 'inset(0% 0% 100% 0%)',
          },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            ease: 'none',
            scrollTrigger: {
              trigger: element,
              start: 'top 88%',
              end: 'top 52%',
              scrub: 0.8,
            },
          }
        );
      });

      const footer = document.querySelector('#contact .site-footer');

      if (footer) {
        gsap.fromTo(
          footer,
          {
            clipPath: 'inset(0% 0% 100% 0%)',
          },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            duration: 0.48,
            ease: 'none',
            scrollTrigger: {
              trigger: footer,
              start: 'top bottom',
              toggleActions: 'play none none reverse',
            },
          }
        );
      }

      // ==========================================
      // REFRESH SCROLL POSITIONS
      // ==========================================

      ScrollTrigger.refresh();
    });

    const projectsSection = document.querySelector('#projects');
    let refreshFrame = 0;
    const resizeObserver = projectsSection
      ? new ResizeObserver(() => {
          window.cancelAnimationFrame(refreshFrame);
          refreshFrame = window.requestAnimationFrame(() => {
            refreshFrame = 0;
            ScrollTrigger.refresh();
          });
        })
      : null;

    resizeObserver?.observe(projectsSection);

    return () => {
      window.cancelAnimationFrame(refreshFrame);
      resizeObserver?.disconnect();
      context.revert();
    };
  }, [enabled]);
}