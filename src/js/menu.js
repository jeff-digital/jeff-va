const menuToggle = document.querySelector("#menuToggle");
const links = document.querySelector("#links");
function setMenu(open) {
    menuToggle.setAttribute("aria-expanded", String(open));
    links.classList.toggle("expanded", open);
}
menuToggle.addEventListener("click", () => setMenu(!links.classList.contains("expanded")));
document.addEventListener("click", event => {
    if (!menuToggle.contains(event.target)) setMenu(false);
});
document.addEventListener("keydown", event => {
    if (event.key === "Escape" && links.classList.contains("expanded")) {
        setMenu(false);
        menuToggle.focus();
    }
});
