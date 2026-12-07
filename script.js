/* Portfolio template interactions */
(function () {
"use strict";
var root = document.documentElement;
var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
var $ = function (sel) { return document.querySelector(sel); };
var $$ = function (sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); };

/* Theme: remember the choice, fall back to the system preference */
var themeBtn = $("#themeToggle");
var themeIcon = $("#themeIcon");
var stored = null;
try { stored = localStorage.getItem("theme"); } catch (e) { stored = null; }
var prefersLight = window.matchMedia("(prefers-color-scheme: light)").matches;
setTheme(stored || (prefersLight ? "light" : "dark"));

function setTheme(mode) {
root.setAttribute("data-theme", mode);
if (themeIcon) { themeIcon.textContent = mode === "dark" ? "Dark" : "Light"; }
try { localStorage.setItem("theme", mode); } catch (e) {}
}
if (themeBtn) {
themeBtn.addEventListener("click", function () {
setTheme(root.getAttribute("data-theme") === "dark" ? "light" : "dark");
});
}

/* Mobile navigation */
var menuBtn = $("#menuBtn");
var navLinks = $("#navLinks");
if (menuBtn && navLinks) {
menuBtn.addEventListener("click", function () {
var open = navLinks.classList.toggle("is-open");
menuBtn.classList.toggle("is-open", open);
menuBtn.setAttribute("aria-expanded", String(open));
menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
});
navLinks.addEventListener("click", function (ev) {
if (ev.target.tagName === "A") {
navLinks.classList.remove("is-open");
menuBtn.classList.remove("is-open");
menuBtn.setAttribute("aria-expanded", "false");
}
});
}

/* Typewriter headline */
var typed = $("#typed");
var words = ["design systems.", "fast web apps.", "accessible UI.", "things people enjoy."];
if (typed) {
if (reduced) {
typed.textContent = words[0];
} else {
var w = 0, c = 0, deleting = false;
(function tick() {
var word = words[w];
c = deleting ? c - 1 : c + 1;
typed.textContent = word.slice(0, c);
var delay = deleting ? 45 : 95;
if (!deleting && c === word.length) { deleting = true; delay = 1600; }
else if (deleting && c === 0) { deleting = false; w = (w + 1) % words.length; delay = 320; }
window.setTimeout(tick, delay);
})();
}
}

/* Reveal on scroll, animated counters and skill bars */
var observer = null;
if ("IntersectionObserver" in window) {
observer = new IntersectionObserver(function (entries) {
entries.forEach(function (entry) {
if (!entry.isIntersecting) { return; }
entry.target.classList.add("visible");
observer.unobserve(entry.target);
});
}, { threshold: 0.15, rootMargin: "0px 0px -40px" });
$$(".reveal").forEach(function (el) { observer.observe(el); });
} else {
$$(".reveal").forEach(function (el) { el.classList.add("visible"); });
}

function countUp(el) {
var target = Number(el.getAttribute("data-target")) || 0;
if (reduced) { el.textContent = String(target); return; }
var start = performance.now();
(function frame(now) {
var p = Math.min((now - start) / 1400, 1);
var eased = 1 - Math.pow(1 - p, 3);
el.textContent = String(Math.round(target * eased));
if (p < 1) { requestAnimationFrame(frame); }
})(start);
}

var statsBox = $(".stats");
if (statsBox && "IntersectionObserver" in window) {
var statsObs = new IntersectionObserver(function (entries, obs) {
if (entries[0].isIntersecting) {
$$(".count").forEach(countUp);
obs.disconnect();
}
}, { threshold: 0.4 });
statsObs.observe(statsBox);
} else {
$$(".count").forEach(countUp);
}

$$(".bar i").forEach(function (fill) {
var level = fill.getAttribute("data-level") + "%";
if (!("IntersectionObserver" in window) || reduced) { fill.style.width = level; return; }
var obs = new IntersectionObserver(function (entries, o) {
if (entries[0].isIntersecting) { fill.style.width = level; o.disconnect(); }
}, { threshold: 0.5 });
obs.observe(fill);
});

/* Project filtering */
var filterBtns = $$(".chip-btn");
var projects = $$(".project");
var emptyState = $("#emptyState");
filterBtns.forEach(function (btn) {
btn.addEventListener("click", function () {
filterBtns.forEach(function (b) { b.classList.remove("is-active"); });
btn.classList.add("is-active");
var key = btn.getAttribute("data-filter");
var shown = 0;
projects.forEach(function (card) {
var tags = (card.getAttribute("data-tags") || "").split(" ");
var match = key === "all" || tags.indexOf(key) !== -1;
card.classList.toggle("is-hidden", !match);
if (match) { shown++; }
});
if (emptyState) { emptyState.hidden = shown !== 0; }
});
});

/* Scroll progress, sticky nav, active link and back to top */
var progress = $("#progress");
var nav = $("#siteNav");
var toTop = $("#toTop");
var sections = $$("main section[id]");
var links = $$(".nav-links a");
var ticking = false;

function onScroll() {
var top = window.scrollY || window.pageYOffset;
var height = document.body.scrollHeight - window.innerHeight;
if (progress) { progress.style.width = (height > 0 ? (top / height) * 100 : 0) + "%"; }
if (nav) { nav.classList.toggle("is-stuck", top > 8); }
if (toTop) { toTop.classList.toggle("show", top > 500); }
var current = "";
sections.forEach(function (sec) {
if (top >= sec.offsetTop - 120) { current = sec.id; }
});
links.forEach(function (link) {
link.classList.toggle("is-active", link.getAttribute("href") === "#" + current);
});
ticking = false;
}
window.addEventListener("scroll", function () {
if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
}, { passive: true });
onScroll();

if (toTop) {
toTop.addEventListener("click", function () {
window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
});
}

/* Pointer spotlight, disabled for touch and reduced motion */
var spotlight = $("#spotlight");
if (spotlight && !reduced && window.matchMedia("(pointer: fine)").matches) {
window.addEventListener("pointermove", function (ev) {
spotlight.style.left = ev.clientX + "px";
spotlight.style.top = ev.clientY + "px";
});
} else if (spotlight) {
spotlight.style.display = "none";
}

/* Contact form validation, front-end only */
var form = $("#contactForm");
var note = $("#formNote");
if (form) {
form.addEventListener("submit", function (ev) {
ev.preventDefault();
var ok = true;
var checks = [
{ id: "name", test: function (v) { return v.length > 1; }, msg: "Please tell me your name." },
{ id: "email", test: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v); }, msg: "Please enter a valid email address." },
{ id: "message", test: function (v) { return v.length > 9; }, msg: "A little more detail would help." }
];
checks.forEach(function (check) {
var input = document.getElementById(check.id);
var error = document.querySelector('.error[data-for="' + check.id + '"]');
var valid = check.test(input.value.trim());
input.parentNode.classList.toggle("invalid", !valid);
input.setAttribute("aria-invalid", String(!valid));
if (error) { error.textContent = valid ? "" : check.msg; }
if (!valid && ok) { input.focus(); }
if (!valid) { ok = false; }
});
if (!ok) {
if (note) { note.textContent = ""; }
return;
}
if (note) { note.textContent = "Thanks. This demo form does not send anything yet, so wire it to your own endpoint."; }
form.reset();
});
}

/* Footer year */
var year = $("#year");
if (year) { year.textContent = String(new Date().getFullYear()); }
})();
