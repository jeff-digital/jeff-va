(() => {
    const dialog = document.querySelector("#certificateLightbox");
    const grid = document.querySelector("#certificateGrid");
    const filters = document.querySelectorAll("[data-certificate-filter]");
    const image = dialog.querySelector("img");
    const verify = dialog.querySelector("#certificateVerifyLink");

    filters.forEach(button => button.addEventListener("click", () => {
        const category = button.dataset.certificateFilter;
        filters.forEach(filter => {
            filter.classList.toggle("is-active", filter === button);
            filter.setAttribute("aria-pressed", String(filter === button));
        });
        for (const card of grid.children) {
            card.hidden = category !== "all" && card.dataset.category !== category;
        }
    }));

    grid.addEventListener("click", event => {
        const link = event.target.closest("[data-preview]");
        if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        const [issuer, date] = link.querySelector("small").textContent.split(" · ");
        const category = link.parentElement.dataset.category;
        const filter = Array.from(filters).find(item => item.dataset.certificateFilter === category);
        image.src = link.dataset.preview;
        image.alt = link.querySelector("img").alt;
        dialog.querySelector("#certificateLightboxCategory").textContent = filter.textContent;
        dialog.querySelector("#certificateLightboxTitle").textContent = link.querySelector("h3").textContent;
        dialog.querySelector("#certificateLightboxIssuer").textContent = issuer;
        dialog.querySelector("#certificateLightboxDate").textContent = date;
        verify.href = link.href;
        verify.textContent = link.origin === location.origin ? "Open original ↗" : "Verify credential ↗";
        window.pausePortfolioVideos?.();
        dialog.showModal();
    });
    dialog.querySelector(".certificate-lightbox-close").addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", event => {
        if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener("close", () => {
        image.removeAttribute("src");
        window.resumePortfolioVideos?.();
    });
})();
