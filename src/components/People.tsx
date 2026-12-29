import type { CSSProperties, ReactNode } from "react";
import { faceSrc, photos, photoSrc, type PhotoKey } from "@/data/photos";

// The human layer of the site: faces for the members, care teams and advisors that the forecasts are about.
// Every person shown is illustrative stock photography (see data/photos.ts). Never pair these faces with a
// real person's name: testimonials and team bios stay text-only until HCRM supplies real portraits.

const ringColor = { risk: "#D9532F", watch: "#E8B54A", safe: "#00A4E4", none: "transparent" } as const;
export type Ring = keyof typeof ringColor;

/** Round portrait. `gray` (0–1) desaturates it, e.g. a member before HCRM reaches them. */
export function Avatar({
  name,
  size = 40,
  ring = "none",
  gray = 0,
  alt,
  className = "",
  style,
}: {
  name: PhotoKey;
  size?: number;
  ring?: Ring;
  gray?: number;
  /** Defaults to decorative (""). Pass text when the face carries meaning on its own. */
  alt?: string;
  className?: string;
  style?: CSSProperties;
}) {
  const ph = photos[name];
  return (
    <span
      className={`relative inline-block shrink-0 overflow-hidden rounded-full bg-paper2 ${className}`}
      style={{
        width: size,
        height: size,
        boxShadow: ring === "none" ? undefined : `0 0 0 2px #fff, 0 0 0 ${size > 56 ? 5 : 4}px ${ringColor[ring]}`,
        transition: "box-shadow 0.5s ease",
        ...style,
      }}
    >
      <img
        src={faceSrc(ph, size * 2)}
        srcSet={`${faceSrc(ph, size)} 1x, ${faceSrc(ph, size * 2)} 2x`}
        alt={alt ?? ""}
        width={size}
        height={size}
        loading="lazy"
        decoding="async"
        className="h-full w-full object-cover"
        style={{ filter: gray ? `grayscale(${gray}) contrast(${1 + gray * 0.08})` : undefined, transition: "filter 0.4s ease" }}
      />
    </span>
  );
}

/** Overlapping row of faces: "these are the people behind the number". */
export function FacePile({ names, size = 32, className = "" }: { names: PhotoKey[]; size?: number; className?: string }) {
  return (
    <span className={`flex ${className}`} aria-hidden="true">
      {names.map((n, i) => (
        <Avatar key={n} name={n} size={size} className="ring-2 ring-white" style={{ marginLeft: i ? -size * 0.3 : 0, zIndex: names.length - i }} />
      ))}
    </span>
  );
}

/** Annotation chip with a face, the people-first sibling of Photo's <Tag>. */
export function FaceTag({
  face,
  label,
  value,
  ring = "safe",
  dark,
  className = "",
  style,
}: {
  face: PhotoKey;
  label: string;
  value: ReactNode;
  ring?: Ring;
  dark?: boolean;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <div
      className={`flex items-center gap-3 rounded-2xl py-2.5 pl-2.5 pr-4 shadow-[0_24px_50px_-20px_rgba(11,27,43,0.6)] backdrop-blur ${dark ? "bg-navy-night/90 text-white" : "bg-white/95 text-ink"} ${className}`}
      style={style}
    >
      <Avatar name={face} size={40} ring={ring} />
      <div className="min-w-0">
        <p className={`font-mono text-[10px] uppercase tracking-[0.14em] ${dark ? "text-cyan" : "text-cyan-deep"}`}>{label}</p>
        <p className="mt-0.5 text-[14px] font-semibold leading-tight">{value}</p>
      </div>
    </div>
  );
}

export type BandChip = { face: PhotoKey; label: string; value: string; ring?: Ring; dark?: boolean };

/**
 * Full-bleed photo band. As it scrolls into view the frame opens from an inset card to the full width,
 * the photo settles from a slight zoom, and the chips land one by one (driven by --p from data-scroll).
 */
export function PeopleBand({
  photo,
  eyebrow,
  title,
  body,
  chips = [],
  align = "left",
  caption,
}: {
  photo: PhotoKey;
  eyebrow: string;
  title: ReactNode;
  body?: ReactNode;
  chips?: BandChip[];
  align?: "left" | "right";
  caption?: string;
}) {
  const ph = photos[photo];
  const right = align === "right";
  return (
    <section className="band relative overflow-hidden bg-paper py-6 md:py-10" data-scroll>
      <div className="band-frame relative mx-auto min-h-[34rem] overflow-hidden bg-navy-night md:min-h-[38rem] lg:min-h-[86vh]">
        <div className="band-zoom absolute inset-0">
          <img
            src={photoSrc(ph, 1600, 1000)}
            srcSet={[800, 1200, 1600, 2200].map((w) => `${photoSrc(ph, w, Math.round(w * 0.625))} ${w}w`).join(", ")}
            sizes="100vw"
            alt={ph.alt}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover"
            style={{ objectPosition: ph.pos ?? "50% 50%" }}
          />
        </div>
        <div
          className={`absolute inset-0 ${right ? "bg-gradient-to-l" : "bg-gradient-to-r"} from-navy-night/90 via-navy-night/45 to-navy-night/0`}
          aria-hidden="true"
        />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-navy-night/80 to-transparent" aria-hidden="true" />

        <div className={`wrap relative flex min-h-[inherit] flex-col justify-end gap-8 py-12 md:py-16 lg:flex-row lg:items-end ${right ? "lg:flex-row-reverse" : ""}`}>
          <div className={`band-copy max-w-xl text-white ${right ? "lg:text-right" : ""}`}>
            <p className="eyebrow !text-cyan">{eyebrow}</p>
            <h2 className="h-section mt-3 !text-white">{title}</h2>
            {body && <p className="mt-5 text-[1.1rem] leading-relaxed text-white/80">{body}</p>}
          </div>
          {chips.length > 0 && (
            <div className={`flex flex-col gap-3 lg:ml-auto ${right ? "lg:ml-0 lg:mr-auto" : ""}`} data-stagger="160">
              {chips.map((c, i) => (
                <div key={c.label} data-reveal={right ? "left" : "right"} style={{ marginLeft: `${(i % 2) * 1.75}rem` }}>
                  <FaceTag face={c.face} label={c.label} value={c.value} ring={c.ring} dark={c.dark} className="float" style={{ animationDelay: `${i * -1.7}s` }} />
                </div>
              ))}
            </div>
          )}
        </div>
        {caption && (
          <p className="absolute right-4 top-4 rounded-full bg-navy-night/60 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-white/70 backdrop-blur">
            {caption}
          </p>
        )}
      </div>
    </section>
  );
}

export type Person = { face: PhotoKey; role: string; note: string; ring?: Ring };

/**
 * Two rows of portrait cards drifting in opposite directions as the section scrolls past:
 * each person with the one thing Health Risk Monitor tells them.
 */
export function PeopleRow({
  eyebrow,
  title,
  lede,
  people,
  tone = "light",
}: {
  eyebrow: string;
  title: ReactNode;
  lede?: ReactNode;
  people: Person[];
  tone?: "light" | "white";
}) {
  const half = Math.ceil(people.length / 2);
  const rows = [people.slice(0, half), people.slice(half)];
  return (
    <section className={`overflow-hidden border-y border-rule py-20 md:py-24 ${tone === "white" ? "bg-white" : "bg-paper2"}`} data-scroll>
      <div className="wrap" data-reveal>
        <p className="eyebrow">{eyebrow}</p>
        <h2 className="h-section mt-3 max-w-3xl">{title}</h2>
        {lede && <p className="lede mt-5 max-w-2xl">{lede}</p>}
      </div>
      <div className="mt-12 space-y-5">
        {rows.map((row, r) => (
          <ul key={r} className={`flex w-max gap-5 ${r ? "drift-r pl-[18vw]" : "drift-l pl-[4vw]"}`}>
            {row.map((p) => (
              <li key={p.face} className="flex w-[19rem] shrink-0 items-center gap-4 rounded-2xl border border-rule bg-white p-3 pr-5 shadow-[0_18px_40px_-30px_rgba(11,27,43,0.5)]">
                <PortraitTile name={p.face} />
                <div className="min-w-0">
                  <p className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-cyan-deep">{p.role}</p>
                  <p className="mt-1 text-[14.5px] font-medium leading-snug text-ink">{p.note}</p>
                  {p.ring && (
                    <p className="mt-2 flex items-center gap-1.5 text-[11.5px] text-dim">
                      <span className="h-2 w-2 rounded-full" style={{ background: ringColor[p.ring] }} />
                      {p.ring === "risk" ? "Rising risk" : p.ring === "watch" ? "Watching" : "On track"}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </section>
  );
}

function PortraitTile({ name }: { name: PhotoKey }) {
  const ph = photos[name];
  return (
    <span className="relative block h-[5.5rem] w-[4.6rem] shrink-0 overflow-hidden rounded-xl bg-paper2">
      <img
        src={photoSrc(ph, 184, 220) + "&crop=faces"}
        srcSet={`${photoSrc(ph, 92, 110)}&crop=faces 1x, ${photoSrc(ph, 184, 220)}&crop=faces 2x`}
        alt=""
        width={92}
        height={110}
        loading="lazy"
        decoding="async"
        className="h-full w-full object-cover"
      />
    </span>
  );
}
