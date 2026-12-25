"use client";

import { useLayoutEffect, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * Motion choreography for the existing editorial layout. Only the deck is
 * pinned on sufficiently tall desktop viewports. Other sections keep their
 * normal document flow and remain keyboard-accessible while revealing.
 */
export function useEditorialMotion(
  root: RefObject<HTMLDivElement | null>,
  cardCount: number,
  onScrollCard: (index: number) => void,
) {
  useLayoutEffect(() => {
    const page = root.current;
    if (!page) return;
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    const footer = document.querySelector<HTMLElement>(".cl-footer");
    media.add({
      motion: "(prefers-reduced-motion: no-preference)",
      desktop: "(min-width: 901px)",
      touch: "(hover: none), (pointer: coarse)",
      tall: "(max-aspect-ratio: 188/100)",
    }, ({ conditions }) => {
      if (!conditions?.motion) return;
      const desktop = Boolean(conditions.desktop);
      const q = gsap.utils.selector(page);
      const hero = page.querySelector<HTMLElement>(".cover")!;
      const model = hero.querySelector<HTMLElement>(".model")!;
      const deck = page.querySelector<HTMLElement>(".motion-edit")!;
      page.dataset.motionActive = "true";
      if (footer) footer.dataset.motionActive = "true";

      // One cinematic entrance, not independent competing CSS animations.
      const intro = gsap.timeline({ defaults: { duration: .68, ease: "power3.out" } });
      intro
        .fromTo(q(".cover h1"), { clipPath: "inset(0 0 100% 0)", y: 36 }, { clipPath: "inset(0 0 0% 0)", y: 0 }, 0)
        .fromTo(q(".scarlet"), { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: .85, ease: "power2.inOut" }, .08)
        .fromTo(q(".model"), { y: 56, opacity: 0 }, { y: 0, opacity: 1, duration: .92 }, .20)
        .fromTo(q(".strap p"), { y: 12, opacity: 0 }, { y: 0, opacity: 1, stagger: .09 }, .18)
        .fromTo(q(".lead-card"), { x: -36, y: 28, opacity: 0 }, { x: 0, y: 0, opacity: 1 }, .34)
        .fromTo(q(".side-card"), { x: 36, y: 28, opacity: 0 }, { x: 0, y: 0, opacity: 1 }, .46);

      // The hero layers separate on scroll; pointer parallax only on a real mouse.
      gsap.fromTo(model, { "--hero-scroll": "0px" }, {
        "--hero-scroll": desktop ? "48px" : "16px",
        ease: "none",
        scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: .65 },
      });
      gsap.to(q(".cover em"), {
        color: "#b5121b", ease: "none",
        scrollTrigger: { trigger: hero, start: "top 8%", end: "35% top", scrub: .5 },
      });
      let move: ((event: PointerEvent) => void) | undefined;
      let leave: (() => void) | undefined;
      if (desktop && !conditions.touch) {
        gsap.set(model, { "--hero-x": "0px", "--hero-y": "0px" });
        const x = gsap.quickTo(model, "--hero-x", { duration: .6, ease: "power3.out" });
        const y = gsap.quickTo(model, "--hero-y", { duration: .6, ease: "power3.out" });
        move = (event) => {
          if (event.pointerType !== "mouse") return;
          const rect = hero.getBoundingClientRect();
          x((event.clientX - rect.left - rect.width / 2) / rect.width * 32);
          y((event.clientY - rect.top - rect.height / 2) / rect.height * 20);
        };
        leave = () => { x(0); y(0); };
        hero.addEventListener("pointermove", move);
        hero.addEventListener("pointerleave", leave);
      }

      function reveal(trigger: Element | null, targets: gsap.TweenTarget, amount = 34, stagger = .11) {
        if (!trigger) return;
        gsap.fromTo(targets,
          { y: amount, opacity: .15 },
          { y: 0, opacity: 1, duration: .78, stagger, ease: "power3.out", clearProps: "transform,opacity",
            scrollTrigger: { trigger, start: "top 87%", once: true } });
      }

      function photoReveal(selector: string, origin: "left" | "right" = "left") {
        const frame = q(selector)[0] as HTMLElement | undefined;
        if (!frame) return;
        const start = origin === "left" ? "inset(0 100% 0 0)" : "inset(0 0 0 100%)";
        gsap.fromTo(frame, { clipPath: start }, {
          clipPath: "inset(0 0 0 0)", duration: 1.05, ease: "power3.inOut", clearProps: "clipPath",
          scrollTrigger: { trigger: frame, start: "top 90%", once: true },
        });
        // A small camera drift inside the masked photograph, not the frame itself.
        if (desktop) {
          gsap.fromTo(frame, { "--editorial-drift": "-3%" }, {
            "--editorial-drift": "3%", ease: "none",
            scrollTrigger: { trigger: frame, start: "top bottom", end: "bottom top", scrub: .75 },
          });
        }
      }

      const dress = page.querySelector(".dress");
      photoReveal(".dress > figure");
      reveal(dress, q(".dress h2,.dress p,.dress .thumbs button"), desktop ? 44 : 20, .13);

      // The fashion deck is the signature scroll moment. Animation progress
      // selects discrete photographs; controls and swiping remain independent.
      reveal(deck, q(".motion-edit h2,.motion-banner,.motion-edit > p,.stack"), 34, .13);
      const fits = desktop && !conditions.touch && Boolean(conditions.tall) && deck.offsetHeight <= window.innerHeight * 1.02;
      let lastScrollCard = -1;
      if (desktop && !conditions.touch) {
        ScrollTrigger.create({
          trigger: deck,
          start: fits ? "top top" : "top 90%",
          end: fits ? () => "+=" + Math.round(Math.max(window.innerHeight * 1.9, 800)) : "bottom 10%",
          pin: fits,
          anticipatePin: fits ? 1 : 0,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const index = Math.min(cardCount - 1, Math.floor(self.progress * cardCount));
            if (index !== lastScrollCard) {
              lastScrollCard = index;
              onScrollCard(index);
            }
          },
        });
      }
      gsap.fromTo(q(".motion-edit strong"), { xPercent: -7 }, {
        xPercent: 11, ease: "none",
        scrollTrigger: { trigger: deck, start: "top bottom", end: "bottom top", scrub: 1 },
      });
      gsap.fromTo(q(".ribbon"), { rotation: 9 }, {
        rotation: 16, ease: "none",
        scrollTrigger: { trigger: deck, start: "top bottom", end: "bottom top", scrub: .8 },
      });

      const trio = page.querySelector(".trio");
      reveal(trio, q(".trio article"), desktop ? 50 : 24, .16);

      const fitting = page.querySelector(".fitting");
      reveal(fitting, q(".fitting h2,.rack-details"), 32, .14);
      reveal(fitting, q(".track"), desktop ? 28 : 16, 0);

      photoReveal(".occasion > figure", "right");
      reveal(page.querySelector(".occasion"), q(".occasion h2,.occasion p,.occasion .pill"), 30, .14);

      const collections = page.querySelector(".collections");
      reveal(collections, q(".collections h2,.collections > div:not(.collection-preview) > button,.collection-preview"), 28, .10);

      if (footer) {
        reveal(footer, footer.querySelectorAll("nav > a"), 18, .06);
        gsap.fromTo(footer.querySelectorAll(".footer-letter"), { yPercent: 102, opacity: .4 }, {
          yPercent: 0, opacity: 1, duration: .85, stagger: .05, ease: "power3.out", clearProps: "transform,opacity",
          scrollTrigger: { trigger: footer, start: "top 92%", once: true },
        });
      }

      let alive = true;
      // Font metrics change the section heights. Refresh after they settle.
      document.fonts?.ready.then(() => { if (alive) ScrollTrigger.refresh(); });
      const refreshId = window.requestAnimationFrame(() => ScrollTrigger.refresh());
      return () => {
        alive = false;
        window.cancelAnimationFrame(refreshId);
        if (move) hero.removeEventListener("pointermove", move);
        if (leave) hero.removeEventListener("pointerleave", leave);
        delete page.dataset.motionActive;
        if (footer) delete footer.dataset.motionActive;
      };
    });
    return () => media.revert();
  }, [root, cardCount, onScrollCard]);
}
