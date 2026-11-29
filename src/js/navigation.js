(() => {
    const nav = document.getElementById("mainNav");
    const header = document.querySelector(".site-header");
    const portfolio = document.getElementById("portfolio");
    const portfolioTabList = portfolio?.querySelector("[data-portfolio-tabs]");
    const portfolioContent = portfolio?.querySelector(".portfolio-work-content");
    const portfolioTabs = Array.from(portfolioTabList?.querySelectorAll("a") ?? [])
        .map((link) => ({ link, panel: document.getElementById(link.hash.slice(1)) }))
        .filter(({ panel }) => panel);

    const selectPortfolioTab = (selected) => {
        const changed = selected.hidden;
        for (const { link, panel } of portfolioTabs) {
            const active = panel === selected;
            link.setAttribute("aria-selected", String(active));
            link.tabIndex = active ? 0 : -1;
            panel.hidden = !active;
        }
        if (changed && portfolioContent) portfolioContent.scrollTop = 0;
    };

    const portfolioPanelFor = (hash) =>
        hash.startsWith("#case-study-")
            ? portfolioTabs[0]?.panel
            : portfolioTabs.find(({ link }) => link.hash === hash)?.panel;

    if (portfolioTabs.length) {
        portfolio.classList.add("portfolio-work--interactive");
        const sidebar = window.matchMedia("(min-width: 56rem)");
        const updateOrientation = () => {
            portfolioTabList.setAttribute("aria-orientation", sidebar.matches ? "vertical" : "horizontal");
        };
        portfolioTabList.setAttribute("role", "tablist");
        portfolioTabList.setAttribute("aria-label", "Portfolio categories");
        sidebar.addEventListener("change", updateOrientation);
        updateOrientation();

        for (const { link, panel } of portfolioTabs) {
            link.setAttribute("role", "tab");
            link.setAttribute("aria-controls", panel.id);
            panel.setAttribute("role", "tabpanel");
            panel.setAttribute("aria-labelledby", link.id);
            panel.tabIndex = 0;
            panel.classList.add("show");
        }

        selectPortfolioTab(portfolioPanelFor(window.location.hash) ?? portfolioTabs[0].panel);
        window.addEventListener("hashchange", () => {
            const panel = portfolioPanelFor(window.location.hash);
            if (panel) selectPortfolioTab(panel);
        });

        portfolioTabList.addEventListener("keydown", (event) => {
            const index = portfolioTabs.findIndex(({ link }) => link === event.target);
            if (index < 0) return;
            const previous = sidebar.matches ? "ArrowUp" : "ArrowLeft";
            const next = sidebar.matches ? "ArrowDown" : "ArrowRight";
            const count = portfolioTabs.length;
            let targetIndex;

            if (event.key === previous) targetIndex = (index + count - 1) % count;
            else if (event.key === next) targetIndex = (index + 1) % count;
            else if (event.key === "Home") targetIndex = 0;
            else if (event.key === "End") targetIndex = count - 1;
            else if (event.key === " ") targetIndex = index;
            else return;

            event.preventDefault();
            const { link, panel } = portfolioTabs[targetIndex];
            selectPortfolioTab(panel);
            link.focus();
        });
    }

    if (header) {
        let wasScrolled;
        const updateHeaderState = () => {
            const isScrolled = window.scrollY > 12;
            if (isScrolled === wasScrolled) return;
            wasScrolled = isScrolled;
            header.classList.toggle("is-scrolled", isScrolled);
        };

        updateHeaderState();
        window.addEventListener("scroll", updateHeaderState, { passive: true });
    }

    const sectionLinks = Array.from(document.querySelectorAll(
        '#mainNav a[href^="#"], #mobileMenu a[href^="#"]'
    ));
    const navigationSections = sectionLinks
        .map((link) => document.getElementById(link.getAttribute("href").slice(1)))
        .filter((section, index, sections) => section && sections.indexOf(section) === index);

    const setActiveNavigationSection = (sectionId) => {
        sectionLinks.forEach((link) => {
            const isActive = link.getAttribute("href") === `#${sectionId}`;
            link.classList.toggle("is-active", isActive);
            if (isActive) link.setAttribute("aria-current", "location");
            else link.removeAttribute("aria-current");
        });
    };

    if (navigationSections.length && "IntersectionObserver" in window) {
        const sectionObserver = new IntersectionObserver((entries) => {
            const visibleSections = entries
                .filter((entry) => entry.isIntersecting)
                .sort((first, second) => first.boundingClientRect.top - second.boundingClientRect.top);
            if (visibleSections[0]) setActiveNavigationSection(visibleSections[0].target.id);
        }, { rootMargin: "-22% 0px -68% 0px", threshold: 0 });

        navigationSections.forEach((section) => sectionObserver.observe(section));
        const initialSection = navigationSections.find((section) =>
            section.getBoundingClientRect().top <= window.innerHeight * 0.4 &&
            section.getBoundingClientRect().bottom > window.innerHeight * 0.2
        );
        setActiveNavigationSection(initialSection?.id || navigationSections[0].id);
    } else {
        const updateActiveNavigationSection = () => {
            const marker = window.innerHeight * 0.35;
            const currentSections = navigationSections
                .filter((section) => section.getBoundingClientRect().top <= marker);
            const current = currentSections[currentSections.length - 1];
            setActiveNavigationSection(current?.id || navigationSections[0]?.id);
        };
        updateActiveNavigationSection();
        window.addEventListener("scroll", updateActiveNavigationSection, { passive: true });
    }

    const clearSectionHash = () => {
        const hash = window.location.hash;
        // Preserve shareable case-study links, which have their own dialog routing.
        if (!hash || hash.startsWith("#case-study-")) return;
        if (hash !== "#" && !document.getElementById(hash.slice(1))) return;
        const cleanUrl = new URL(window.location.href);
        cleanUrl.hash = "";
        history.replaceState(history.state, "", cleanUrl.href);
    };

    // Let the browser reach an incoming anchor before cleaning the address.
    if (document.readyState === "complete") clearSectionHash();
    else window.addEventListener("load", clearSectionHash, { once: true });
    window.addEventListener("hashchange", clearSectionHash);

    document.addEventListener("click", (event) => {
        const link = event.target.closest('a[href^="#"]');

        if (
            !link || event.defaultPrevented || event.button !== 0 || event.metaKey ||
            event.ctrlKey || event.shiftKey || event.altKey
        ) {
            return;
        }

        const targetId = link.getAttribute("href");
        // Dialog links are handled exclusively by case-studies.js.
        if (targetId?.startsWith("#case-study-")) return;
        const panel = portfolioPanelFor(targetId || "");
        const target = panel ? portfolio : targetId && targetId !== "#"
            ? document.getElementById(targetId.slice(1))
            : null;

        if (!target) {
            return;
        }

        event.preventDefault();

        if (panel) selectPortfolioTab(panel);
        target.classList.add("show");
        const targetTop = targetId === "#home"
            ? 0
            : Math.max(
                0,
                target.getBoundingClientRect().top + window.scrollY -
                (header ? header.offsetHeight : (nav ? nav.offsetHeight : 0))
            );

        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            window.scrollTo({ top: targetTop, behavior: "auto" });
        } else {
            window.scrollTo({ top: targetTop, behavior: "smooth" });
        }

        clearSectionHash();
    });
})();
