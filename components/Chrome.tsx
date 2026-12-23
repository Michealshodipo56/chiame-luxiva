"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Heart, Menu, MessageCircle, Search, ShoppingBag } from "lucide-react";
import { useEffect, useState } from "react";
import { categories, email, phone, phoneDisplay } from "@/lib/catalog";
import { useShop } from "./ShopState";

export function Wordmark() {
  return (
    <span className="wordmark">
      CHIAMÉ<small>LUXIVA</small>
    </span>
  );
}
export function Header() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const { items } = useShop();
  const count = items.reduce((sum, item) => sum + item.quantity, 0);
  useEffect(() => {
    setOpen(false);
  }, [path]);
  useEffect(() => {
    if (!open) return;
    const trigger = document.querySelector<HTMLButtonElement>(".menu-button");
    const links = Array.from(
      document.querySelectorAll<HTMLAnchorElement>("#site-nav a"),
    );
    links[0]?.focus();
    function key(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
        trigger?.focus();
      }
      if (
        e.key === "Tab" &&
        e.shiftKey &&
        document.activeElement === links[0]
      ) {
        e.preventDefault();
        trigger?.focus();
      } else if (
        e.key === "Tab" &&
        !e.shiftKey &&
        document.activeElement === trigger
      ) {
        e.preventDefault();
        links[0]?.focus();
      }
    }
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, [open]);
  return (
    <header className={path === "/" ? "header overlay" : "header interior-header"}>
      <Link href="/" aria-label="CHIAMÉ LUXIVA home">
        <Wordmark />
      </Link>
      <nav
        aria-label="Main"
        id="site-nav"
        className={open ? "nav open" : "nav"}
      >
        {(path === "/"
          ? [
              ["Home", "/"],
              ["Shop", "/shop"],
              ["New in", "/#the-edit"],
              ["Collections", "/#collections"],
              ["Contact", "/contact"],
            ]
          : [
              ["Shop", "/shop"],
              ["The Edit", "/#the-edit"],
              ["Style Lab", "/studio"],
              ["Contact", "/contact"],
            ]
        ).map(([label, href]) => (
          <Link
            key={label}
            href={href}
            aria-current={path !== "/" && (path === href || (href === "/shop" && path.startsWith("/shop/"))) ? "page" : undefined}
            onClick={() => setOpen(false)}
          >
            {label}
          </Link>
        ))}
        <Link href="/inquiry" className="menu-bag" onClick={() => setOpen(false)} aria-label={`Inquiry bag, ${count} selected pieces`}>
          <ShoppingBag size={18} aria-hidden />
          <span>Inquiry bag ({count})</span>
        </Link>
      </nav>
      <div className="header-actions">
        <Link href="/shop?search=1" aria-label="Search the catalogue">
          <Search />
        </Link>
        <Link href="/shop?saved=1" aria-label="Saved pieces">
          <Heart />
        </Link>
        <Link href="/contact" aria-label="Contact the boutique">
          <MessageCircle />
        </Link>
        <button
          type="button"
          className="menu-button"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="site-nav"
          onClick={() => setOpen(!open)}
        >
          <Menu />
        </button>
      </div>
    </header>
  );
}
export function Footer() {
  const path = usePathname();
  if (path === "/")
    return (
      <footer className="cl-footer">
        <nav>
          <Link href="/">
            <Wordmark />
          </Link>
          <Link href="/shop">Shop</Link>
          <Link href="/studio">Style Lab</Link>
          <Link href="/contact">Contact</Link>
          <Link href="/inquiry">Bag ↗</Link>
        </nav>
        <strong aria-hidden>CHIAMÉ LUXIVA</strong>
      </footer>
    );
  return (
    <footer className="footer interior-footer">
      <div className="footer-top">
        <Link href="/">
          <Wordmark />
        </Link>
        <p>
          Fashion and accessories.
          <br />
          Curated in Nigeria.
        </p>
        <div>
          {categories.map((c) => (
            <Link key={c.id} href={"/shop?category=" + c.id}>
              {c.name}
            </Link>
          ))}
        </div>
        <div>
          <Link href="/studio">
            Style Lab <ArrowUpRight size={14} />
          </Link>
          <Link href="/contact">
            Contact <ArrowUpRight size={14} />
          </Link>
          <a href={"tel:" + phone}>{phoneDisplay}</a>
          <a href={"mailto:" + email}>{email}</a>
        </div>
      </div>
      <strong className="interior-footer-wordmark" aria-hidden>CHIAMÉ LUXIVA</strong>
      <div className="footer-base">
        © {new Date().getFullYear()} CHIAMÉ LUXIVA{" "}
        <a href="#top">Back to top ↑</a>
      </div>
    </footer>
  );
}

export function FloatingContact() {
  return (
    <Link href="/contact" className="floating-contact" aria-label="Contact the boutique">
      <MessageCircle size={22} aria-hidden />
      <span>Contact</span>
    </Link>
  );
}
