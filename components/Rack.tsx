"use client";
import Image from "next/image";
import Link from "next/link";
import { useRef, useState, type CSSProperties } from "react";
import { type Product } from "@/lib/catalog";
import { useShop } from "./ShopState";

const garmentDescriptions: Record<string, string> = {
  "cl-055": "Black tee with a red fruit graphic",
  "cl-061": "White tee with a small chest motif",
  "cl-001": "Scarlet off-shoulder dress",
  "cl-005": "Leopard-print trousers",
  "cl-050": "Pink fruit graphic tee",
  "cl-079": "Burgundy evening set",
};

export function Rack({ pieces }: { pieces: Product[] }) {
  const [index, select] = useState(0),
    [drag, setDrag] = useState(0),
    [added, confirm] = useState(""),
    [variant, choose] = useState("");
  const [previous, setPrevious] = useState(0);
  const start = useRef<{ x: number; y: number; id: number } | null>(null),
    moved = useRef(false);
  const { add } = useShop(),
    p = pieces[index],
    n = pieces.length;
  function go(to: number) {
    setPrevious(index);
    select((to + n) % n);
    choose("");
    confirm("");
    setDrag(0);
  }
  return (
    <section className="fitting" id="fitting">
      <h2>
        The
        <br />
        Fitting
        <br />
        Room
      </h2>
      <div
        className={"track" + (drag ? " dragging" : "")}
        role="group"
        aria-label="Garment rack"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
            e.preventDefault();
            go(index + (e.key === "ArrowRight" ? 1 : -1));
          }
        }}
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return;
          start.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
          moved.current = false;
        }}
        onPointerMove={(e) => {
          if (start.current?.id !== e.pointerId) return;
          const dx = e.clientX - start.current.x;
          if (
            !moved.current &&
            Math.abs(e.clientY - start.current.y) > Math.max(8, Math.abs(dx))
          ) {
            start.current = null;
            return;
          }
          if (moved.current || Math.abs(dx) > 8) {
            moved.current = true;
            e.currentTarget.setPointerCapture(e.pointerId);
            setDrag(
              Math.max(
                -1,
                Math.min(1, dx / (e.currentTarget.clientWidth * 0.27)),
              ),
            );
          }
        }}
        onPointerLeave={() => {
          if (!moved.current) start.current = null;
        }}
        onPointerCancel={() => {
          start.current = null;
          setDrag(0);
        }}
        onPointerUp={(e) => {
          if (start.current?.id !== e.pointerId) return;
          start.current = null;
          if (Math.abs(drag) > 0.2) go(index - Math.sign(drag));
          else setDrag(0);
        }}
      >
        <div className="fixed-rail" />
        {pieces.map((item, i) => {
          const slot = (i - index + n) % n;
          const nextSlot = (slot + Math.sign(drag) + n) % n;
          const progress = Math.abs(drag);
          const pos = slot + (nextSlot - slot) * progress;
          const face =
            (slot === 0 ? 1 - progress : 0) + (nextSlot === 0 ? progress : 0);
          // Equal hanger spacing in world space compresses toward the back.
          const depth = pos / (1 + 0.14 * pos);
          const asset = "/fitting/" + item.id.slice(3);
          return (
            <button
              key={item.id}
              className={
                "garment" +
                (i === previous && previous !== index ? " receding" : "")
              }
              aria-label={item.title}
              aria-pressed={index === i}
              onClick={(e) => {
                if (!moved.current || e.detail === 0) go(i);
                moved.current = false;
              }}
              style={
                {
                  "--pos": pos,
                  "--face": face,
                  "--depth": depth,
                  zIndex: Math.round((n - pos) * 10),
                } as CSSProperties
              }
            >
              <div className="hanging-fabric">
                <Image
                  className="rack-side"
                  alt=""
                  draggable={false}
                  fill
                  unoptimized
                  sizes="30vw"
                  src={asset + "-1.webp"}
                />
                <Image
                  className="rack-front"
                  alt=""
                  draggable={false}
                  fill
                  unoptimized
                  sizes="30vw"
                  src={asset + "-0.webp"}
                />
              </div>
            </button>
          );
        })}
      </div>
      <div className="rack-details">
        <small>
          {String(index + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
        </small>
        <div key={p.id} className="detail-turn">
          <div className="rack-title">
            <h3>{p.title}</h3>
            {previous !== index && (
              <h3 className="last-title" aria-hidden="true">
                {pieces[previous].title}
              </h3>
            )}
          </div>
          <p>{garmentDescriptions[p.id] ?? p.kind}</p>
          <p>Price and availability on inquiry.</p>
          {p.variations?.length && (
            <select
              aria-label="Variation"
              value={variant}
              onChange={(e) => choose(e.target.value)}
            >
              <option value="">Choose a variation</option>
              {p.variations.map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          )}
          <button
            disabled={!!p.variations?.length && !variant}
            onClick={() => {
              add(p, 1, variant);
              confirm(p.id);
            }}
          >
            Add to bag ↗
          </button>
          <span role="status">
            {added === p.id ? "Added to inquiry bag" : ""}
          </span>
          <Link href={"/shop/" + p.id}>View details ↗</Link>
        </div>
        <div className="pager">
          <button aria-label="Previous garment" onClick={() => go(index - 1)}>
            ←
          </button>
          <button aria-label="Next garment" onClick={() => go(index + 1)}>
            →
          </button>
        </div>
        <small>
          Preview · illustrated garments. View details for catalogue
          photography.
        </small>
      </div>
    </section>
  );
}
