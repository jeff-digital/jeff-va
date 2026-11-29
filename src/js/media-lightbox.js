(() => {
    const dialog = document.createElement("dialog");
    dialog.className = "portfolio-media-lightbox";
    dialog.id = "portfolioMediaLightbox";
    dialog.setAttribute("aria-labelledby", "portfolioMediaLightboxTitle");

    const panel = document.createElement("div");
    panel.className = "portfolio-media-lightbox-panel";

    const header = document.createElement("header");
    header.className = "portfolio-media-lightbox-header";

    const title = document.createElement("h2");
    title.id = "portfolioMediaLightboxTitle";

    const closeButton = document.createElement("button");
    closeButton.className = "portfolio-media-lightbox-close";
    closeButton.type = "button";
    closeButton.setAttribute("aria-label", "Close preview");
    closeButton.textContent = "Close";

    const content = document.createElement("div");
    content.className = "portfolio-media-lightbox-content";
    header.append(title, closeButton);
    panel.append(header, content);
    dialog.append(panel);
    document.body.append(dialog);

    let activeTrigger = null;

    const openImagePreview = (card) => {
        const image = card.querySelector(".ux-work-image");
        if (dialog.open || !image) return;

        const preview = new Image();
        preview.src = image.currentSrc || image.src;
        preview.alt = image.alt;
        preview.decoding = "async";
        activeTrigger = card;
        title.textContent = card.querySelector("h4")?.textContent?.trim() || image.alt || "Project preview";
        content.replaceChildren(preview);
        dialog.showModal();
    };

    document.querySelectorAll("#project-panel-website .ux-work-card").forEach((card) => {
        card.tabIndex = 0;
        card.setAttribute("role", "button");
        card.setAttribute("aria-haspopup", "dialog");
        card.setAttribute("aria-controls", dialog.id);
        card.setAttribute("aria-label", `View ${card.querySelector("h4")?.textContent?.trim() || "project"} image`);
    });

    document.addEventListener("click", (event) => {
        const imageCard = event.target.closest("#project-panel-website .ux-work-card");
        if (!imageCard) return;
        event.preventDefault();
        openImagePreview(imageCard);
    }, true);

    document.addEventListener("keydown", (event) => {
        if (dialog.open || !["Enter", " "].includes(event.key)) return;
        const imageCard = event.target.closest?.("#project-panel-website .ux-work-card");
        if (!imageCard) return;
        event.preventDefault();
        openImagePreview(imageCard);
    });

    closeButton.addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", (event) => {
        if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener("close", () => {
        content.replaceChildren();
        window.resumePortfolioVideos?.();
        activeTrigger?.focus({ preventScroll: true });
        activeTrigger = null;
    });
})();
