"use client";
import {
  ArrowRight, ArrowUpRight, Footprints, Gem, Pause, Play, Shirt, ShoppingBag,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { categories, type Product } from "@/lib/catalog";
import { useShop } from "./ShopState";
import { Rack } from "./Rack";

const campaign = "/campaign-preview.webp";
const categoryIcons = { clothing: Shirt, jewelry: Gem, bags: ShoppingBag, shoes: Footprints };
const arrivals = [
  { src: "/images/cl-028.webp", alt: "Gold halter dress", crop: "gold-front" },
  { src: "/images/cl-079.webp", alt: "Burgundy evening set", crop: "burgundy-front" },
  { src: "/images/cl-050.webp", alt: "Pink graphic tee" },
];
const dressLooks = [
  { src: "/images/cl-050.webp", alt: "Pink graphic tee styled with denim shorts", crop: "streetwear" },
  { src: "/images/cl-137.webp", alt: "Gold necklace and earrings set", crop: "gold-jewelry" },
  { src: "/images/cl-055.webp", alt: "Black graphic tee with denim shorts", crop: "streetwear" },
];
const collectionPhotos = {
  clothing: { src: "/images/cl-005.webp", alt: "Ivory polo styled with dark trousers", crop: "collection-outfit" },
  jewelry: { src: "/images/cl-083.webp", alt: "Silver-tone necklace and earrings on a black display" },
  bags: { src: "/images/cl-071.webp", alt: "Pink top-handle bag on display" },
  shoes: { src: "/images/cl-236.webp", alt: "Pink embellished sandals" },
};
function Photo({
  src,
  alt = "",
  priority = false,
  crop,
  sizes = "(max-width:700px) 85vw, 44vw",
}: {
  src: string;
  alt?: string;
  priority?: boolean;
  crop?: string;
  sizes?: string;
}) {
  return (
    <Image
      fill
      priority={priority}
      draggable={false}
      sizes={sizes}
      className={crop ? "crop-" + crop : undefined}
      src={src}
      alt={alt}
    />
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
  const photos = ["/edit-0.webp", "/edit-1.webp", "/edit-2.webp"],
    cards = [...photos, campaign, "/images/cl-028.webp"];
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
          4,
          Math.floor(
            ((innerHeight * 0.85 - box.top) /
              (box.height + innerHeight * 0.4)) *
              5,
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
      card: (card + d + cards.length) % cards.length,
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
              <Photo {...arrivals[slide]} sizes="(max-width:700px) 29vw, 25vw" />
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
      <section ref={stack} className="motion-edit">
        <h2>The Style Edit.</h2>
        <figure className="motion-banner">
          <Photo src={photos[1]} />
        </figure>
        <p>Statement pieces for whatever’s on your calendar.</p>
        <strong aria-hidden>THE　　 EDIT</strong>
        <div className="ribbon" aria-hidden>
          CHIAMÉ LUXIVA　✶　CHIAMÉ LUXIVA　✶　CHIAMÉ LUXIVA　✶　CHIAMÉ LUXIVA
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
              <Photo src={cards[(card + d) % cards.length]} />
            </figure>
          ))}
          {deck.previous !== card && (
            <figure
              aria-hidden
              key={deck.previous + "to" + card}
              className={"departing " + (deck.direction < 0 ? "reverse" : "")}
            >
              <Photo src={cards[deck.previous]} />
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
        <small>0{card + 1} / 05</small>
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
          <Photo src={photos[1]} />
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
          <Link className="collection-photo" href={"/shop?category=" + activeCategory.id}>
            <Photo
              key={activeCategory.id}
              {...collectionPhotos[activeCategory.id]}
              sizes="(max-width:700px) 50vw, 43vw"
            />
            <b>Shop {activeCategory.name} ↗</b>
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
