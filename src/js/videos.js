(() => {
    const gallery = document.querySelector("#meeting");
    const player = gallery.querySelector("#film-player");
    const video = player.querySelector("video");
    const clips = Array.from(gallery.querySelectorAll(".film-group a"));
    const caption = player.querySelector("p");
    let index = 0;

    function showClip(position) {
        index = (position + clips.length) % clips.length;
        const clip = clips[index];
        player.classList.toggle("portrait", !clip.closest(".film-wide"));
        player.querySelector("#film-title").textContent = clip.querySelector("strong").textContent;
        player.querySelector(".film-step span").textContent = (index + 1) + " / " + clips.length;
        caption.textContent = clip.dataset.description;
        video.poster = clip.querySelector("img").src;
        video.src = clip.href;
        if (!player.open) player.showModal();
        video.play().catch(error => {
            if (error.name === "NotAllowedError") caption.textContent = "Press play to start the video.";
        });
    }

    clips.forEach((clip, position) => {
        clip.setAttribute("aria-haspopup", "dialog");
        clip.addEventListener("click", event => {
            if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            showClip(position);
        });
    });

    player.querySelectorAll("[data-step]").forEach(button => {
        button.addEventListener("click", () => showClip(index + Number(button.dataset.step)));
    });
    player.querySelector("header button").addEventListener("click", () => player.close());
    player.addEventListener("click", event => {
        if (event.target !== player) return;
        const box = player.getBoundingClientRect();
        if (event.clientX < box.left || event.clientX > box.right ||
            event.clientY < box.top || event.clientY > box.bottom) player.close();
    });
    player.addEventListener("close", () => {
        video.pause();
        video.removeAttribute("src");
        video.load();
    });
    video.addEventListener("error", () => {
        if (!player.open) return;
        const link = document.createElement("a");
        link.href = clips[index].href;
        link.target = "_blank";
        link.rel = "noopener";
        link.textContent = "Open video directly ↗";
        caption.replaceChildren("Couldn’t load this video. ", link);
    });
    window.pausePortfolioVideos = () => video.pause();
    document.addEventListener("visibilitychange", () => {
        if (document.hidden) video.pause();
    });
    new MutationObserver(() => {
        if (gallery.hidden && player.open) player.close();
    }).observe(gallery, { attributes: true, attributeFilter: ["hidden"] });
})();
