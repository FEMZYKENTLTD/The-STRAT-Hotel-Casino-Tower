import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  Car,
  Footprints,
  TramFront,
  Copy,
  Check,
  Navigation,
  Phone,
  MapPin,
  QrCode,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { ResortImage } from "./ResortImage";
import { maps, phone, hotelName } from "./data";

const address = "2000 Las Vegas Blvd S, Las Vegas, NV 89104";
const modes = [
  ["driving", "Drive", "d", Car],
  ["walking", "Walk", "w", Footprints],
  ["transit", "Transit", "r", TramFront],
] as const;
export function directions(mode = "driving") {
  const destination = `${hotelName}, ${address}`;
  return `https://www.google.com/maps/dir/?${new URLSearchParams({ api: "1", destination, travelmode: mode })}`;
}
const clock = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Los_Angeles",
  hour: "numeric",
  minute: "2-digit",
  timeZoneName: "short",
});
function VegasTime() {
  const [now, set] = useState(new Date());
  useEffect(() => {
    const timer = setInterval(() => set(new Date()), 10000);
    return () => clearInterval(timer);
  }, []);
  return (
    <time dateTime={now.toISOString()} className="vegas-time">
      Las Vegas · {clock.format(now)}
    </time>
  );
}
export function Visit({ standalone = false }: { standalone?: boolean }) {
  const Title = standalone ? "h1" : "h2";
  const [index, setIndex] = useState(0);
  const [mode, , flag] = modes[index];
  const [status, setStatus] = useState("");
  const apple = `https://maps.apple.com/?${new URLSearchParams({ daddr: address, dirflg: flag })}`;
  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(address);
      setStatus("Copied");
    } catch {
      setStatus("Select and copy the address below");
    }
  }
  useEffect(() => {
    if (status === "Copied") {
      const timer = setTimeout(() => setStatus(""), 3000);
      return () => clearTimeout(timer);
    }
  }, [status]);
  return (
    <section className="wrap visit">
      <div className="arrival">
        <ResortImage photo="visit" loading={standalone ? "eager" : "lazy"} />
        <VegasTime />
        <div className="arrivalText">
          <div className="eyebrow">North Strip</div>
          <Title>Plan your visit</Title>
          <p>
            The STRAT is two miles from the Fremont Street Experience. Paid
            parking is available.
          </p>
          <dl>
            <div>
              <dt>Check-in</dt>
              <dd>3:00 PM</dd>
            </div>
            <div>
              <dt>Check-out</dt>
              <dd>11:00 AM</dd>
            </div>
          </dl>
        </div>
      </div>
      <div className="routing">
        <div className="eyebrow">Getting here</div>
        <h3>The STRAT</h3>
        <a
          className="info"
          href={maps}
          target="_blank"
          rel="noopener noreferrer"
        >
          <MapPin />
          {address}
          <ArrowUpRight />
        </a>
        <button className="copy info" onClick={copyAddress}>
          {status === "Copied" ? <Check /> : <Copy />}
          <span aria-live="polite">{status || "Copy address"}</span>
        </button>
        {status && status !== "Copied" && (
          <input
            readOnly
            aria-label="Hotel address"
            value={address}
            onFocus={(e) => e.target.select()}
            onClick={(e) => e.currentTarget.select()}
          />
        )}
        <div role="group" aria-label="Travel mode" className="modes">
          {modes.map(([key, label, , Icon], n) => (
            <button
              key={key}
              aria-pressed={n === index}
              onClick={() => setIndex(n)}
            >
              <Icon size={19} />
              {label}
            </button>
          ))}
        </div>
        <a
          className="btn w-full"
          href={directions(mode)}
          target="_blank"
          rel="noopener noreferrer"
        >
          <Navigation />
          Get directions <ArrowUpRight />
        </a>
        <p className="mapNote">
          Choose your starting point in Google Maps or{" "}
          <a href={apple} target="_blank" rel="noopener noreferrer">
            open Apple Maps
          </a>
          .
        </p>
        <details className="scan">
          <summary>
            <QrCode size={19} />
            Scan directions on your phone
          </summary>
          <div className="scanBody">
            <QRCodeSVG
              title="Google Maps directions"
              level="M"
              value={directions(mode)}
              marginSize={4}
              size={224}
            />
            <p>
              Scan with your camera to open {mode} directions to The STRAT in
              Google Maps.
            </p>
          </div>
        </details>
        <a className="info call" href={phone}>
          <Phone /> (800) 998-6937
        </a>
      </div>
    </section>
  );
}
