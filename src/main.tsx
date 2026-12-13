import { useEffect, useRef, useState, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowUpRight,
  ArrowRight,
  ArrowLeft,
  ArrowDown,
  Images,
  Menu,
  X,
  Navigation,
  Phone,
  Moon,
  CalendarDays,
} from "lucide-react";
import { motion, MotionConfig } from "motion/react";
import "@fontsource/anton/latin.css";
import "@fontsource-variable/dm-sans/index.css";
import "./style.css";
import { site, photos, nav, pages, maps, phone, type Photo } from "./data";

import { ResortImage } from "./ResortImage";
import { Visit, directions } from "./Visit";
function Logo() {
  return (
    <a className="logo" href="#home" aria-label="The STRAT home">
      <small>THE</small>STR
      <svg viewBox="0 0 32 40">
        <path fill="currentColor" d="M16 0 32 40 16 29 0 40Z" />
      </svg>
      T
    </a>
  );
}
function Nav({ page }: { page: string }) {
  return (
    <>
      {nav.map((n) => (
        <a
          key={n.id}
          aria-current={page === n.id ? "page" : undefined}
          href={"#" + n.id}
        >
          {n.nav}
        </a>
      ))}
    </>
  );
}
function Modal({
  children,
  close,
  label,
}: {
  children: ReactNode;
  close: () => void;
  label: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const previous = document.activeElement;
    ref.current?.showModal();
    return () => {
      if (previous instanceof HTMLElement)
        previous.focus({ preventScroll: true });
    };
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={label}
      onClose={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="relative">
        <button
          className="circle absolute top-4 right-4 z-10 bg-black/70"
          aria-label="Close"
          onClick={close}
        >
          <X />
        </button>
        {children}
      </div>
    </dialog>
  );
}
const nextDay = (date: string) =>
  date >= "9999-12-30" || date.length > 10
    ? "9999-12-31"
    : new Date(Date.parse(date) + 86400000).toISOString().slice(0, 10);
function Booking({ close }: { close: () => void }) {
  const today = new Date().toLocaleDateString("sv-SE", {
    timeZone: "America/Los_Angeles",
  });
  const [start, setStart] = useState(today),
    [end, setEnd] = useState(nextDay(today));
  const minEnd = nextDay(start || today);
  const nights = (Date.parse(end) - Date.parse(start)) / 86400000;
  return (
    <Modal label="Book a room" close={close}>
      <form
        action="https://reservations.thestrat.com/rooms"
        target="_blank"
        rel="noopener"
        className="p-7 sm:p-12 grid gap-6"
      >
        <span className="eyebrow">The STRAT</span>
        <h2>Book a room</h2>
        <p>
          One room · Choose your dates, then review rates and complete your
          booking on The STRAT’s official reservation site.
        </p>
        <div className="grid sm:grid-cols-2 gap-4">
          <label>
            Check-in
            <input
              required
              type="date"
              name="CheckinDate"
              min={today}
              max="9999-12-30"
              value={start}
              onChange={(e) => {
                const d = e.target.value;
                setStart(d);
                if (d && d >= end) setEnd(nextDay(d));
              }}
            />
          </label>
          <label>
            Check-out
            <input
              required
              type="date"
              min={minEnd}
              max="9999-12-31"
              value={end}
              onChange={(e) => setEnd(e.target.value)}
            />
          </label>
        </div>
        <label>
          Adults
          <select name="Adults_1" defaultValue="2">
            {[1, 2, 3, 4].map((i) => (
              <option key={i}>{i}</option>
            ))}
          </select>
        </label>
        {Object.entries({
          LOS: nights > 0 ? nights : 1,
          Rooms: 1,
          Children_1: 0,
          locale: "en",
          flow: "tf",
          Currency: "USD",
          multi: "false",
        }).map(([name, value]) => (
          <input key={name} type="hidden" name={name} value={value} />
        ))}
        <output className="info text-sm" aria-live="polite">
          <Moon />
          {nights > 0
            ? `${nights} night${nights === 1 ? "" : "s"} · Check-in 3 PM · Check-out 11 AM`
            : "Choose a check-out date after arrival."}
        </output>
        <button className="btn">
          Check availability <ArrowUpRight />
        </button>
        <small>Independent proposal · No reservations are made here.</small>
      </form>
    </Modal>
  );
}
function Controls({
  index,
  total,
  change,
}: {
  index: number;
  total: number;
  change: (i: number) => void;
}) {
  return (
    <div className="flex items-center gap-3 controls">
      <button
        aria-label="Previous slide"
        className="circle"
        onClick={() => change((index + total - 1) % total)}
      >
        <ArrowLeft />
      </button>
      <button
        aria-label="Next slide"
        className="circle"
        onClick={() => change((index + 1) % total)}
      >
        <ArrowRight />
      </button>
      <span className="ml-3">{String(index + 1).padStart(2, "0")}</span>
      <div className="w-24 h-[2px] bg-white/30">
        <div
          className="bg-accent h-full transition-all"
          style={{ width: `${(100 * (index + 1)) / total}%` }}
        />
      </div>
      <span className="text-white/65">{String(total).padStart(2, "0")}</span>
    </div>
  );
}
const slides = [
  [
    "exterior",
    "Vegas,",
    "Elevated.",
    "The STRAT Hotel, Casino & Tower",
    "Explore Resort",
  ],
  ["stay", "Stay", "in Vegas.", "Rooms at The STRAT", "Explore rooms"],
  ["casino", "Take", "a seat.", "Slots & table games", "Explore casino"],
  [
    "dining",
    "Dinner",
    "above.",
    "Top of the World steakhouse",
    "Explore dining",
  ],
] as const;
function Hero() {
  const [i, set] = useState(0);
  const [pic, line, accent, subtitle, cta] = slides[i];
  return (
    <section className="hero relative isolate overflow-hidden">
      <motion.div
        key={pic}
        initial={{ opacity: 0.6 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        className={"back " + pic}
      >
        <ResortImage photo={pic} fetchPriority="high" />
      </motion.div>
      <div className="wrap h-full flex flex-col">
        <div className="my-auto pt-6">
          <div className="eyebrow">Las Vegas, Nevada</div>
          <div aria-live="polite">
            <h1>
              {line}
              <br />
              <em>{accent}</em>
            </h1>
            <p>{subtitle}</p>
          </div>
          <div className="flex gap-3 sm:gap-4">
            <a className="btn" href={i ? "#" + pic : "#explore"}>
              {cta}
              {i ? <ArrowRight /> : <ArrowDown />}
            </a>
            <a className="btn outlineBtn" href="#gallery">
              <Images />
              View Gallery
            </a>
          </div>
        </div>
        <div className="flex justify-between items-center">
          <Controls index={i} total={slides.length} change={set} />
          <a
            className="heroRoute"
            href={directions()}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Get directions to The STRAT"
          >
            <Navigation size={18} />
            <span>Get directions</span>
          </a>
        </div>
      </div>
    </section>
  );
}
function Cards({ current }: { current?: string }) {
  return (
    <section
      id="explore"
      aria-label="Explore the resort"
      className={
        current
          ? "related grid sm:grid-cols-3 gap-[2px]"
          : "grid grid-cols-2 lg:grid-cols-4 gap-[2px]"
      }
    >
      {pages
        .filter((p) => p.id !== current)
        .map((p) => (
          <a href={"#" + p.id} key={p.id} className="tile group">
            <ResortImage
              photo={p.id}
              alt=""
              sizes={
                p.id === "tower" ? undefined : "(min-width:1024px) 42vw, 80vw"
              }
            />
            <h3>
              {p.title}
              <ArrowUpRight />
            </h3>
          </a>
        ))}
    </section>
  );
}
const groups: Record<string, Photo[]> = {
  All: Object.keys(photos) as Photo[],
  Resort: ["exterior", "casino", "pool", "visit"],
  Tower: ["tower", "deck"],
  Rooms: ["stay", "queen"],
  Dining: ["dining", "steak"],
};
function PhotoViewer({
  list,
  index: i,
  change: set,
  close,
}: {
  list: Photo[];
  index: number;
  change: (n: number) => void;
  close: () => void;
}) {
  const touch = useRef<number | null>(null);
  const rail = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const current = rail.current?.querySelector("button[aria-pressed=true]");
    current?.scrollIntoView({
      block: "nearest",
      inline: "nearest",
      behavior: "instant",
    });
  }, [i]);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.key === "ArrowLeft") set((i + list.length - 1) % list.length);
      if (e.key === "ArrowRight") set((i + 1) % list.length);
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [i, list.length, set]);
  return (
    <Modal label="Photo viewer" close={close}>
      <ResortImage
        className="viewer touch-pan-y"
        onTouchStart={(e) =>
          (touch.current = e.touches.length === 1 ? e.touches[0].clientX : null)
        }
        onTouchEnd={(e) => {
          if (touch.current === null) return;
          const dx = e.changedTouches[0].clientX - touch.current;
          touch.current = null;
          if (Math.abs(dx) > 48)
            set((i + (dx < 0 ? 1 : -1) + list.length) % list.length);
        }}
        photo={list[i]}
      />
      <div className="flex flex-wrap justify-between items-center gap-4 p-5">
        <strong aria-live="polite">{photos[list[i]]}</strong>
        <Controls index={i} total={list.length} change={set} />
      </div>
      <div className="rail" ref={rail}>
        {list.map((p, n) => (
          <button
            key={p}
            aria-label={photos[p]}
            aria-pressed={n === i}
            onClick={() => set(n)}
          >
            <ResortImage photo={p} sizes="88px" alt="" />
          </button>
        ))}
      </div>
    </Modal>
  );
}
function Gallery() {
  const [group, filter] = useState("All");
  const list = groups[group];
  const [i, set] = useState<number | null>(null);
  return (
    <section className="wrap py-16">
      <div className="eyebrow">The STRAT</div>
      <h1>Gallery</h1>
      <div className="filters" role="group" aria-label="Filter photos">
        {Object.keys(groups).map((name) => (
          <button
            key={name}
            aria-pressed={group === name}
            onClick={() => filter(name)}
          >
            {name} <small>{groups[name].length}</small>
          </button>
        ))}
      </div>
      <div className="album" data-group={group}>
        {list.map((p, n) => (
          <button key={p} className="tile" onClick={() => set(n)}>
            <ResortImage
              photo={p}
              alt=""
              sizes={
                p === "tower" ? undefined : "(min-width: 750px) 48vw, 95vw"
              }
            />
            <strong>
              {photos[p]}
              <Images />
            </strong>
          </button>
        ))}
      </div>
      <a
        className="btn mt-10"
        target="_blank"
        rel="noopener noreferrer"
        href={maps}
      >
        More on Google Maps <ArrowUpRight />
      </a>
      {i !== null && (
        <PhotoViewer
          list={list}
          index={i}
          change={set}
          close={() => set(null)}
        />
      )}
    </section>
  );
}
const collections: Record<(typeof pages)[number]["id"], Photo[]> = {
  stay: ["stay", "queen", "pool"],
  casino: ["casino", "visit", "exterior"],
  tower: ["tower", "deck", "exterior"],
  dining: ["dining", "steak"],
};
function Detail({
  item,
  book,
}: {
  item: (typeof pages)[number];
  book: () => void;
}) {
  const [photo, setPhoto] = useState<number | null>(null);
  const collection = collections[item.id];
  return (
    <>
      <section className="wrap split detail">
        <div>
          <a href="#home" className="info mb-10 text-sm">
            <ArrowLeft />
            Back to resort
          </a>
          <div className="eyebrow">The STRAT Las Vegas</div>
          <h1>{item.title}</h1>
          <p>{item.intro}</p>
          {"link" in item ? (
            <a
              className="btn mt-8"
              target="_blank"
              rel="noopener noreferrer"
              href={site + item.link}
            >
              {item.action}
              <ArrowUpRight />
            </a>
          ) : (
            <button className="btn mt-8" onClick={book}>
              {item.action}
              <CalendarDays />
            </button>
          )}
        </div>
        <button className="featurePhoto" onClick={() => setPhoto(0)}>
          <ResortImage photo={item.id} />
          <span>
            <Images size={18} /> View {collection.length} photos
          </span>
        </button>
        {photo !== null && (
          <PhotoViewer
            list={collection}
            index={photo}
            change={setPhoto}
            close={() => setPhoto(null)}
          />
        )}
      </section>
      <section className="wrap grid md:grid-cols-3 gap-10 pb-20">
        {item.details.map(([title, copy], index) => (
          <div className="border-t border-white/25 pt-6" key={title}>
            <span className="chapter">
              {String(index + 1).padStart(2, "0")}
            </span>
            <h3 className="mb-4">{title}</h3>
            <p>{copy}</p>
            {index === 2 &&
              (item.id === "tower" ? (
                <a className="info more" href="#dining">
                  Explore dining <ArrowRight />
                </a>
              ) : item.id === "stay" ? (
                <a className="info more" href="#visit">
                  Plan your visit <Navigation />
                </a>
              ) : (
                <a className="info more" href={phone}>
                  Call the hotel <Phone />
                </a>
              ))}
          </div>
        ))}
      </section>
      <div className="wrap eyebrow mb-7">More at The STRAT</div>
      <Cards current={item.id} />
    </>
  );
}
function App() {
  const [page, setPage] = useState(location.hash.slice(1)),
    [menu, toggle] = useState(false),
    [booking, book] = useState(false);
  useEffect(() => {
    function move() {
      const id = location.hash.slice(1);
      setPage(id);
      toggle(false);
      book(false);
      if (id === "explore")
        requestAnimationFrame(() =>
          document.getElementById(id)?.scrollIntoView(),
        );
      else window.scrollTo({ top: 0, behavior: "instant" });
    }
    window.addEventListener("hashchange", move);
    move();
    return () => window.removeEventListener("hashchange", move);
  }, []);
  useEffect(() => {
    if (!menu) return;
    document
      .querySelector<HTMLElement>("nav.open a")
      ?.focus({ preventScroll: true });
    const dismiss = (e: Event) => {
      if (e.target instanceof Element && !e.target.closest("header"))
        toggle(false);
    };
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
    };
  }, [menu]);
  const item = pages.find((p) => p.id === page);
  useEffect(() => {
    if (page && page !== "explore")
      document
        .querySelector<HTMLElement>("main")
        ?.focus({ preventScroll: true });
    document.title =
      (nav.find((n) => n.id === page)?.nav ?? "Las Vegas") +
      " | The STRAT Hotel, Casino & Tower — Proposal";
  }, [page]);
  return (
    <MotionConfig reducedMotion="user">
      <header
        id="home"
        onKeyDown={(e) => {
          if (e.key === "Escape" && menu) {
            toggle(false);
            document
              .querySelector<HTMLElement>('[aria-controls="navigation"]')
              ?.focus();
          }
        }}
      >
        <div
          className="wrap flex items-center justify-between"
          onClick={(e) => {
            if ((e.target as Element).closest("a")) toggle(false);
          }}
        >
          <Logo />
          <nav
            id="navigation"
            className={menu ? "open" : ""}
            onClick={() => toggle(false)}
          >
            <Nav page={page} />
          </nav>
          <button
            className="btn"
            onClick={() => {
              toggle(false);
              book(true);
            }}
          >
            Book a Room <ArrowUpRight />
          </button>
          <button
            className="lg:hidden ml-4"
            aria-controls="navigation"
            aria-expanded={menu}
            aria-label="Menu"
            onClick={() => toggle(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      <main tabIndex={-1}>
        {item ? (
          <Detail key={item.id} item={item} book={() => book(true)} />
        ) : page === "gallery" ? (
          <Gallery />
        ) : page === "visit" ? (
          <Visit standalone />
        ) : (
          <>
            <Hero />
            <Cards />
            <section className="wrap split">
              <div>
                <div className="eyebrow">The resort</div>
                <h2>Above the Strip</h2>
                <p>
                  The STRAT Hotel, Casino & Tower is a four-star casino hotel on
                  Las Vegas Boulevard. Spend the afternoon by the rooftop pool,
                  then head up the 1,149-foot observation tower to watch the
                  city light up.
                </p>
                <a className="btn mt-8" href="#tower">
                  Explore the tower <ArrowRight />
                </a>
              </div>
              <a href="#dining" className="featurePhoto">
                <ResortImage
                  loading="lazy"
                  photo="steak"
                  sizes="(min-width:1024px) 45vw, 95vw"
                />
                <span>
                  Top of the World <ArrowUpRight size={18} />
                </span>
              </a>
            </section>
            <Visit />
          </>
        )}
      </main>
      <footer>
        <div className="wrap">
          <div className="flex flex-wrap gap-8 items-center justify-between">
            <Logo />
            <div className="flex flex-wrap gap-5">
              <Nav page={page} />
            </div>
            <a
              target="_blank"
              rel="noopener noreferrer"
              href={site}
              className="info"
            >
              Official website <ArrowUpRight />
            </a>
          </div>
          <div className="footerContacts flex flex-wrap gap-6">
            <a
              className="info"
              href={directions()}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Navigation /> Get directions
            </a>
            <a className="info" href={phone}>
              <Phone />
              (800) 998-6937
            </a>
          </div>
          <p className="mt-10 text-sm">
            Independent website proposal by KERIFEM DIGITAL VENTURES. Not
            commissioned or approved by The STRAT. Photography: The STRAT.
          </p>
        </div>
      </footer>
      {booking && <Booking close={() => book(false)} />}
    </MotionConfig>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
