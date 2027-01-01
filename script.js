document.addEventListener("DOMContentLoaded", () => {
    const currentPage = window.location.pathname.split("/").pop() || "index.html";
    document.querySelectorAll(".nav-links a").forEach(link => {
        if (link.getAttribute("href") === currentPage) {
            link.classList.add("active");
            const dd = link.closest(".dropdown");
            if (dd) dd.querySelector(".dropbtn").classList.add("active");
        }
    });

    const hamburger = document.querySelector(".hamburger");
    const navMenu = document.querySelector(".nav-links");
    if (hamburger && navMenu) {
        hamburger.addEventListener("click", () => navMenu.classList.toggle("open"));
    }

    document.querySelectorAll(".dropbtn").forEach(btn => {
        btn.addEventListener("click", (e) => {
            if (window.innerWidth <= 768 || btn.getAttribute("href") === "#") {
                e.preventDefault();
                const parent = btn.parentElement;
                document.querySelectorAll(".dropdown").forEach(d => { if (d !== parent) d.classList.remove("open"); });
                parent.classList.toggle("open");
            }
        });
    });

    const contactForm = document.getElementById("contactForm");
    if (contactForm) {
        contactForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const nome = document.getElementById("nome").value.trim();
            const msgBox = document.getElementById("formFeedback");
            if (msgBox) {
                msgBox.textContent = `Grazie ${nome}! Il tuo messaggio è stato inviato.`;
                msgBox.style.display = "block";
            }
            contactForm.reset();
        });
    }

    const logoEl = document.querySelector(".navbar .logo");
    if (logoEl) {
        const wrap = document.createElement("div");
        wrap.className = "brand-group";
        logoEl.parentNode.insertBefore(wrap, logoEl);
        wrap.appendChild(logoEl);
        const badge = document.createElement("span");
        badge.className = "net-badge";
        wrap.appendChild(badge);
        const updateNet = () => {
            badge.textContent = navigator.onLine ? "Online" : "Offline";
            badge.classList.toggle("offline", !navigator.onLine);
        };
        updateNet();
        window.addEventListener("online", updateNet);
        window.addEventListener("offline", updateNet);
    }
});

if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js'));
}
