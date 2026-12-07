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

/* ===== AI chat assistant =====
Answers questions about me from a local knowledge base, so it works on a
static host with no server and no API key. To use a real LLM instead, set
AI_ENDPOINT to your own serverless function that holds the key server side.
Never put an API key in this file - it is public. */
(function () {
"use strict";

var AI_ENDPOINT = "";

var KB = [
{ k: ["who are you", "about you", "about yourself", "tell me about", "introduce", "bio", "background"],
a: "I am a designer and front-end developer. I build fast, accessible interfaces with semantic HTML, modern CSS and vanilla JavaScript, and I care about the small details that make a product feel considered." },
{ k: ["skill", "stack", "tech", "technolog", "language", "good at", "expertise", "tool"],
a: "Core skills: semantic HTML, modern CSS (grid, flexbox, custom properties), vanilla JavaScript, responsive and accessible UI, design systems and performance work. The Skills section on this page shows the proficiency bars." },
{ k: ["experience", "years", "career", "job", "worked", "senior", "employment"],
a: "Around six years building web interfaces, from marketing sites through to product dashboards. The Journey section lays the timeline out year by year." },
{ k: ["project", "work", "portfolio", "case stud", "built", "example"],
a: "The Work section holds the project grid and you can filter it by Web, Design or AI. Each card covers the problem, what I built and the stack behind it." },
{ k: ["hire", "available", "availabilit", "freelance", "capacity", "open to", "start"],
a: "Yes, I take on a small number of freelance projects at a time so each one gets proper attention. Send the brief through the contact form and you will hear back within two working days." },
{ k: ["rate", "price", "cost", "charge", "budget", "fee", "quote", "how much"],
a: "Most projects land between 5k and 20k depending on scope. The contact form has a budget selector - pick the closest band and you will get a precise quote back." },
{ k: ["contact", "reach", "email", "touch", "message", "hire you", "talk"],
a: "Use the contact form at the bottom of this page, or email hello@example.com. The social handle is @anonymous." },
{ k: ["location", "based", "where are", "timezone", "time zone", "remote", "country"],
a: "I work remotely, Monday to Friday, with hours that overlap most of the European day and US mornings." },
{ k: ["process", "how do you work", "workflow", "approach", "method"],
a: "Four stages: discovery to pin down the real problem, wireframes and a design system, build in small reviewable slices, then launch with performance and accessibility checks. You see progress at every stage." },
{ k: ["design", "figma", "prototype", "wireframe", "ui", "ux"],
a: "I design as well as build, so nothing gets lost at handoff. Wireframes, design systems and prototypes live in Figma, and the same tokens come straight through into CSS custom properties." },
{ k: ["accessib", "a11y", "wcag", "screen reader", "keyboard"],
a: "Accessibility is part of the build rather than an audit at the end: semantic landmarks, keyboard reachable controls, visible focus rings, sensible contrast and properly labelled fields. This page is built that way." },
{ k: ["performance", "speed", "fast", "lighthouse", "optimi", "bundle"],
a: "No heavy framework unless a project genuinely needs one. This site is plain HTML, CSS and JavaScript with no build step and no third party runtime, which is why it loads instantly." },
{ k: ["education", "study", "degree", "university", "college", "learn"],
a: "Largely self taught, topped up with formal courses in interaction design and front-end architecture. I learn by shipping and by reading other people's source." },
{ k: ["hobby", "hobbies", "free time", "outside work", "interest", "fun"],
a: "Outside work: photography on film, long walks to find something worth shooting, mechanical keyboards, and rebuilding this portfolio far more often than necessary." },
{ k: ["resume", "cv", "download"],
a: "A PDF CV goes out on request - ask through the contact form and it will come straight back to you." },
{ k: ["this site", "this website", "this page", "how was this", "source", "built with"],
a: "This page is hand written HTML, CSS and vanilla JavaScript on GitHub Pages. The chat you are using now is part of it, running entirely in your browser." },
{ k: ["thank", "thanks", "cheers", "appreciate"],
a: "Happy to help. Anything else you would like to know?" },
{ k: ["hi", "hello", "hey", "good morning", "good evening"],
a: "Hello. Ask me about skills, experience, projects, process, availability, rates or how to get in touch." }
];

var FALLBACK = "I do not have that detail to hand. Try asking about skills, experience, projects, process, availability, rates or contact - or send the question through the contact form for a direct answer.";

var CHIPS = ["What are your skills?", "How much experience?", "Available for work?", "What do you charge?", "How do I contact you?"];

function localAnswer(q) {
var text = " " + q.toLowerCase() + " ";
var best = null;
var bestScore = 0;
for (var i = 0; i < KB.length; i++) {
var score = 0;
for (var j = 0; j < KB[i].k.length; j++) {
var key = KB[i].k[j];
if (text.indexOf(key) !== -1) { score += key.length; }
}
if (score > bestScore) { bestScore = score; best = KB[i]; }
}
return best ? best.a : FALLBACK;
}

function ask(q, done) {
if (!AI_ENDPOINT) { done(localAnswer(q)); return; }
fetch(AI_ENDPOINT, {
method: "POST",
headers: { "Content-Type": "application/json" },
body: JSON.stringify({ question: q })
})
.then(function (r) { return r.json(); })
.then(function (d) { done(d && d.answer ? d.answer : localAnswer(q)); })
.catch(function () { done(localAnswer(q)); });
}

var fab = document.createElement("button");
fab.type = "button";
fab.className = "chat-fab";
fab.setAttribute("aria-expanded", "false");
fab.innerHTML = "<span class='dot'></span> Ask me anything";

var panel = document.createElement("div");
panel.className = "chat-panel";
panel.setAttribute("role", "dialog");
panel.setAttribute("aria-label", "Chat assistant");
panel.innerHTML = [
"<div class='chat-head'>",
"<div class='avatar'>AI</div>",
"<div><h4>Ask about me</h4><p>Replies instantly, right in your browser</p></div>",
"<button class='chat-close' type='button' aria-label='Close chat'>&#10005;</button>",
"</div>",
"<div class='chat-log' id='chatLog' aria-live='polite'></div>",
"<div class='chat-chips' id='chatChips'></div>",
"<form class='chat-form' id='chatForm'>",
"<input id='chatInput' type='text' autocomplete='off' aria-label='Your question' placeholder='Ask about skills, projects, rates...'>",
"<button type='submit' aria-label='Send'>&#8594;</button>",
"</form>"
].join("");

document.body.appendChild(fab);
document.body.appendChild(panel);

var log = panel.querySelector("#chatLog");
var chipBox = panel.querySelector("#chatChips");
var form = panel.querySelector("#chatForm");
var input = panel.querySelector("#chatInput");

function add(text, who) {
var el = document.createElement("div");
el.className = "msg " + who;
el.textContent = text;
log.appendChild(el);
log.scrollTop = log.scrollHeight;
return el;
}

function showTyping() {
var el = document.createElement("div");
el.className = "msg bot typing";
el.innerHTML = "<i></i><i></i><i></i>";
log.appendChild(el);
log.scrollTop = log.scrollHeight;
return el;
}

function send(q) {
if (!q) { return; }
add(q, "me");
input.value = "";
var dots = showTyping();
ask(q, function (answer) {
setTimeout(function () {
if (dots.parentNode) { dots.parentNode.removeChild(dots); }
add(answer, "bot");
}, 420);
});
}

for (var c = 0; c < CHIPS.length; c++) {
(function (label) {
var b = document.createElement("button");
b.type = "button";
b.textContent = label;
b.addEventListener("click", function () { send(label); });
chipBox.appendChild(b);
})(CHIPS[c]);
}

function openChat() {
panel.classList.add("open");
fab.setAttribute("aria-expanded", "true");
if (!log.children.length) {
add("Hi. I am a small assistant that knows this portfolio inside out. Ask me about skills, experience, projects, process, availability or rates.", "bot");
}
input.focus();
}

function closeChat() {
panel.classList.remove("open");
fab.setAttribute("aria-expanded", "false");
}

fab.addEventListener("click", function () {
if (panel.classList.contains("open")) { closeChat(); } else { openChat(); }
});
panel.querySelector(".chat-close").addEventListener("click", closeChat);
form.addEventListener("submit", function (e) {
e.preventDefault();
send(input.value.trim());
});
document.addEventListener("keydown", function (e) {
if (e.key === "Escape" && panel.classList.contains("open")) { closeChat(); }
});
})();
