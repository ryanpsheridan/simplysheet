// Scroll reveal: one quiet fade-up as a section first comes into view.
//
// Mark an element with data-reveal to reveal it on its own, or a container
// with data-reveal-stagger to reveal its direct children one after another
// (60ms apart, the delay capped at the sixth child so a long grid never
// keeps the reader waiting). Each element reveals once and is then left alone.
//
// The hidden starting state lives in base.css and applies only under the
// `js` class that an inline script in BaseLayout's head puts on <html>, so a
// visitor without JavaScript, or whose script fails, sees everything. Under
// prefers-reduced-motion the CSS never hides anything and this script reveals
// at once. Never put data-reveal on a hero heading, its standfirst, or
// anything in the first viewport: a hidden element cannot be the LCP element,
// so revealing one would push LCP back.

const REVEALED = 'is-revealed';
const STEP_MS = 60;
const MAX_STEPS = 5;

function reveal(el: Element, index = 0) {
	if (index > 0) (el as HTMLElement).style.setProperty('--reveal-delay', `${Math.min(index, MAX_STEPS) * STEP_MS}ms`);
	el.classList.add(REVEALED);
}

function revealGroup(group: Element) {
	Array.from(group.children).forEach((child, i) => reveal(child, i));
}

function init() {
	const singles = document.querySelectorAll('[data-reveal]');
	const groups = document.querySelectorAll('[data-reveal-stagger]');
	if (!singles.length && !groups.length) return;

	const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	if (reduce || !('IntersectionObserver' in window)) {
		singles.forEach((el) => reveal(el));
		groups.forEach(revealGroup);
		return;
	}

	const observer = new IntersectionObserver(
		(entries) => {
			for (const entry of entries) {
				if (!entry.isIntersecting) continue;
				observer.unobserve(entry.target);
				if (entry.target.hasAttribute('data-reveal-stagger')) revealGroup(entry.target);
				else reveal(entry.target);
			}
		},
		{ threshold: 0.15 },
	);
	singles.forEach((el) => observer.observe(el));
	groups.forEach((el) => observer.observe(el));
}

init();
