document.addEventListener("DOMContentLoaded", () => {
    const fireworkToggle = document.getElementById("firework-toggle");
    if (fireworkToggle) {
        fireworkToggle.hidden = false;
        fireworkToggle.addEventListener("click", () => {
            const paused = document.body.classList.toggle("fireworks-paused");
            const label = paused ? "Resume fireworks" : "Pause fireworks";
            fireworkToggle.setAttribute("aria-label", label);
            fireworkToggle.title = label;
        });
    }

    const whatsappModal = document.getElementById("whatsappQrModal");
    const whatsappTriggers = document.querySelectorAll(".whatsapp-qr-trigger");
    const closeWhatsAppButtons = document.querySelectorAll(".whatsapp-qr-close");
    const whatsappQrDownloadButton = document.getElementById("downloadWhatsAppQr");

    if (whatsappModal) {
        const closeWhatsAppModal = () => {
            whatsappModal.classList.add("hidden");
            whatsappModal.classList.remove("flex");
            whatsappModal.setAttribute("aria-hidden", "true");
            document.body.classList.remove("overflow-hidden");
            window.resumePortfolioVideos?.();
        };

        const openWhatsAppModal = (event) => {
            event.preventDefault();
            window.pausePortfolioVideos?.();
            whatsappModal.classList.remove("hidden");
            whatsappModal.classList.add("flex");
            whatsappModal.setAttribute("aria-hidden", "false");
            document.body.classList.add("overflow-hidden");
        };

        whatsappTriggers.forEach((trigger) => {
            trigger.addEventListener("click", openWhatsAppModal);
        });

        closeWhatsAppButtons.forEach((button) => {
            button.addEventListener("click", closeWhatsAppModal);
        });

        whatsappModal.addEventListener("click", (event) => {
            if (event.target === whatsappModal) {
                closeWhatsAppModal();
            }
        });

        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape" && !whatsappModal.classList.contains("hidden")) {
                closeWhatsAppModal();
            }
        });
    }

    if (whatsappQrDownloadButton) {
        whatsappQrDownloadButton.addEventListener("click", async (event) => {
            event.preventDefault();

            const qrUrl = whatsappQrDownloadButton.dataset.qrUrl;
            if (!qrUrl) {
                window.location.href = whatsappQrDownloadButton.href;
                return;
            }

            try {
                const response = await fetch(qrUrl);
                const blob = await response.blob();
                const objectUrl = URL.createObjectURL(blob);
                const link = document.createElement("a");
                link.href = objectUrl;
                link.download = "jeffrey-whatsapp-qr-code.png";
                document.body.appendChild(link);
                link.click();
                link.remove();
                URL.revokeObjectURL(objectUrl);
            } catch (error) {
                window.location.href = qrUrl;
            }
        });
    }

    const resumeModal = document.getElementById("resumeModal");
    const resumeTriggers = document.querySelectorAll(".resume-modal-trigger");

    if (resumeModal) {
        resumeTriggers.forEach(trigger => {
            trigger.addEventListener("click", () => {
                window.pausePortfolioVideos?.();
                resumeModal.showModal();
            });
        });
        resumeModal.addEventListener("click", event => {
            if (event.target !== resumeModal) return;
            const box = resumeModal.getBoundingClientRect();
            if (event.clientX < box.left || event.clientX > box.right ||
                event.clientY < box.top || event.clientY > box.bottom) resumeModal.close();
        });
        resumeModal.addEventListener("close", () => window.resumePortfolioVideos?.());
    }
});
