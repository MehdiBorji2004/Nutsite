document.addEventListener("DOMContentLoaded", () => {
    // Mobile menu
    const menuBtn = document.getElementById("menuBtn");
    const mobileMenu = document.getElementById("mobileMenu");

    if (menuBtn && mobileMenu) {
        menuBtn.addEventListener("click", () => {
            mobileMenu.classList.toggle("show");
        });
    }

    // Scroll progress (continuous page scroll)
    const progressBar = document.getElementById("progressBar");
    if (progressBar) {
        const updateProgress = () => {
            const maxScroll =
                document.documentElement.scrollHeight - window.innerHeight;
            const percent =
                maxScroll > 0 ? (window.scrollY / maxScroll) * 100 : 0;
            progressBar.style.height = `${percent}%`;
        };
        window.addEventListener("scroll", updateProgress);
        updateProgress();
    }

    // Reveal on scroll
    const revealElements = document.querySelectorAll(".reveal");
    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) entry.target.classList.add("in");
            });
        },
        { threshold: 0.14 },
    );
    revealElements.forEach((el) => observer.observe(el));

    // Hero parallax (light)
    const parallaxWrap = document.querySelector(".parallax-wrap");
    const parallaxLayers = document.querySelectorAll(".p-layer");

    if (parallaxWrap && parallaxLayers.length) {
        parallaxWrap.addEventListener("mousemove", (e) => {
            const rect = parallaxWrap.getBoundingClientRect();
            const x = (e.clientX - rect.left) / rect.width - 0.5;
            const y = (e.clientY - rect.top) / rect.height - 0.5;

            parallaxLayers.forEach((layer) => {
                const depth = Number(layer.dataset.depth || 10);
                layer.style.transform = `translate3d(${x * depth}px, ${y * depth}px, 0)`;
            });
        });

        parallaxWrap.addEventListener("mouseleave", () => {
            parallaxLayers.forEach((layer) => {
                layer.style.transform = "translate3d(0,0,0)";
            });
        });
    }

    // Magnetic buttons (subtle)
    document.querySelectorAll(".magnetic").forEach((btn) => {
        btn.addEventListener("mousemove", (e) => {
            const rect = btn.getBoundingClientRect();
            const x = e.clientX - (rect.left + rect.width / 2);
            const y = e.clientY - (rect.top + rect.height / 2);
            btn.style.transform = `translate(${x * 0.1}px, ${y * 0.16}px)`;
        });

        btn.addEventListener("mouseleave", () => {
            btn.style.transform = "translate(0,0)";
        });
    });

    // News gallery lightbox
    const lightbox = document.getElementById("newsLightbox");
    const thumbs = document.querySelectorAll(".gallery-thumb");

    if (lightbox && thumbs.length) {
        const lbImage = document.getElementById("lbImage");
        const closeBtn = lightbox.querySelector(".lb-close");
        const prevBtn = lightbox.querySelector(".lb-prev");
        const nextBtn = lightbox.querySelector(".lb-next");

        const sources = Array.from(thumbs)
            .map((t) => t.dataset.gallerySrc)
            .filter(Boolean);

        let current = 0;

        const openLightbox = (index) => {
            current = index;
            lbImage.src = sources[current];
            lightbox.classList.add("show");
            lightbox.setAttribute("aria-hidden", "false");
            document.body.style.overflow = "hidden";
        };

        const closeLightbox = () => {
            lightbox.classList.remove("show");
            lightbox.setAttribute("aria-hidden", "true");
            lbImage.src = "";
            document.body.style.overflow = "";
        };

        const showPrev = () => {
            current = (current - 1 + sources.length) % sources.length;
            lbImage.src = sources[current];
        };

        const showNext = () => {
            current = (current + 1) % sources.length;
            lbImage.src = sources[current];
        };

        thumbs.forEach((thumb, index) => {
            thumb.addEventListener("click", () => openLightbox(index));
        });

        closeBtn?.addEventListener("click", closeLightbox);
        prevBtn?.addEventListener("click", showPrev);
        nextBtn?.addEventListener("click", showNext);

        lightbox.addEventListener("click", (e) => {
            if (e.target === lightbox) closeLightbox();
        });

        document.addEventListener("keydown", (e) => {
            if (!lightbox.classList.contains("show")) return;
            if (e.key === "Escape") closeLightbox();
            if (e.key === "ArrowLeft") showPrev();
            if (e.key === "ArrowRight") showNext();
        });
    }
});
