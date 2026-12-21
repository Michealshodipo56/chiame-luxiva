"use client";
import Link from "next/link";
import { useRef, useState, type CSSProperties } from "react";
import { type Product } from "@/lib/catalog";
import { useShop } from "./ShopState";

export function Rack({ pieces }: { pieces: Product[] }) {
  const [index, select] = useState(0),
    [drag, setDrag] = useState(0),
    [added, confirm] = useState(""),
    [variant, choose] = useState("");
  const start = useRef<number | null>(null),
    moved = useRef(false);
  const { add } = useShop(),
    p = pieces[index],
    n = pieces.length;
  function go(to: number) {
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
        className="track"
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
          start.current = e.clientX;
          moved.current = false;
        }}
        onPointerMove={(e) => {
          if (start.current === null) return;
          const dx = e.clientX - start.current;
          if (Math.abs(dx) > 8) {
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
        onPointerCancel={() => {
          start.current = null;
          setDrag(0);
        }}
        onPointerUp={() => {
          start.current = null;
          if (Math.abs(drag) > 0.2) go(index - Math.sign(drag));
          else setDrag(0);
        }}
      >
        <div className="fixed-rail" />
        {pieces.map((item, i) => {
          const slot = (i - index + n) % n,
            pos = slot + drag,
            width = [193 / 751, 305 / 755, 181 / 756][i];
          return (
            <button
              key={item.id}
              className="garment"
              aria-label={item.title}
              aria-pressed={index === i}
              onClick={() => {
                if (!moved.current) go(i);
                moved.current = false;
              }}
              style={
                {
                  "--pos": pos,
                  "--angle": Math.max(-65, Math.min(62, pos * 54)) + "deg",
                  "--ratio": width,
                  zIndex: n - slot,
                  transitionDuration: drag ? "0s" : undefined,
                } as CSSProperties
              }
            >
              {Array.from({ length: 12 }, (_, j) => {
                const u = (j + 0.5) / 12;
                return (
                  <span
                    key={j}
                    style={{
                      left: (j / 12) * 100 + "%",
                      backgroundImage:
                        "url(/rail-" + item.id.slice(3) + ".webp)",
                      backgroundPosition: (j / 11) * 100 + "% center",
                      transform:
                        "translateZ(" +
                        Math.sin(Math.PI * u) * 14 +
                        "px) rotateY(" +
                        -Math.cos(Math.PI * u) * 15 +
                        "deg)",
                    }}
                  />
                );
              })}
            </button>
          );
        })}
      </div>
      <div className="rack-details">
        <small>{String(index + 1).padStart(2, "0")} / 03</small>
        <div key={p.id} className="detail-turn">
          <h3>{p.title}</h3>
          <p>{p.kind}</p>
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
        <small>Preview · illustrated garment turns</small>
      </div>
    </section>
  );
}
