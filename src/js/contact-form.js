document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("contactForm");
    const submitButton = document.getElementById("contactSubmit");
    const status = document.getElementById("contactFormStatus");
    const successModal = document.getElementById("contactSuccessModal");
    const closeModalButton = document.getElementById("contactSuccessClose");
    const purposeSelect = document.getElementById("contactPurpose");
    const otherPurposeField = document.getElementById("contactOtherPurposeField");
    const otherPurposeInput = document.getElementById("contactOtherPurpose");

    if (!form || !submitButton || !status || !successModal || !closeModalButton || !purposeSelect || !otherPurposeField || !otherPurposeInput) return;

    // Leave native validation enabled if JavaScript is unavailable.
    form.noValidate = true;
    const fields = Array.from(form.querySelectorAll("[required], #contactOtherPurpose"));
    const hints = {
        contactName: "Enter your name.",
        contactEmail: "Enter a valid email address.",
        contactPurpose: "Choose a topic.",
        contactOtherPurpose: "Add a topic.",
        contactMessage: "Write a short message."
    };
    function validate(field) {
        const invalid = field.required && (!field.value.trim() || !field.validity.valid);
        const id = field.id + "Error";
        let hint = document.getElementById(id);
        if (invalid) {
            if (!hint) {
                hint = document.createElement("span");
                hint.id = id;
                hint.className = "field-error";
                hint.textContent = hints[field.id];
                field.after(hint);
            }
            field.setAttribute("aria-invalid", "true");
            field.setAttribute("aria-describedby", id);
        } else {
            hint?.remove();
            field.removeAttribute("aria-invalid");
            field.removeAttribute("aria-describedby");
        }
        return !invalid;
    }
    fields.forEach(field => field.addEventListener("input", () => {
        if (field.hasAttribute("aria-invalid")) validate(field);
    }));

    const syncOtherPurposeField = () => {
        const isOtherSelected = purposeSelect.value === "Other";
        otherPurposeField.classList.toggle("hidden", !isOtherSelected);
        otherPurposeInput.required = isOtherSelected;

        if (!isOtherSelected) {
            otherPurposeInput.value = "";
            validate(otherPurposeInput);
        }
    };

    purposeSelect.addEventListener("change", syncOtherPurposeField);
    syncOtherPurposeField();

    const closeSuccessModal = () => {
        successModal.classList.add("hidden");
        successModal.classList.remove("flex");
        successModal.setAttribute("aria-hidden", "true");
        document.body.classList.remove("overflow-hidden");
        window.resumePortfolioVideos?.();
        submitButton.focus();
    };

    const openSuccessModal = () => {
        window.pausePortfolioVideos?.();
        successModal.classList.remove("hidden");
        successModal.classList.add("flex");
        successModal.setAttribute("aria-hidden", "false");
        document.body.classList.add("overflow-hidden");
        closeModalButton.focus();
    };

    closeModalButton.addEventListener("click", closeSuccessModal);

    successModal.addEventListener("click", (event) => {
        if (event.target === successModal) closeSuccessModal();
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && !successModal.classList.contains("hidden")) {
            closeSuccessModal();
        }
    });

    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        if (submitButton.disabled) return;
        status.textContent = "";
        const errors = fields.filter(field => !validate(field));
        if (errors.length) {
            errors[0].focus();
            return;
        }
        submitButton.disabled = true;
        submitButton.textContent = "Sending...";
        status.textContent = "";

        try {
            const response = await fetch("https://formsubmit.co/ajax/almocerajeffreys@gmail.com", {
                method: "POST",
                body: new FormData(form),
                headers: { Accept: "application/json" }
            });
            const result = await response.json().catch(() => ({}));
            const submissionSucceeded = result.success === true || result.success === "true";

            if (!response.ok || !submissionSucceeded) {
                status.textContent = "Your message could not be sent. Please try again later.";
                return;
            }

            form.reset();
            syncOtherPurposeField();
            status.textContent = "";
            openSuccessModal();
        } catch {
            status.textContent = "Sorry, your message could not be sent. Please try again later.";
        } finally {
            submitButton.disabled = false;
            submitButton.textContent = "Send message";
        }
    });
});