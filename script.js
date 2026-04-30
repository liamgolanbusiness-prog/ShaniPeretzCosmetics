/* ============================================================
   שני פרץ – interactions
   Vanilla JS · accessible · respects reduced-motion
   ============================================================ */
(function () {
    'use strict';

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    /* ---------- 1. Loader ---------- */
    window.addEventListener('load', () => {
        const loader = document.getElementById('loader');
        if (!loader) return;
        // Give the load bar a moment to finish even on fast connections
        setTimeout(() => loader.classList.add('is-hidden'), reduceMotion ? 200 : 1400);
    });

    /* ---------- 2. Sticky header ---------- */
    const header = document.getElementById('siteHeader');
    const onScrollHeader = () => {
        if (window.scrollY > 16) header.classList.add('is-stuck');
        else header.classList.remove('is-stuck');
    };
    onScrollHeader();
    window.addEventListener('scroll', onScrollHeader, { passive: true });

    /* ---------- 3. Mobile menu ---------- */
    const menuBtn = document.getElementById('menuBtn');
    const mobileMenu = document.getElementById('mobileMenu');
    const closeMenu = () => {
        menuBtn.setAttribute('aria-expanded', 'false');
        mobileMenu.classList.remove('is-open');
        mobileMenu.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
    };
    const openMenu = () => {
        menuBtn.setAttribute('aria-expanded', 'true');
        mobileMenu.classList.add('is-open');
        mobileMenu.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
    };
    if (menuBtn && mobileMenu) {
        menuBtn.addEventListener('click', () => {
            const isOpen = menuBtn.getAttribute('aria-expanded') === 'true';
            isOpen ? closeMenu() : openMenu();
        });
        mobileMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && mobileMenu.classList.contains('is-open')) closeMenu();
        });
    }

    /* ---------- 4. Smooth-scroll with header offset ---------- */
    document.querySelectorAll('a[href^="#"]').forEach(a => {
        a.addEventListener('click', (e) => {
            const id = a.getAttribute('href');
            if (id.length < 2) return;
            const target = document.querySelector(id);
            if (!target) return;
            e.preventDefault();
            const offset = header.offsetHeight + 8;
            const top = target.getBoundingClientRect().top + window.pageYOffset - offset;
            window.scrollTo({ top, behavior: reduceMotion ? 'auto' : 'smooth' });
        });
    });

    /* ---------- 5. Reveal on scroll ---------- */
    const reveals = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window && !reduceMotion) {
        const io = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-in');
                    io.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
        reveals.forEach(el => io.observe(el));
    } else {
        reveals.forEach(el => el.classList.add('is-in'));
    }

    /* ---------- 6. 3D tilt on cards ---------- */
    if (isFinePointer && !reduceMotion) {
        document.querySelectorAll('.tilt').forEach(card => {
            const max = 6; // max rotation in degrees
            card.addEventListener('pointermove', (e) => {
                const r = card.getBoundingClientRect();
                const x = (e.clientX - r.left) / r.width;
                const y = (e.clientY - r.top) / r.height;
                const rx = (0.5 - y) * max;
                const ry = (x - 0.5) * max;
                card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
            });
            card.addEventListener('pointerleave', () => {
                card.style.transform = '';
            });
        });
    }

    /* ---------- 7. Hero stat counter ---------- */
    const counters = document.querySelectorAll('[data-count]');
    const animateCount = (el) => {
        const target = parseInt(el.getAttribute('data-count'), 10);
        const dur = reduceMotion ? 0 : 1800;
        const start = performance.now();
        const tick = (now) => {
            const p = Math.min(1, (now - start) / dur);
            const eased = 1 - Math.pow(1 - p, 3);
            el.textContent = Math.floor(eased * target).toLocaleString('he-IL');
            if (p < 1) requestAnimationFrame(tick);
            else el.textContent = target.toLocaleString('he-IL');
        };
        if (dur === 0) {
            el.textContent = target.toLocaleString('he-IL');
        } else {
            requestAnimationFrame(tick);
        }
    };
    if ('IntersectionObserver' in window) {
        const cIo = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    animateCount(entry.target);
                    cIo.unobserve(entry.target);
                }
            });
        }, { threshold: 0.5 });
        counters.forEach(el => cIo.observe(el));
    } else {
        counters.forEach(animateCount);
    }

    /* ---------- 8. Testimonials prev/next ---------- */
    const track = document.getElementById('testimonialsTrack');
    const prev = document.getElementById('testPrev');
    const next = document.getElementById('testNext');
    if (track && prev && next) {
        const scrollByCard = (dir) => {
            const card = track.querySelector('.testimonial');
            if (!card) return;
            const distance = card.getBoundingClientRect().width + 24;
            // RTL: visually "next" means scrolling further. In RTL languages,
            // scrollLeft is negative going right - we use scrollBy which respects direction.
            track.scrollBy({ left: dir * distance * (document.dir === 'rtl' ? -1 : 1), behavior: reduceMotion ? 'auto' : 'smooth' });
        };
        // In RTL, the visual "previous" arrow (which points right) should scroll back.
        // Our buttons: prev shows a right-pointing arrow icon (matches RTL "back"), next shows left-pointing.
        prev.addEventListener('click', () => scrollByCard(-1));
        next.addEventListener('click', () => scrollByCard(1));
    }

    /* ---------- 9. Custom cursor (desktop only) ---------- */
    if (isFinePointer && !reduceMotion) {
        document.body.classList.add('cursor-ready');
        const dot = document.querySelector('.cursor-dot');
        const ring = document.querySelector('.cursor-ring');
        let mouseX = 0, mouseY = 0;
        let ringX = 0, ringY = 0;
        document.addEventListener('pointermove', (e) => {
            mouseX = e.clientX; mouseY = e.clientY;
            dot.style.transform = `translate(${mouseX}px, ${mouseY}px) translate(-50%, -50%)`;
        });
        const animateRing = () => {
            ringX += (mouseX - ringX) * 0.18;
            ringY += (mouseY - ringY) * 0.18;
            ring.style.transform = `translate(${ringX}px, ${ringY}px) translate(-50%, -50%)`;
            requestAnimationFrame(animateRing);
        };
        animateRing();
        document.querySelectorAll('a, button, .tilt, .gallery__item').forEach(el => {
            el.addEventListener('mouseenter', () => ring.classList.add('is-hover'));
            el.addEventListener('mouseleave', () => ring.classList.remove('is-hover'));
        });
    }

    /* ---------- 10. Hero parallax (subtle) ---------- */
    if (!reduceMotion) {
        const visual = document.querySelector('.hero__visual');
        const blobs = document.querySelectorAll('.hero__blob');
        const onParallax = () => {
            const y = window.scrollY;
            if (y > window.innerHeight) return; // only animate while hero in view
            if (visual) visual.style.transform = `translateY(${y * 0.2}px)`;
            blobs.forEach((b, i) => {
                b.style.transform = `translateY(${y * (0.05 + i * 0.04)}px)`;
            });
        };
        window.addEventListener('scroll', onParallax, { passive: true });
    }

    /* ---------- 11. To-top button ---------- */
    const toTop = document.getElementById('toTop');
    if (toTop) {
        const onScrollTop = () => {
            if (window.scrollY > window.innerHeight) toTop.classList.add('is-visible');
            else toTop.classList.remove('is-visible');
        };
        window.addEventListener('scroll', onScrollTop, { passive: true });
        toTop.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
        });
    }

    /* ---------- 12. Magnetic WhatsApp button ---------- */
    if (isFinePointer && !reduceMotion) {
        const wa = document.querySelector('.wa-float');
        if (wa) {
            wa.addEventListener('pointermove', (e) => {
                const r = wa.getBoundingClientRect();
                const x = e.clientX - (r.left + r.width / 2);
                const y = e.clientY - (r.top + r.height / 2);
                wa.style.transform = `translate(${x * 0.18}px, ${y * 0.18 - 3}px) scale(1.04)`;
            });
            wa.addEventListener('pointerleave', () => {
                wa.style.transform = '';
            });
        }
    }

    /* ---------- 13. Footer year ---------- */
    const yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    /* ---------- 14. Active nav link on scroll ---------- */
    const navLinks = document.querySelectorAll('.nav__list a, .mobile-menu a');
    const sections = ['about', 'services', 'gallery', 'process', 'testimonials', 'contact']
        .map(id => document.getElementById(id))
        .filter(Boolean);
    if ('IntersectionObserver' in window && sections.length) {
        const setActive = (id) => {
            navLinks.forEach(a => {
                const href = a.getAttribute('href');
                if (href === `#${id}`) a.classList.add('is-active');
                else a.classList.remove('is-active');
            });
        };
        const navIo = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) setActive(entry.target.id);
            });
        }, { rootMargin: '-40% 0px -55% 0px' });
        sections.forEach(s => navIo.observe(s));
    }

})();
