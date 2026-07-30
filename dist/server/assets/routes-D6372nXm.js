import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
//#region src/lib/anim.ts
var registered = false;
function setupGsap() {
	if (typeof window !== "undefined" && !registered) {
		gsap.registerPlugin(ScrollTrigger);
		gsap.defaults({
			ease: "power3.out",
			duration: 1
		});
		registered = true;
	}
	return {
		gsap,
		ScrollTrigger
	};
}
var prefersReducedMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
//#endregion
//#region src/components/museum/SmoothScroll.tsx
function SmoothScroll({ children }) {
	useEffect(() => {
		if (prefersReducedMotion()) return;
		const { gsap, ScrollTrigger } = setupGsap();
		const lenis = new Lenis({
			duration: 1.15,
			easing: (t) => 1 - Math.pow(1 - t, 4),
			smoothWheel: true,
			touchMultiplier: 1.4
		});
		lenis.on("scroll", ScrollTrigger.update);
		const tick = (time) => lenis.raf(time * 1e3);
		gsap.ticker.add(tick);
		gsap.ticker.lagSmoothing(0);
		return () => {
			gsap.ticker.remove(tick);
			lenis.destroy();
		};
	}, []);
	return /* @__PURE__ */ jsx(Fragment, { children });
}
//#endregion
//#region src/components/museum/Cursor.tsx
/**
* High-performance cursor: inner dot + outer ring, magnetic hover,
* velocity-based stretch, soft glow over interactive elements.
* Driven by a single rAF via gsap.quickTo — no React state per frame.
*/
function Cursor() {
	const dot = useRef(null);
	const ring = useRef(null);
	useEffect(() => {
		if (prefersReducedMotion()) return;
		if (window.matchMedia("(pointer: coarse)").matches) return;
		const { gsap } = setupGsap();
		const d = dot.current;
		const r = ring.current;
		const dx = gsap.quickTo(d, "x", {
			duration: .12,
			ease: "power3"
		});
		const dy = gsap.quickTo(d, "y", {
			duration: .12,
			ease: "power3"
		});
		const rx = gsap.quickTo(r, "x", {
			duration: .5,
			ease: "power3"
		});
		const ry = gsap.quickTo(r, "y", {
			duration: .5,
			ease: "power3"
		});
		const rot = gsap.quickTo(r, "rotation", {
			duration: .3,
			ease: "power3"
		});
		const sx = gsap.quickTo(r, "scaleX", {
			duration: .4,
			ease: "power3"
		});
		const sy = gsap.quickTo(r, "scaleY", {
			duration: .4,
			ease: "power3"
		});
		let px = 0;
		let py = 0;
		let magnet = null;
		const move = (e) => {
			let x = e.clientX;
			let y = e.clientY;
			if (magnet) {
				const b = magnet.getBoundingClientRect();
				const cx = b.left + b.width / 2;
				const cy = b.top + b.height / 2;
				x = cx + (x - cx) * .35;
				y = cy + (y - cy) * .35;
				gsap.to(magnet, {
					x: (e.clientX - cx) * .22,
					y: (e.clientY - cy) * .28,
					duration: .6,
					ease: "power3.out"
				});
			}
			const vx = x - px;
			const vy = y - py;
			px = x;
			py = y;
			const stretch = Math.min(Math.hypot(vx, vy), 60) / 260;
			rot(Math.atan2(vy, vx) * 180 / Math.PI);
			sx(1 + stretch);
			sy(1 - stretch * .6);
			dx(x);
			dy(y);
			rx(x);
			ry(y);
		};
		const enter = (e) => {
			const t = e.target.closest("[data-magnetic]");
			if (t) magnet = t;
			r.dataset.active = "true";
		};
		const leave = () => {
			if (magnet) gsap.to(magnet, {
				x: 0,
				y: 0,
				duration: .7,
				ease: "elastic.out(1,0.4)"
			});
			magnet = null;
			delete r.dataset.active;
		};
		const targets = () => document.querySelectorAll("a, button, [data-magnetic], [data-cursor]");
		targets().forEach((el) => {
			el.addEventListener("pointerenter", enter);
			el.addEventListener("pointerleave", leave);
		});
		window.addEventListener("pointermove", move, { passive: true });
		return () => {
			window.removeEventListener("pointermove", move);
			targets().forEach((el) => {
				el.removeEventListener("pointerenter", enter);
				el.removeEventListener("pointerleave", leave);
			});
		};
	}, []);
	return /* @__PURE__ */ jsxs("div", {
		"aria-hidden": true,
		className: "pointer-events-none fixed inset-0 z-[100] hidden md:block",
		children: [/* @__PURE__ */ jsx("div", {
			ref: ring,
			"data-cursor-ring": true,
			className: "absolute -left-5 -top-5 size-10 rounded-full border border-bone/40 transition-[background-color,border-color,opacity] duration-300 data-[active]:border-primary/70 data-[active]:bg-primary/10 data-[active]:shadow-[0_0_40px_-4px_var(--halo)]"
		}), /* @__PURE__ */ jsx("div", {
			ref: dot,
			className: "absolute -left-[3px] -top-[3px] size-1.5 rounded-full bg-primary"
		})]
	});
}
//#endregion
//#region src/components/museum/Loader.tsx
/** Cinematic loader: counter + curtain reveal, resolves once assets are ready. */
function Loader({ onDone }) {
	const root = useRef(null);
	const num = useRef(null);
	const bar = useRef(null);
	const [gone, setGone] = useState(false);
	useEffect(() => {
		const { gsap } = setupGsap();
		const state = { v: 0 };
		const finish = () => {
			if (prefersReducedMotion()) {
				setGone(true);
				onDone();
				return;
			}
			gsap.timeline({
				defaults: { ease: "expo.inOut" },
				onComplete: () => {
					setGone(true);
					onDone();
				}
			}).to([num.current, bar.current], {
				opacity: 0,
				y: -16,
				duration: .7
			}).to(root.current, {
				yPercent: -100,
				duration: 1.25
			}, "-=0.25");
		};
		const tl = gsap.to(state, {
			v: 100,
			duration: 2.2,
			ease: "power2.inOut",
			onUpdate: () => {
				const v = Math.round(state.v);
				if (num.current) num.current.textContent = String(v).padStart(3, "0");
				if (bar.current) bar.current.style.transform = `scaleX(${state.v / 100})`;
			},
			onComplete: finish
		});
		return () => {
			tl.kill();
		};
	}, [onDone]);
	if (gone) return null;
	return /* @__PURE__ */ jsxs("div", {
		ref: root,
		className: "fixed inset-0 z-[90] flex flex-col justify-between bg-background px-6 py-8 md:px-12",
		role: "status",
		"aria-label": "Loading exhibition",
		children: [
			/* @__PURE__ */ jsx("span", {
				className: "eyebrow",
				children: "Vault — Digital Museum"
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "flex items-end justify-between gap-6",
				children: [/* @__PURE__ */ jsx("span", {
					ref: num,
					className: "display text-[18vw] leading-none text-bone md:text-[10vw]",
					children: "000"
				}), /* @__PURE__ */ jsx("span", {
					className: "eyebrow mb-3 hidden md:block",
					children: "Preparing the halls"
				})]
			}),
			/* @__PURE__ */ jsx("div", {
				className: "h-px w-full bg-border",
				children: /* @__PURE__ */ jsx("div", {
					ref: bar,
					className: "h-px origin-left scale-x-0 bg-primary"
				})
			})
		]
	});
}
//#endregion
//#region src/components/museum/Atmosphere.tsx
/** Ambient background: soft drifting lights, vignette and film grain. */
function Atmosphere() {
	return /* @__PURE__ */ jsxs("div", {
		"aria-hidden": true,
		className: "pointer-events-none fixed inset-0 z-0 overflow-hidden",
		children: [
			/* @__PURE__ */ jsx("div", { className: "absolute -left-40 top-[-10%] size-[52vw] rounded-full bg-primary/10 blur-[140px] motion-safe:animate-[drift-a_26s_ease-in-out_infinite]" }),
			/* @__PURE__ */ jsx("div", { className: "absolute -right-40 top-[45%] size-[46vw] rounded-full bg-accent/10 blur-[150px] motion-safe:animate-[drift-b_34s_ease-in-out_infinite]" }),
			/* @__PURE__ */ jsx("div", { className: "absolute bottom-[-20%] left-1/3 size-[40vw] rounded-full bg-bone/[0.04] blur-[130px] motion-safe:animate-[drift-a_40s_ease-in-out_infinite_reverse]" }),
			/* @__PURE__ */ jsx("div", { className: "grain-layer absolute inset-0 opacity-[0.14] mix-blend-overlay" }),
			/* @__PURE__ */ jsx("div", { className: "absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_45%,var(--background)_100%)]" }),
			/* @__PURE__ */ jsx("style", { children: `
        @keyframes drift-a { 0%,100%{transform:translate3d(0,0,0)} 50%{transform:translate3d(6vw,4vh,0)} }
        @keyframes drift-b { 0%,100%{transform:translate3d(0,0,0)} 50%{transform:translate3d(-7vw,-5vh,0)} }
      ` })
		]
	});
}
//#endregion
//#region src/components/museum/Nav.tsx
var LINKS = [
	{
		label: "Hall I",
		href: "#hall-i"
	},
	{
		label: "Hall II",
		href: "#hall-ii"
	},
	{
		label: "Hall III",
		href: "#hall-iii"
	},
	{
		label: "Visit",
		href: "#visit"
	}
];
/** Glass navigation + minimalist scroll progress indicator. */
function Nav() {
	const bar = useRef(null);
	const [pct, setPct] = useState(0);
	useEffect(() => {
		const onScroll = () => {
			const max = document.documentElement.scrollHeight - window.innerHeight;
			const p = max > 0 ? window.scrollY / max : 0;
			setPct(Math.round(p * 100));
			if (bar.current) bar.current.style.transform = `scaleX(${p})`;
		};
		onScroll();
		window.addEventListener("scroll", onScroll, { passive: true });
		return () => window.removeEventListener("scroll", onScroll);
	}, []);
	useEffect(() => {
		if (prefersReducedMotion()) return;
		const { gsap } = setupGsap();
		gsap.from("[data-nav]", {
			y: -24,
			opacity: 0,
			duration: 1.2,
			delay: 3.2,
			ease: "expo.out"
		});
	}, []);
	const go = (href) => (e) => {
		e.preventDefault();
		document.querySelector(href)?.scrollIntoView({ behavior: "smooth" });
	};
	return /* @__PURE__ */ jsxs("header", {
		"data-nav": true,
		className: "fixed inset-x-0 top-0 z-50",
		children: [/* @__PURE__ */ jsxs("nav", {
			className: "glass mx-auto mt-4 flex w-[min(1180px,94vw)] items-center justify-between rounded-full px-5 py-3",
			children: [
				/* @__PURE__ */ jsxs("a", {
					href: "#top",
					onClick: go("#top"),
					"data-magnetic": true,
					className: "display text-lg tracking-tight text-bone",
					children: ["Vault", /* @__PURE__ */ jsx("span", {
						className: "text-primary",
						children: "."
					})]
				}),
				/* @__PURE__ */ jsx("ul", {
					className: "hidden items-center gap-8 md:flex",
					children: LINKS.map((l) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx("a", {
						href: l.href,
						onClick: go(l.href),
						"data-magnetic": true,
						className: "eyebrow transition-colors duration-300 hover:text-bone",
						children: l.label
					}) }, l.href))
				}),
				/* @__PURE__ */ jsxs("span", {
					className: "eyebrow tabular-nums text-primary",
					children: [String(pct).padStart(2, "0"), "%"]
				})
			]
		}), /* @__PURE__ */ jsx("div", {
			className: "mx-auto mt-3 h-px w-[min(1180px,94vw)] bg-border",
			children: /* @__PURE__ */ jsx("div", {
				ref: bar,
				className: "h-px origin-left scale-x-0 bg-primary/80"
			})
		})]
	});
}
//#endregion
//#region src/components/museum/Hero.tsx
/** Hero: floating centerpiece artifact with slow ambient motion + parallax. */
function Hero() {
	const root = useRef(null);
	useEffect(() => {
		if (prefersReducedMotion() || !root.current) return;
		const { gsap } = setupGsap();
		const ctx = gsap.context(() => {
			gsap.timeline({
				delay: 3.1,
				defaults: { ease: "expo.out" }
			}).from("[data-hero-line] > span", {
				yPercent: 115,
				duration: 1.5,
				stagger: .12
			}).from("[data-hero-meta]", {
				opacity: 0,
				y: 20,
				duration: 1.2,
				stagger: .1
			}, "-=1.1").from("[data-artifact]", {
				scale: .72,
				opacity: 0,
				filter: "blur(24px)",
				duration: 2
			}, "-=1.6");
			gsap.to("[data-artifact]", {
				y: -26,
				rotate: 4,
				duration: 7,
				ease: "sine.inOut",
				repeat: -1,
				yoyo: true
			});
			gsap.to("[data-artifact-core]", {
				rotate: 360,
				duration: 90,
				ease: "none",
				repeat: -1
			});
			gsap.to("[data-hero-parallax]", {
				yPercent: -18,
				opacity: .15,
				ease: "none",
				scrollTrigger: {
					trigger: root.current,
					start: "top top",
					end: "bottom top",
					scrub: .6
				}
			});
		}, root);
		return () => ctx.revert();
	}, []);
	return /* @__PURE__ */ jsxs("section", {
		id: "top",
		ref: root,
		className: "relative flex min-h-svh flex-col justify-center overflow-hidden px-6 pt-28 md:px-12",
		children: [/* @__PURE__ */ jsxs("div", {
			"data-hero-parallax": true,
			className: "relative z-10 mx-auto w-full max-w-[1180px]",
			children: [
				/* @__PURE__ */ jsx("p", {
					"data-hero-meta": true,
					className: "eyebrow mb-8",
					children: "Permanent collection — Est. MMXXVI"
				}),
				/* @__PURE__ */ jsxs("h1", {
					className: "display text-[15vw] leading-[0.86] text-bone md:text-[9.5vw]",
					children: [
						/* @__PURE__ */ jsx("span", {
							"data-hero-line": true,
							className: "block overflow-hidden",
							children: /* @__PURE__ */ jsx("span", {
								className: "block",
								children: "Objects of"
							})
						}),
						/* @__PURE__ */ jsx("span", {
							"data-hero-line": true,
							className: "block overflow-hidden",
							children: /* @__PURE__ */ jsx("span", {
								className: "block italic text-primary",
								children: "quiet"
							})
						}),
						/* @__PURE__ */ jsx("span", {
							"data-hero-line": true,
							className: "block overflow-hidden",
							children: /* @__PURE__ */ jsx("span", {
								className: "block",
								children: "gravity"
							})
						})
					]
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "mt-12 flex flex-wrap items-end justify-between gap-8",
					children: [/* @__PURE__ */ jsx("p", {
						"data-hero-meta": true,
						className: "max-w-sm text-sm leading-relaxed text-muted-foreground",
						children: "A digital museum of singular artifacts. Three halls, one continuous descent — scroll to move through the collection."
					}), /* @__PURE__ */ jsxs("div", {
						"data-hero-meta": true,
						className: "eyebrow flex items-center gap-3",
						children: [/* @__PURE__ */ jsx("span", { className: "inline-block h-8 w-px animate-pulse bg-primary/70" }), "Scroll to enter"]
					})]
				})
			]
		}), /* @__PURE__ */ jsx("div", {
			"data-artifact": true,
			className: "pointer-events-none absolute right-[-12vw] top-1/2 z-0 -translate-y-1/2 md:right-[4vw]",
			children: /* @__PURE__ */ jsxs("div", {
				className: "relative size-[74vw] max-w-[560px] md:size-[38vw]",
				children: [
					/* @__PURE__ */ jsx("div", {
						"data-artifact-core": true,
						className: "artifact-surface absolute inset-0 rounded-full opacity-80 [mask-image:radial-gradient(circle,black_38%,transparent_71%)]"
					}),
					/* @__PURE__ */ jsx("div", { className: "absolute inset-[18%] rounded-full border border-bone/15" }),
					/* @__PURE__ */ jsx("div", { className: "absolute inset-[32%] rounded-full border border-primary/25" })
				]
			})
		})]
	});
}
//#endregion
//#region src/components/museum/Fragmentation.tsx
var GRID = 10;
/**
* THE MOMENT — pinned, scrub-driven transformation.
* The centerpiece monolith shatters into 100 shards, drifts through a
* weightless dispersal, then reassembles into the Hall II plate.
*/
function Fragmentation() {
	const root = useRef(null);
	const shards = useMemo(() => Array.from({ length: GRID * GRID }, (_, i) => ({
		i,
		r: Math.floor(i / GRID),
		c: i % GRID
	})), []);
	useEffect(() => {
		if (prefersReducedMotion() || !root.current) return;
		const { gsap } = setupGsap();
		const ctx = gsap.context(() => {
			const pieces = gsap.utils.toArray("[data-shard]");
			gsap.timeline({
				defaults: { ease: "none" },
				scrollTrigger: {
					trigger: root.current,
					start: "top top",
					end: "+=280%",
					scrub: 1,
					pin: true,
					anticipatePin: 1
				}
			}).from("[data-moment-title]", {
				opacity: 0,
				duration: .4
			}, 0).to("[data-monolith]", {
				scale: 1.08,
				duration: 1
			}, 0).to("[data-moment-title]", {
				opacity: 0,
				filter: "blur(12px)",
				duration: .5
			}, .5).to("[data-shard-layer]", {
				clipPath: "circle(160% at 50% 50%)",
				duration: .35
			}, .55).to(pieces, {
				x: () => gsap.utils.random(-52, 52) + "vw",
				y: () => gsap.utils.random(-40, 40) + "vh",
				z: () => gsap.utils.random(-800, 500),
				rotateX: () => gsap.utils.random(-110, 110),
				rotateY: () => gsap.utils.random(-110, 110),
				opacity: .9,
				duration: 1.6,
				stagger: {
					each: .004,
					from: "center",
					grid: [GRID, GRID]
				}
			}, .6).to("[data-shatter-flash]", {
				opacity: .9,
				duration: .2
			}, .6).to("[data-shatter-flash]", {
				opacity: 0,
				duration: 1
			}, .85).to(pieces, {
				x: 0,
				y: 0,
				z: 0,
				rotateX: 0,
				rotateY: 0,
				opacity: 1,
				duration: 1.7,
				stagger: {
					each: .004,
					from: "edges",
					grid: [GRID, GRID]
				}
			}, 2.4).to("[data-monolith]", {
				borderRadius: "2px",
				scale: 1,
				duration: 1.7
			}, 2.4).to("[data-plate-mask]", {
				opacity: 1,
				duration: 1
			}, 3.3).from("[data-plate-copy] > *", {
				yPercent: 130,
				opacity: 0,
				duration: .8,
				stagger: .12
			}, 3.7);
		}, root);
		return () => ctx.revert();
	}, []);
	return /* @__PURE__ */ jsxs("section", {
		id: "hall-ii",
		ref: root,
		className: "relative flex min-h-svh items-center justify-center overflow-hidden px-6",
		children: [
			/* @__PURE__ */ jsx("p", {
				"data-moment-title": true,
				className: "eyebrow absolute left-1/2 top-[16vh] z-20 -translate-x-1/2 text-center",
				children: "Exhibit 02 — The dissolution"
			}),
			/* @__PURE__ */ jsx("div", {
				"data-shatter-flash": true,
				"aria-hidden": true,
				className: "pointer-events-none absolute inset-0 z-20 bg-primary/30 opacity-0 blur-3xl"
			}),
			/* @__PURE__ */ jsxs("div", {
				"data-monolith": true,
				className: "relative size-[82vw] max-w-[620px] md:size-[46vw]",
				style: {
					perspective: "1400px",
					transformStyle: "preserve-3d"
				},
				children: [/* @__PURE__ */ jsx("div", {
					"data-shard-layer": true,
					className: "absolute inset-0",
					style: {
						clipPath: "circle(50% at 50% 50%)",
						transformStyle: "preserve-3d"
					},
					children: shards.map((s) => /* @__PURE__ */ jsx("div", {
						"data-shard": true,
						className: "artifact-surface absolute will-change-transform",
						style: {
							width: `${100 / GRID}%`,
							height: `${100 / GRID}%`,
							left: `${s.c * 100 / GRID}%`,
							top: `${s.r * 100 / GRID}%`,
							backgroundSize: `${GRID * 100}% ${GRID * 100}%`,
							backgroundPosition: `${s.c / (GRID - 1) * 100}% ${s.r / (GRID - 1) * 100}%`,
							boxShadow: "none"
						}
					}, s.i))
				}), /* @__PURE__ */ jsx("div", {
					"data-plate-mask": true,
					className: "absolute inset-0 flex items-end bg-background/88 p-6 opacity-0 backdrop-blur-[2px] md:p-10",
					children: /* @__PURE__ */ jsxs("div", {
						"data-plate-copy": true,
						className: "space-y-3",
						children: [
							/* @__PURE__ */ jsx("p", {
								className: "eyebrow",
								children: "Hall II"
							}),
							/* @__PURE__ */ jsxs("h2", {
								className: "display text-[9vw] leading-none text-bone md:text-[3.4vw]",
								children: ["Reassembled", /* @__PURE__ */ jsx("span", {
									className: "italic text-primary",
									children: " light"
								})]
							}),
							/* @__PURE__ */ jsx("p", {
								className: "max-w-md text-sm leading-relaxed text-muted-foreground",
								children: "One hundred fragments of the centerpiece, dispersed and gathered again — the same matter, a wholly different object."
							})
						]
					})
				})]
			})
		]
	});
}
//#endregion
//#region src/components/museum/useReveal.ts
/** Staggered reveal for text lines / children marked with [data-reveal]. */
function useReveal(deps = []) {
	const ref = useRef(null);
	useEffect(() => {
		if (prefersReducedMotion() || !ref.current) return;
		const { gsap, ScrollTrigger } = setupGsap();
		const ctx = gsap.context(() => {
			const items = gsap.utils.toArray("[data-reveal]");
			if (!items.length) return;
			gsap.set(items, {
				yPercent: 110,
				opacity: 0
			});
			ScrollTrigger.create({
				trigger: ref.current,
				start: "top 78%",
				once: true,
				onEnter: () => gsap.to(items, {
					yPercent: 0,
					opacity: 1,
					duration: 1.3,
					ease: "expo.out",
					stagger: .09
				})
			});
		}, ref);
		return () => ctx.revert();
	}, deps);
	return ref;
}
//#endregion
//#region src/components/museum/Exhibit.tsx
/** Reusable exhibit hall: editorial type, staggered reveals, subtle parallax plinth. */
function Exhibit({ id, index, title, accent, body, meta, align = "left" }) {
	return /* @__PURE__ */ jsx("section", {
		id,
		ref: useReveal(),
		className: "relative flex min-h-svh items-center px-6 py-32 md:px-12",
		children: /* @__PURE__ */ jsxs("div", {
			className: `mx-auto grid w-full max-w-[1180px] gap-14 md:grid-cols-12 md:items-end ${align === "right" ? "md:[direction:rtl]" : ""}`,
			children: [/* @__PURE__ */ jsxs("div", {
				className: "md:col-span-7 md:[direction:ltr]",
				children: [/* @__PURE__ */ jsx("span", {
					className: "block overflow-hidden",
					children: /* @__PURE__ */ jsx("span", {
						"data-reveal": true,
						className: "eyebrow block",
						children: index
					})
				}), /* @__PURE__ */ jsxs("h2", {
					className: "display mt-6 text-[13vw] leading-[0.9] text-bone md:text-[6vw]",
					children: [/* @__PURE__ */ jsx("span", {
						className: "block overflow-hidden",
						children: /* @__PURE__ */ jsx("span", {
							"data-reveal": true,
							className: "block",
							children: title
						})
					}), accent && /* @__PURE__ */ jsx("span", {
						className: "block overflow-hidden",
						children: /* @__PURE__ */ jsx("span", {
							"data-reveal": true,
							className: "block italic text-primary",
							children: accent
						})
					})]
				})]
			}), /* @__PURE__ */ jsxs("div", {
				className: "md:col-span-5 md:[direction:ltr]",
				children: [/* @__PURE__ */ jsx("span", {
					className: "block overflow-hidden",
					children: /* @__PURE__ */ jsx("p", {
						"data-reveal": true,
						className: "max-w-md text-sm leading-relaxed text-muted-foreground",
						children: body
					})
				}), /* @__PURE__ */ jsx("dl", {
					className: "mt-10 divide-y divide-border border-y border-border",
					children: meta.map((m) => /* @__PURE__ */ jsxs("div", {
						className: "flex items-baseline justify-between gap-6 py-3",
						children: [/* @__PURE__ */ jsx("dt", {
							className: "eyebrow",
							children: m.label
						}), /* @__PURE__ */ jsx("dd", {
							className: "text-sm text-bone",
							children: m.value
						})]
					}, m.label))
				})]
			})]
		})
	});
}
//#endregion
//#region src/components/museum/Visit.tsx
function Visit() {
	return /* @__PURE__ */ jsxs("section", {
		id: "visit",
		ref: useReveal(),
		className: "relative flex min-h-svh flex-col justify-between px-6 py-24 md:px-12",
		children: [/* @__PURE__ */ jsxs("div", {
			className: "mx-auto w-full max-w-[1180px]",
			children: [
				/* @__PURE__ */ jsx("span", {
					className: "block overflow-hidden",
					children: /* @__PURE__ */ jsx("span", {
						"data-reveal": true,
						className: "eyebrow block",
						children: "Visit"
					})
				}),
				/* @__PURE__ */ jsxs("h2", {
					className: "display mt-8 text-[14vw] leading-[0.88] text-bone md:text-[8vw]",
					children: [/* @__PURE__ */ jsx("span", {
						className: "block overflow-hidden",
						children: /* @__PURE__ */ jsx("span", {
							"data-reveal": true,
							className: "block",
							children: "Open always,"
						})
					}), /* @__PURE__ */ jsx("span", {
						className: "block overflow-hidden",
						children: /* @__PURE__ */ jsx("span", {
							"data-reveal": true,
							className: "block italic text-primary",
							children: "to everyone"
						})
					})]
				}),
				/* @__PURE__ */ jsx("div", {
					className: "mt-16 grid gap-10 border-t border-border pt-10 md:grid-cols-3",
					children: [
						{
							k: "Hours",
							v: "00:00 — 24:00, perpetual"
						},
						{
							k: "Admission",
							v: "Free, no ticket required"
						},
						{
							k: "Location",
							v: "Everywhere with a signal"
						}
					].map((c) => /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("p", {
						className: "eyebrow",
						children: c.k
					}), /* @__PURE__ */ jsx("p", {
						className: "mt-3 text-sm text-bone",
						children: c.v
					})] }, c.k))
				}),
				/* @__PURE__ */ jsx("div", {
					className: "mt-16",
					children: /* @__PURE__ */ jsxs("a", {
						href: "#top",
						"data-magnetic": true,
						onClick: (e) => {
							e.preventDefault();
							document.querySelector("#top")?.scrollIntoView({ behavior: "smooth" });
						},
						className: "group inline-flex items-center gap-4 rounded-full border border-border px-8 py-4 text-sm text-bone transition-colors duration-500 hover:border-primary/60 hover:bg-primary/10",
						children: ["Return to the entrance", /* @__PURE__ */ jsx("span", {
							className: "inline-block transition-transform duration-500 group-hover:-translate-y-1",
							children: "↑"
						})]
					})
				})
			]
		}), /* @__PURE__ */ jsxs("footer", {
			className: "mx-auto mt-24 flex w-full max-w-[1180px] items-center justify-between border-t border-border pt-6",
			children: [/* @__PURE__ */ jsx("span", {
				className: "eyebrow",
				children: "Vault — Digital Museum"
			}), /* @__PURE__ */ jsx("span", {
				className: "eyebrow",
				children: "© MMXXVI"
			})]
		})]
	});
}
//#endregion
//#region src/routes/index.tsx?tsr-split=component
function Index() {
	const [ready, setReady] = useState(false);
	return /* @__PURE__ */ jsxs(SmoothScroll, { children: [
		/* @__PURE__ */ jsx(Loader, { onDone: useCallback(() => setReady(true), []) }),
		/* @__PURE__ */ jsx(Cursor, {}),
		/* @__PURE__ */ jsx(Atmosphere, {}),
		/* @__PURE__ */ jsx(Nav, {}),
		/* @__PURE__ */ jsxs("main", {
			className: `relative z-10 ${ready ? "" : "select-none"}`,
			children: [
				/* @__PURE__ */ jsx(Hero, {}),
				/* @__PURE__ */ jsx(Exhibit, {
					id: "hall-i",
					index: "Exhibit 01 — Hall I",
					title: "The still",
					accent: "centerpiece",
					body: "Cast from a single continuous surface, the centerpiece holds no fixed shape. It drifts by fractions of a degree, slow enough that the eye reads it as stillness.",
					meta: [
						{
							label: "Origin",
							value: "Unattributed"
						},
						{
							label: "Material",
							value: "Light, glass, time"
						},
						{
							label: "Acquired",
							value: "2026"
						}
					]
				}),
				/* @__PURE__ */ jsx(Fragmentation, {}),
				/* @__PURE__ */ jsx(Exhibit, {
					id: "hall-iii",
					index: "Exhibit 03 — Hall III",
					title: "After the",
					accent: "dispersal",
					body: "What remains once an object has been taken apart and returned. The final hall is deliberately quiet: no motion but your own descent through it.",
					meta: [
						{
							label: "Fragments",
							value: "100"
						},
						{
							label: "Duration",
							value: "As long as you scroll"
						},
						{
							label: "Edition",
							value: "1 of 1"
						}
					],
					align: "right"
				}),
				/* @__PURE__ */ jsx(Visit, {})
			]
		})
	] });
}
//#endregion
export { Index as component };
