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
  MapPin,
  Phone,
  Clock,
  CalendarDays,
} from "lucide-react";
import { motion, MotionConfig } from "motion/react";
import "@fontsource/anton/latin.css";
import "@fontsource-variable/dm-sans/index.css";
import "./style.css";
import {
  site,
  photos,
  nav,
  pages,
  maps,
  phone,
  directions,
  type Photo,
} from "./data";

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
    ref.current?.showModal();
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
  new Date(Date.parse(date) + 86400000).toISOString().slice(0, 10);
function Booking({ close }: { close: () => void }) {
  const today = new Date().toLocaleDateString("sv-SE", {
    timeZone: "America/Los_Angeles",
  });
  const [start, setStart] = useState(today),
    [end, setEnd] = useState(nextDay(today));
  const minEnd = nextDay(start || today);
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
          LOS: (Date.parse(end) - Date.parse(start)) / 86400000 || 1,
          Rooms: 1,
          Children_1: 0,
          locale: "en",
          flow: "tf",
          Currency: "USD",
          multi: "false",
        }).map(([name, value]) => (
          <input key={name} type="hidden" name={name} value={value} />
        ))}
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
      <span className="ml-3">0{index + 1}</span>
      <div className="w-24 h-[2px] bg-white/30">
        <div
          className="bg-accent h-full transition-all"
          style={{ width: `${(100 * (index + 1)) / total}%` }}
        />
      </div>
      <span className="text-white/65">0{total}</span>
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
      <motion.img
        key={pic}
        initial={{ opacity: 0.6 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        className={"back " + pic}
        src={pic + ".webp"}
        alt={photos[pic]}
      />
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
        <Controls index={i} total={slides.length} change={set} />
      </div>
    </section>
  );
}
function Cards() {
  return (
    <section
      id="explore"
      aria-label="Explore the resort"
      className="grid grid-cols-2 lg:grid-cols-4 gap-[2px]"
    >
      {pages.map((p) => (
        <a href={"#" + p.id} key={p.id} className="tile group">
          <img src={p.id + ".webp"} alt="" />
          <h3>
            {p.title}
            <ArrowUpRight />
          </h3>
        </a>
      ))}
    </section>
  );
}
function Visit({ standalone = false }: { standalone?: boolean }) {
  const Title = standalone ? "h1" : "h2";
  return (
    <section className="wrap split">
      <img src="visit.webp" alt={photos.visit} />
      <div>
        <div className="eyebrow">Las Vegas, Nevada</div>
        <Title>Plan your visit</Title>
        <p>
          Find The STRAT at the north end of the Strip, two miles from the
          Fremont Street Experience. Paid parking is available.
        </p>
        <div className="grid gap-5 my-8">
          <a className="info" href={maps}>
            <MapPin />
            2000 Las Vegas Blvd S, Las Vegas, NV 89104
          </a>
          <a className="info" href={phone}>
            <Phone />
            (800) 998-6937
          </a>
          <div className="info">
            <Clock />
            Check-in 3:00 PM · Check-out 11:00 AM
          </div>
        </div>
        <a className="btn" href={directions}>
          Get directions <ArrowUpRight />
        </a>
      </div>
    </section>
  );
}
function Gallery() {
  const list = Object.keys(photos) as Photo[];
  const [i, set] = useState<number | null>(null);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (i === null) return;
      if (e.key === "ArrowLeft") set((i + list.length - 1) % list.length);
      if (e.key === "ArrowRight") set((i + 1) % list.length);
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [i, list.length]);
  return (
    <section className="wrap py-16">
      <div className="eyebrow">The STRAT</div>
      <h1>Gallery</h1>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {list.map((p, n) => (
          <button key={p} className="tile" onClick={() => set(n)}>
            <img src={p + ".webp"} alt="" />
            <strong>
              {photos[p]}
              <Images />
            </strong>
          </button>
        ))}
      </div>
      <a className="btn mt-10" href={maps}>
        More on Google Maps <ArrowUpRight />
      </a>
      {i !== null && (
        <Modal label="Photo viewer" close={() => set(null)}>
          <img
            className="max-h-[70vh] w-full object-contain"
            src={list[i] + ".webp"}
            alt={photos[list[i]]}
          />
          <div className="flex flex-wrap justify-between items-center gap-4 p-5">
            <strong>{photos[list[i]]}</strong>
            <Controls index={i} total={list.length} change={set} />
          </div>
        </Modal>
      )}
    </section>
  );
}
function Detail({
  item,
  book,
}: {
  item: (typeof pages)[number];
  book: () => void;
}) {
  return (
    <>
      <section className="wrap split">
        <div>
          <div className="eyebrow">The STRAT Las Vegas</div>
          <h1>{item.title}</h1>
          <p>{item.intro}</p>
          {"link" in item ? (
            <a className="btn mt-8" href={site + item.link}>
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
        <img src={item.id + ".webp"} alt={photos[item.id]} />
      </section>
      <section className="wrap grid md:grid-cols-3 gap-10 pb-20">
        {item.details.map(([title, copy]) => (
          <div className="border-t border-white/25 pt-6" key={title}>
            <h3 className="mb-4">{title}</h3>
            <p>{copy}</p>
          </div>
        ))}
      </section>
      <Cards />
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
      if (id === "explore") document.getElementById(id)?.scrollIntoView();
      else window.scrollTo({ top: 0, behavior: "instant" });
    }
    window.addEventListener("hashchange", move);
    move();
    return () => window.removeEventListener("hashchange", move);
  }, []);
  const item = pages.find((p) => p.id === page);
  useEffect(() => {
    document.title =
      (nav.find((n) => n.id === page)?.nav ?? "Las Vegas") +
      " | The STRAT Hotel, Casino & Tower — Proposal";
  }, [page]);
  return (
    <MotionConfig reducedMotion="user">
      <header
        id="home"
        onKeyDown={(e) => {
          if (e.key === "Escape") toggle(false);
        }}
      >
        <div
          className="wrap flex items-center justify-between"
          onClick={(e) => {
            if ((e.target as Element).closest("a")) toggle(false);
          }}
        >
          <Logo />
          <nav className={menu ? "open" : ""} onClick={() => toggle(false)}>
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
            aria-expanded={menu}
            aria-label="Menu"
            onClick={() => toggle(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      <main>
        {item ? (
          <Detail item={item} book={() => book(true)} />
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
              <img src="steak.webp" alt={photos.steak} />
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
            <a href={site} className="info">
              Official website <ArrowUpRight />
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
