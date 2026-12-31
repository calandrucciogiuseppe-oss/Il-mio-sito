document.addEventListener("DOMContentLoaded", () => {
    const currentPage = window.location.pathname.split("/").pop() || "index.html";
    const navLinks = document.querySelectorAll(".nav-links a");

    navLinks.forEach(link => {
        if (link.getAttribute("href") === currentPage) {
            link.classList.add("active");
            const parentDropdown = link.closest(".dropdown");
            if (parentDropdown) {
                parentDropdown.querySelector(".dropbtn").classList.add("active");
            }
        }
    });

    const hamburger = document.querySelector(".hamburger");
    const navMenu = document.querySelector(".nav-links");
    if (hamburger && navMenu) {
        hamburger.addEventListener("click", () => navMenu.classList.toggle("open"));
    }

    const dropdownBtns = document.querySelectorAll(".dropbtn");
    dropdownBtns.forEach(btn => {
        btn.addEventListener("click", (e) => {
            if (window.innerWidth <= 768 || btn.getAttribute("href") === "#") {
                e.preventDefault();
                const parent = btn.parentElement;
                document.querySelectorAll(".dropdown").forEach(d => {
                    if (d !== parent) d.classList.remove("open");
                });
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
        const brandWrapper = document.createElement("div");
        brandWrapper.className = "brand-group";
        logoEl.parentNode.insertBefore(brandWrapper, logoEl);
        brandWrapper.appendChild(logoEl);

        const netBadge = document.createElement("span");
        netBadge.className = "net-badge";
        brandWrapper.appendChild(netBadge);

        function aggiornaStatoRete() {
            if (navigator.onLine) {
                netBadge.textContent = "Online";
                netBadge.classList.remove("offline");
            } else {
                netBadge.textContent = "Offline";
                netBadge.classList.add("offline");
            }
        }

        aggiornaStatoRete();
        window.addEventListener("online", aggiornaStatoRete);
        window.addEventListener("offline", aggiornaStatoRete);
    }
});

if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js');
    });
}

