// Hard safety net for .reveal-on-scroll cards: CSS defaults them to opacity:0 and
// only the IntersectionObserver logic below ever adds .visible. If that logic never
// runs for a given element (a thrown error elsewhere in the main handler, an observer
// edge case, a slow/odd viewport), the card stays permanently invisible -- "greyed
// out" with no way to recover. This listener is registered independently of the main
// DOMContentLoaded handler below, so it still fires even if that one throws partway
// through, and force-reveals anything still hidden a couple seconds after load.
window.addEventListener('load', () => {
    setTimeout(() => {
        document.querySelectorAll('.reveal-on-scroll:not(.visible)').forEach(el => {
            el.classList.add('visible');
        });
    }, 1500);
});

document.addEventListener('DOMContentLoaded', () => {
    console.log("DOM Content Loaded: Initializing scripts...");

    /* ============================================================
       NAV + PROGRESS + MOBILE MENU
       ============================================================ */
    const navbar = document.querySelector('.navbar');
    const progressBar = document.getElementById('navProgress');
    const menuToggle = document.getElementById('mobile-menu');
    const navLinks = document.getElementById('nav-links');

    window.addEventListener('scroll', () => {
        if (navbar && window.scrollY > 20) navbar.classList.add('scrolled');
        else if (navbar) navbar.classList.remove('scrolled');

        const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
        const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const scrolled = (winScroll / height) * 100;
        if (progressBar) progressBar.style.width = scrolled + "%";
    });

    if (menuToggle && navLinks) {
        menuToggle.addEventListener('click', () => {
            menuToggle.classList.toggle('open');
            navLinks.classList.toggle('open');
        });
        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                menuToggle.classList.remove('open');
                navLinks.classList.remove('open');
            });
        });
    }

    /* ============================================================
       SCROLL REVEAL
       ============================================================ */
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.08, rootMargin: '0px 0px -50px 0px' });
    document.querySelectorAll('.reveal-on-scroll').forEach(el => revealObserver.observe(el));

    setTimeout(() => {
        document.querySelectorAll('.reveal-on-scroll').forEach(el => {
            const rect = el.getBoundingClientRect();
            if (rect.top < window.innerHeight) el.classList.add('visible');
        });
    }, 100);

    /* ============================================================
       COUNTER ANIMATIONS
       ============================================================ */
    function animateCounter(el, target, decimals, prefix, suffix, duration = 1800) {
        const start = performance.now();
        function step(now) {
            const t = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - t, 3);
            const v = target * eased;
            let formatted;
            if (decimals === 0) formatted = Math.floor(v).toString();
            else if (decimals === 4) formatted = v.toFixed(4);
            else formatted = v.toFixed(decimals);
            el.textContent = (prefix || '') + formatted + (suffix || '');
            if (t < 1) requestAnimationFrame(step);
            else el.textContent = (prefix || '') + target.toFixed(decimals) + (suffix || '');
        }
        requestAnimationFrame(step);
    }

    const counterObserver = new IntersectionObserver((entries) => {
        entries.forEach(e => {
            if (e.isIntersecting) {
                const c = e.target;
                const target = parseFloat(c.dataset.target);
                const decimals = parseInt(c.dataset.decimals || '0');
                const prefix = c.dataset.prefix || '';
                const suffix = c.dataset.suffix || '';
                animateCounter(c, target, decimals, prefix, suffix);
                counterObserver.unobserve(c);
            }
        });
    }, { threshold: 0.3 });
    document.querySelectorAll('.counter').forEach(el => counterObserver.observe(el));

    /* ============================================================
       TYPEWRITER
       ============================================================ */
    const typewriter = document.getElementById('typewriter');
    if (typewriter) {
        const phrases = ['Quantitative Researcher', 'ML Systems Builder', 'Options Strategist', 'NUS Philosophy Graduate'];
        let i = 0, j = 0, currentPhrase = [], isDeleting = false, isEnd = false;
        function loop() {
            isEnd = false;
            if (i < phrases.length) {
                if (!isDeleting && j <= phrases[i].length) {
                    currentPhrase.push(phrases[i][j]); j++;
                    typewriter.innerHTML = currentPhrase.join('') + '<span style="color: var(--accent);">|</span>';
                }
                if (isDeleting && j <= phrases[i].length) {
                    currentPhrase.pop(); j--;
                    typewriter.innerHTML = currentPhrase.join('') + '<span style="color: var(--accent);">|</span>';
                }
                if (j === phrases[i].length) { isEnd = true; isDeleting = true; }
                if (isDeleting && j === 0) { currentPhrase = []; isDeleting = false; i++; if (i === phrases.length) i = 0; }
            }
            const time = isEnd ? 2000 : isDeleting ? 50 : 150;
            setTimeout(loop, time);
        }
        loop();
    }
});
