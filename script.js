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

// Gestione pulsante "Installa App" nella barra superiore
let deferredInstallPrompt = null;

window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
});

window.addEventListener("DOMContentLoaded", () => {
    const brandGroup = document.querySelector(".brand-group");
    const isStandalone = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;

    if (!brandGroup || isStandalone) return;

    const installBtn = document.createElement("button");
    installBtn.type = "button";
    installBtn.className = "install-app-btn";
    installBtn.textContent = "📲 Installa App";
    installBtn.style.display = "inline-flex";

    installBtn.addEventListener("click", async () => {
        if (deferredInstallPrompt) {
            deferredInstallPrompt.prompt();
            const choice = await deferredInstallPrompt.userChoice;
            if (choice.outcome === "accepted") {
                installBtn.style.display = "none";
            }
            deferredInstallPrompt = null;
        } else {
            const isIOS = /iphone|ipad|ipod/i.test(window.navigator.userAgent);
            if (isIOS) {
                alert("Per installare l'app su iPhone/iPad:\n1. Tocca il tasto Condividi in basso (quadrato con freccia verso l'alto)\n2. Scorri e seleziona 'Aggiungi a schermata Home'");
            } else {
                alert("Per installare l'app:\n1. Assicurati di aver aperto il sito tramite link HTTPS (GitHub Pages)\n2. Tocca i tre puntini (⋮) in alto a destra nel browser\n3. Seleziona 'Installa app' o 'Aggiungi a schermata Home'");
            }
        }
    });

    window.addEventListener("appinstalled", () => {
        installBtn.style.display = "none";
        deferredInstallPrompt = null;
    });

    brandGroup.appendChild(installBtn);
});
