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
    let activeMedia = null;

    const openPreview = (trigger, media, heading, isVideo = false) => {
        if (dialog.open || !media) return;
        activeTrigger = trigger;
        activeMedia = media;
        title.textContent = heading || "Project preview";
        content.replaceChildren(media);

        if (isVideo) {
            window.pausePortfolioVideos?.();
            media.controls = true;
            media.autoplay = true;
            media.loop = false;
            media.muted = true;
            media.volume = 0;
            media.preload = "metadata";
            media.playsInline = true;
        }

        dialog.showModal();
        if (isVideo) {
            const playResult = media.play();
            if (playResult && typeof playResult.catch === "function") {
                playResult.catch(() => {
                    media.controls = true;
                });
            }
        }
    };

    const openImagePreview = (card) => {
        const image = card.querySelector(".ux-work-image");
        if (!image) return;

        const preview = new Image();
        preview.src = image.currentSrc || image.src;
        preview.alt = image.alt;
        preview.decoding = "async";
        const heading = card.querySelector("h4")?.textContent?.trim() || image.alt;
        openPreview(card, preview, heading);
    };

    const openVideoPreview = (card) => {
        const sourceVideo = card.querySelector("video");
        if (!sourceVideo) return;

        const preview = sourceVideo.cloneNode(true);
        preview.removeAttribute("autoplay");
        preview.preload = "metadata";
        const heading = card.querySelector("h4")?.textContent?.trim() || "Video preview";
        openPreview(card, preview, heading, true);
    };

    document.querySelectorAll("#project-panel-website .ux-work-card").forEach((card) => {
        card.tabIndex = 0;
        card.setAttribute("role", "button");
        card.setAttribute("aria-haspopup", "dialog");
        card.setAttribute("aria-controls", dialog.id);
        card.setAttribute("aria-label", `View ${card.querySelector("h4")?.textContent?.trim() || "project"} image`);
    });

    document.querySelectorAll("#meeting .video-carousel-card, #meeting .project-marquee-card").forEach((card) => {
        card.tabIndex = 0;
        card.setAttribute("aria-haspopup", "dialog");
        card.setAttribute("aria-controls", dialog.id);
    });

    document.addEventListener("click", (event) => {
        const imageCard = event.target.closest("#project-panel-website .ux-work-card");
        if (imageCard) {
            event.preventDefault();
            openImagePreview(imageCard);
            return;
        }

        const videoCard = event.target.closest("#meeting .video-carousel-card, #meeting .project-marquee-card");
        if (!videoCard || event.target.closest("button")) return;

        event.preventDefault();
        event.stopPropagation();
        openVideoPreview(videoCard);
    }, true);

    document.addEventListener("keydown", (event) => {
        if (dialog.open || !["Enter", " "].includes(event.key)) return;
        const imageCard = event.target.closest?.("#project-panel-website .ux-work-card");
        if (imageCard) {
            event.preventDefault();
            openImagePreview(imageCard);
            return;
        }

        const videoCard = event.target.closest?.("#meeting .video-carousel-card, #meeting .project-marquee-card");
        if (videoCard && event.target === videoCard) {
            event.preventDefault();
            openVideoPreview(videoCard);
        }
    });

    closeButton.addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", (event) => {
        if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener("close", () => {
        if (activeMedia instanceof HTMLVideoElement) activeMedia.pause();
        content.replaceChildren();
        activeMedia = null;
        window.resumePortfolioVideos?.();
        activeTrigger?.focus({ preventScroll: true });
        activeTrigger = null;
    });
})();
