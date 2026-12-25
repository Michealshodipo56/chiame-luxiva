"use client";
import {
  ArrowRight, ArrowUpRight, Footprints, Gem, Pause, Play, Shirt, ShoppingBag,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { categories, type Product } from "@/lib/catalog";
import { useShop } from "./ShopState";
import { Rack } from "./Rack";

const campaign = "/campaign-preview.webp";
const categoryIcons = { clothing: Shirt, jewelry: Gem, bags: ShoppingBag, shoes: Footprints };
const arrivals = [
  { src: "/images/cl-055.webp", alt: "Black graphic tee styled with denim shorts", unoptimized: true },
  { src: "/images/cl-079.webp", alt: "Burgundy evening set", crop: "burgundy-front" },
  { src: "/images/cl-050.webp", alt: "Pink graphic tee" },
];
const dressLooks = [
  { src: "/images/cl-193.webp", alt: "Scarlet beaded jewelry styled with an ivory satin blouse", crop: "pearls", unoptimized: true },
  { src: "/images/cl-137.webp", alt: "Gold necklace and earrings set", crop: "gold-jewelry" },
  { src: "/images/cl-103.webp", alt: "Structured top-handle bags in burgundy, black and neutral tones", unoptimized: true },
];
const collectionPhotos = {
  clothing: { src: "/images/cl-061.webp", alt: "White graphic tee laid flat", frame: [818, 1000, 23, 583, 391, 342] },
  jewelry: { src: "/images/cl-161.webp", alt: "Gold-tone collar and matching jewelry on teal velvet" },
  bags: { src: "/images/cl-030.webp", alt: "Five shoulder bags in neutral and bright colors" },
  shoes: { src: "/images/cl-129.webp", alt: "Neutral embellished sandals shown as a pair", frame: [768, 1000, 0, 30, 768, 900] },
};
const styleCards = [
  { src: "/images/cl-050.webp", alt: "Pink graphic tee and denim shorts styled with a black shoulder bag", unoptimized: true },
  { src: "/images/cl-170.webp", alt: "Ivory woven statement earrings", unoptimized: true },
  { src: "/images/cl-183.webp", alt: "Polished sculptural gold-tone cuff bracelet", unoptimized: true },
  { src: "/images/cl-091.webp", alt: "Burgundy quilted shoulder bag with gold-tone chain", unoptimized: true },
  { src: "/images/cl-236.webp", alt: "Pink embellished platform sandals with double buckles", unoptimized: true },
];
const ribbonRepeats = [0, 1, 2, 3, 4, 5];
function Photo({
  src,
  alt = "",
  priority = false,
  unoptimized = false,
  crop,
  frame,
  sizes = "(max-width:700px) 85vw, 44vw",
}: {
  src: string;
  alt?: string;
  priority?: boolean;
  unoptimized?: boolean;
  crop?: string;
  frame?: number[];
  sizes?: string;
}) {
  const image = (
    <Image
      fill
      priority={priority}
      unoptimized={unoptimized}
      draggable={false}
      sizes={sizes}
      className={crop ? "crop-" + crop : undefined}
      src={src}
      alt={alt}
    />
  );
  if (!frame) return image;
  const [imageWidth, imageHeight, x, y, width, height] = frame;
  const dimensions = {
    "--crop-width": width,
    "--crop-height": height,
    "--source-width": imageWidth,
    "--source-height": imageHeight,
    "--crop-x": x,
    "--crop-y": y,
  } as CSSProperties;
  return (
    <span className="photo-window" style={dimensions}>
      <span className="photo-panel">{image}</span>
    </span>
  );
}
export function Editorial({
  rack,
  picks,
}: {
  rack: Product[];
  picks: Product[];
}) {
  const { add } = useShop();
  const [addedPiece, setAddedPiece] = useState("");
  const [slide, setSlide] = useState(0),
    [portrait, setPortrait] = useState(0),
    [deck, setDeck] = useState({ card: 0, previous: 0, direction: 1 }),
    [collection, setCollection] = useState(0),
    [paused, pause] = useState(false),
    [visible, show] = useState(false);
  const [collectionVisible, setCollectionVisible] = useState(false);
  const [rotationPaused, setRotationPaused] = useState(false);
  const [collectionHovered, setCollectionHovered] = useState(false);
  const [collectionFocused, setCollectionFocused] = useState(false);
  const collectionSection = useRef<HTMLElement>(null);
  const activeCategory = categories[collection];
  const strip = useRef<HTMLDivElement>(null),
    stack = useRef<HTMLElement>(null),
    touch = useRef(0);
  const { card } = deck;
  const [ribbonVisible, setRibbonVisible] = useState(false);
  const [ribbonPaused, setRibbonPaused] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setRibbonVisible(entry.isIntersecting));
    observer.observe(stack.current!);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) =>
      show(entry.isIntersecting),
    );
    observer.observe(strip.current!);
    const reveals = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) {
            entry.target.classList.add("editorial-revealed");
            reveals.unobserve(entry.target);
          }
      },
      { threshold: 0.12 },
    );
    document
      .querySelectorAll(".dress h2,.occasion h2,.cl-footer strong")
      .forEach((node) => reveals.observe(node));
    let last = -1;
    function scroll() {
      if (
        innerWidth < 701 ||
        matchMedia("(prefers-reduced-motion: reduce)").matches
      )
        return;
      const box = stack.current!.getBoundingClientRect();
      if (box.top > innerHeight || box.bottom < 0) return;
      const step = Math.max(
        0,
        Math.min(
          styleCards.length - 1,
          Math.floor(
            ((innerHeight * 0.85 - box.top) /
              (box.height + innerHeight * 0.4)) *
              styleCards.length,
          ),
        ),
      );
      if (step !== last) {
        last = step;
        setDeck((d) =>
          step === d.card
            ? d
            : {
                card: step,
                previous: d.card,
                direction: Math.sign(step - d.card),
              },
        );
      }
    }
    window.addEventListener("scroll", scroll, { passive: true });
    return () => {
      observer.disconnect();
      reveals.disconnect();
      window.removeEventListener("scroll", scroll);
    };
  }, []);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) setRotationPaused(true);
    const observer = new IntersectionObserver(([entry]) =>
      setCollectionVisible(entry.isIntersecting),
    );
    observer.observe(collectionSection.current!);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!collectionVisible || rotationPaused || collectionHovered || collectionFocused) return;
    const timer = window.setTimeout(() => {
      setCollection((collection + 1) % categories.length);
    }, 4500);
    return () => window.clearTimeout(timer);
  }, [collection, collectionVisible, rotationPaused, collectionHovered, collectionFocused]);

  const change = (d: number) =>
    setDeck(({ card }) => ({
      card: (card + d + styleCards.length) % styleCards.length,
      previous: card,
      direction: d,
    }));
  return (
    <div className="editorial">
      <section className="cover">
        <h1>
          STYLE <em>IN FULL</em> COLOR
        </h1>
        <div className="strap">
          <p>
            Contemporary fashion and{" "}
            <br />
            accessories for the modern Nigerian.
          </p>
          <p>
            Bold pieces. Refined details.{" "}
            <br />
            All you.
          </p>
        </div>
        <div className="scarlet"></div>
        <div className="model">
          <Photo
            src={campaign}
            priority
            alt="Preview campaign model in a scarlet suit"
          />
        </div>
        <div className="lead-card">
          <Link href="/shop?category=clothing">
            <figure key={slide} className="arrival-photo">
              <Photo {...arrivals[slide]} priority={slide === 0} sizes="(max-width:700px) 29vw, 25vw" />
            </figure>
            <b>
              New arrivals <i><ArrowUpRight size={12} aria-hidden /></i>
            </b>
          </Link>
          <p>
            Modern silhouettes, rich textures
            <br />
            and statement pieces.
          </p>
          <Link className="pill" href="/shop">
            Shop the Edit <ArrowRight size={14} aria-hidden />
          </Link>
        </div>
        <div className="side-card">
          <Link href={"/shop/" + picks[[1, 2, 3][slide]].id}>
            <figure>
              <Photo src={picks[[1, 2, 3][slide]].images[0]} />
            </figure>
            <b>
              {["Bags & accessories", "Jewelry", "Shoes"][slide]} <i><ArrowUpRight size={12} aria-hidden /></i>
            </b>
          </Link>
          <div className="indicators">
            {arrivals.map((_, i) => (
              <button
                key={i}
                aria-label={"Editorial slide " + (i + 1)}
                aria-pressed={slide === i}
                onClick={() => setSlide(i)}
              />
            ))}
          </div>
        </div>
        <small className="preview-note">Preview campaign image</small>
      </section>
      <div className="ticker" ref={strip}>
        <div
          style={{
            animationPlayState: paused || !visible ? "paused" : "running",
          }}
        >
          {[0, 1].map((k) => (
            <nav key={k} aria-hidden={k === 1}>
              {categories.map((category) => {
                const Icon = categoryIcons[category.id];
                return (
                  <Link
                    tabIndex={k ? -1 : 0}
                    key={category.id}
                    href={"/shop?category=" + category.id}
                  >
                    <Icon aria-hidden strokeWidth={2.8} />
                    <span>{category.name}</span>
                  </Link>
                );
              })}
            </nav>
          ))}
        </div>
        <button
          aria-label={paused ? "Play categories" : "Pause categories"}
          onClick={() => pause(!paused)}
        >
          {paused ? <Play size={14} aria-hidden /> : <Pause size={14} aria-hidden />}
        </button>
      </div>
      <section id="the-edit" className="dress">
        <figure key={portrait}>
          <Photo {...dressLooks[portrait]} sizes="(max-width:700px) 49vw, 47vw" />
        </figure>
        <div>
          <h2>
            Dress like
            <br />
            yourself.
          </h2>
          <p>
            Tailored, expressive pieces that move with your style, your culture
            and your everyday life.
          </p>
          <div className="thumbs">
            {dressLooks.map((look, i) => (
              <button
                key={look.src}
                aria-label={look.alt}
                aria-pressed={portrait === i}
                onClick={() => setPortrait(i)}
              >
                <Photo {...look} alt="" sizes="(max-width:700px) 14vw, 13vw" />
              </button>
            ))}
          </div>
        </div>
      </section>
      <section ref={stack} className="motion-edit" id="style-edit">
        <h2>The Style Edit.</h2>
        <figure className="motion-banner">
          <Photo src="/images/cl-146.webp" alt="Gold statement earring styled with a sage top" />
        </figure>
        <p>Statement pieces for whatever’s on your calendar.</p>
        <strong aria-hidden>THE　　 EDIT</strong>
        <div className="ribbon" aria-hidden>
          <div className="ribbon-track" style={{ animationPlayState: ribbonPaused || !ribbonVisible ? "paused" : "running" }}>
            {[0, 1].map((copy) => (
              <div className="ribbon-group" key={copy}>
                {ribbonRepeats.map((repeat) => <span key={repeat}>CHIAMÉ LUXIVA <b>✶</b></span>)}
              </div>
            ))}
          </div>
        </div>
        <div
          className="stack"
          onTouchStart={(e) => {
            touch.current = e.touches[0].clientX;
          }}
          onTouchEnd={(e) => {
            const dx = e.changedTouches[0].clientX - touch.current;
            if (Math.abs(dx) > 36) change(dx < 0 ? 1 : -1);
          }}
        >
          {[2, 1, 0].map((d) => (
            <figure
              key={card + "-" + d}
              style={{ rotate: ["3deg", "-5deg", "7deg"][d] }}
            >
              <Photo {...styleCards[(card + d) % styleCards.length]} sizes="(max-width:700px) 44vw, 30vw" />
            </figure>
          ))}
          {deck.previous !== card && (
            <figure
              aria-hidden
              key={deck.previous + "to" + card}
              className={"departing " + (deck.direction < 0 ? "reverse" : "")}
            >
              <Photo {...styleCards[deck.previous]} sizes="(max-width:700px) 44vw, 30vw" />
            </figure>
          )}
        </div>
        <button aria-label="Previous campaign card" onClick={() => change(-1)}>
          ←
        </button>
        <button aria-label="Next campaign card" onClick={() => change(1)}>
          →
        </button>
        <aside>
          For plans worth dressing up for.
        </aside>
        <aside>
          Wear it your way.
        </aside>
        <small>{String(card + 1).padStart(2, "0")} / {String(styleCards.length).padStart(2, "0")}</small>
        <button
          type="button"
          className="ribbon-control"
          aria-label={ribbonPaused ? "Play ribbon animation" : "Pause ribbon animation"}
          onClick={() => setRibbonPaused(!ribbonPaused)}
        >
          {ribbonPaused ? <Play size={15} aria-hidden /> : <Pause size={15} aria-hidden />}
        </button>
      </section>
      <section className="trio">
        {picks.slice(0, 3).map((p, i) => (
          <article key={p.id}>
            <strong>0{i + 1}</strong>
            <div>
              <Link href={"/shop/" + p.id}>
                <figure>
                  <Photo src={p.images[0]} alt={p.title} />
                </figure>
                <b>
                  {p.title} <i>→</i>
                </b>
              </Link>
              <small>{p.kind}</small>
              {p.variations?.length ? (
                <Link className="trio-action" href={"/shop/" + p.id}>
                  Choose options ↗
                </Link>
              ) : (
                <button
                  className="trio-action"
                  onClick={() => {
                    add(p);
                    setAddedPiece(p.id);
                  }}
                  aria-label={"Add " + p.title + " to bag"}
                >
                  Add to bag ↗
                </button>
              )}
              <span className="trio-status" role="status">
                {addedPiece === p.id ? "Added to inquiry bag" : ""}
              </span>
            </div>
          </article>
        ))}
      </section>
      <Rack pieces={rack} />
      <section className="occasion">
        <figure>
          <Photo
            src="/images/cl-182.webp"
            alt="Navy evening look styled with sculptural gold earrings"
            frame={[860, 860, 0, 20, 427, 820]}
            sizes="(max-width:700px) 46vw, 43vw"
          />
        </figure>
        <div>
          <h2>The Occasion Edit</h2>
          <p>
            Refined looks for every celebration,
            <br />
            from intimate moments to grand affairs.
          </p>
          <Link className="pill" href="/shop?category=clothing">
            Explore the Edit　→
          </Link>
        </div>
      </section>
      <section
        ref={collectionSection}
        className="collections"
        id="collections"
        onPointerEnter={(event) => { if (event.pointerType === "mouse") setCollectionHovered(true); }}
        onPointerLeave={() => setCollectionHovered(false)}
        onFocus={(event) => setCollectionFocused(!event.target.closest(".collection-rotation"))}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setCollectionFocused(false);
        }}
      >
        <h2>
          Our
          <br />
          collections
        </h2>
        <div>
          {categories.map((c, i) => (
            <button
              key={c.id}
              aria-pressed={collection === i}
              onFocus={() => setCollection(i)}
              onMouseEnter={() => setCollection(i)}
              onClick={() => setCollection(i)}
            >
              <small>0{i + 1}</small>
              {c.name}　→
            </button>
          ))}
        </div>
        <div className="collection-preview">
          <Link className="collection-photo" data-category={activeCategory.id} href={"/shop?category=" + activeCategory.id}>
            <span className="collection-visual" key={activeCategory.id}>
              <Photo
                {...collectionPhotos[activeCategory.id]}
                sizes="(max-width:700px) 50vw, 43vw"
              />
            </span>
            <b>Shop {activeCategory.name} <ArrowUpRight size={13} aria-hidden /></b>
          </Link>
          <button
            type="button"
            className="collection-rotation"
            aria-label={rotationPaused ? "Play collection rotation" : "Pause collection rotation"}
            onClick={() => setRotationPaused(!rotationPaused)}
          >
            {rotationPaused ? <Play size={15} aria-hidden /> : <Pause size={15} aria-hidden />}
          </button>
        </div>
      </section>
    </div>
  );
}
