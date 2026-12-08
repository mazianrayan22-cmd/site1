
(function () {
    "use strict";
    var root = document.documentElement;
    var $ = function (s, c) { return (c || document).querySelector(s); };
    var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

    
    var themeBtn = $("#theme-toggle");
    function currentTheme() {
        var t = root.getAttribute("data-theme");
        if (t) return t;
        return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    }
    function updateThemeBtn() {
        if (!themeBtn) return;
        var dark = currentTheme() === "dark";
        themeBtn.setAttribute("aria-pressed", dark ? "true" : "false");
        themeBtn.setAttribute("aria-label", dark ? "Passer au thème clair" : "Passer au thème sombre");
        themeBtn.title = dark ? "Thème clair" : "Thème sombre";
    }
    if (themeBtn) {
        themeBtn.addEventListener("click", function () {
            var next = currentTheme() === "dark" ? "light" : "dark";
            root.setAttribute("data-theme", next);
            try { localStorage.setItem("theme", next); } catch (e) {}
            updateThemeBtn();
        });
        updateThemeBtn();
    }

    
    var burger = $("#burger");
    var links = $("#nav-links");
    if (burger && links) {
        burger.addEventListener("click", function () {
            var open = links.classList.toggle("open");
            burger.setAttribute("aria-expanded", open ? "true" : "false");
        });
    }
    var dd = $(".nav-dropdown");
    var ddBtn = dd && $(".nav-btn", dd);
    if (dd && ddBtn) {
        ddBtn.addEventListener("click", function (e) {
            e.stopPropagation();
            var open = dd.classList.toggle("open");
            ddBtn.setAttribute("aria-expanded", open ? "true" : "false");
        });
        document.addEventListener("click", function (e) {
            if (!dd.contains(e.target)) { dd.classList.remove("open"); ddBtn.setAttribute("aria-expanded", "false"); }
        });
        document.addEventListener("keydown", function (e) {
            if (e.key === "Escape") { dd.classList.remove("open"); ddBtn.setAttribute("aria-expanded", "false"); }
        });
    }

    
    var bar = $(".progress");
    var topBtn = $(".to-top");
    function onScroll() {
        var h = document.documentElement;
        var max = h.scrollHeight - h.clientHeight;
        if (bar) bar.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + "%";
        if (topBtn) topBtn.classList.toggle("show", h.scrollTop > 500);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    if (topBtn) topBtn.addEventListener("click", function () { window.scrollTo({ top: 0 }); });

    
    var reveals = $$(".reveal");
    if ("IntersectionObserver" in window) {
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (en) {
                if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
            });
        }, { rootMargin: "0px 0px -8% 0px" });
        reveals.forEach(function (el) { io.observe(el); });
    } else {
        reveals.forEach(function (el) { el.classList.add("in"); });
    }

    
    var tocLinks = $$(".toc a");
    if (tocLinks.length && "IntersectionObserver" in window) {
        var map = {};
        tocLinks.forEach(function (a) { map[a.getAttribute("href").slice(1)] = a; });
        var spy = new IntersectionObserver(function (entries) {
            entries.forEach(function (en) {
                if (en.isIntersecting) {
                    tocLinks.forEach(function (a) { a.classList.remove("on"); });
                    var a = map[en.target.id];
                    if (a) a.classList.add("on");
                }
            });
        }, { rootMargin: "-20% 0px -70% 0px" });
        Object.keys(map).forEach(function (id) { var t = document.getElementById(id); if (t) spy.observe(t); });
    }

    
    var search = $("#recherche-modules");
    if (search) {
        var cards = $$(".modules .module");
        var none = $(".aucun-resultat");
        var norm = function (s) { return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); };
        search.addEventListener("input", function () {
            var q = norm(search.value.trim());
            var shown = 0;
            cards.forEach(function (c) {
                var ok = !q || norm(c.textContent + " " + (c.getAttribute("data-mots") || "")).indexOf(q) !== -1;
                c.style.display = ok ? "" : "none";
                if (ok) shown++;
            });
            if (none) none.style.display = shown ? "none" : "block";
        });
    }

    
    var zoomLinks = $$(".illustrations a");
    if (zoomLinks.length && typeof HTMLDialogElement !== "undefined") {
        var dlg = document.createElement("dialog");
        dlg.className = "lightbox";
        dlg.setAttribute("aria-label", "Image agrandie");
        dlg.innerHTML = '<button class="lightbox-close" aria-label="Fermer">×</button>' +
            '<figure class="lightbox-fig"><img alt="" /><figcaption></figcaption></figure>';
        document.body.appendChild(dlg);
        var big = $("img", dlg), cap = $("figcaption", dlg);
        zoomLinks.forEach(function (a) {
            a.addEventListener("click", function (e) {
                e.preventDefault();
                var img = $("img", a), fig = a.closest("figure"), fc = fig && $("figcaption", fig);
                big.src = a.getAttribute("href");
                big.alt = img ? img.alt : "";
                cap.textContent = fc ? fc.textContent : "";
                dlg.showModal();
            });
        });
        $(".lightbox-close", dlg).addEventListener("click", function () { dlg.close(); });
        dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
    }
})();
