import { Link, useRouterState } from "@tanstack/react-router";
import { ArrowUpRight, MapPin, Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { useLang } from "@/lib/lang";
import {
  drive,
  github,
  localizedPath,
  orcid,
  pageKeyFromPathname,
  pageLabels,
  type PageKey,
} from "@/data/site";

const navPages: readonly PageKey[] = ["home", "about", "projects", "contact"];

function BrandLogo() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 523 128"
      width="142"
      height="35"
      fill="none"
      role="img"
      aria-label="geekhan"
    >
      <defs>
        <linearGradient id="brand-t" x1="34" y1="0" x2="94" y2="128" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="var(--logo-t0)" />
          <stop offset="1" stopColor="var(--logo-t1)" />
        </linearGradient>
        <linearGradient
          id="brand-l"
          x1="30"
          y1="15"
          x2="56"
          y2="113"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="var(--logo-l0)" />
          <stop offset="1" stopColor="var(--logo-l1)" />
        </linearGradient>
        <linearGradient
          id="brand-r"
          x1="74"
          y1="15"
          x2="100"
          y2="113"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="var(--logo-r0)" />
          <stop offset="1" stopColor="var(--logo-r1)" />
        </linearGradient>
        <radialGradient id="brand-g" cx="64" cy="60" r="32" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="var(--logo-glow)" stopOpacity=".58" />
          <stop offset="1" stopColor="var(--logo-glow)" stopOpacity="0" />
        </radialGradient>
        <clipPath id="brand-k">
          <path d="M44 0H84C115 0 128 13 128 44V84C128 115 115 128 84 128H44C13 128 0 115 0 84V44C0 13 13 0 44 0Z" />
        </clipPath>
        <mask id="brand-m" maskUnits="userSpaceOnUse" x="0" y="0" width="128" height="128">
          <path fill="#fff" d="M0 0h128v128H0z" />
          <g stroke="#000" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M31.5 29.5C36 33 41 33 44 37C46 40 46 42.5 45 45.5M47 12C47 19 51 23 51 29.5M19.3 73.2C25 73 28 79.5 34 82.5C41 86 47 82.5 50 76M28.9 95.5C34 95 39 91 45 94M64 89C57 89 54 92 54 97.5C54 101 52 104 49.5 105.5" />
            <path d="M64 38H74.5L83 29.5M106 27 92 41M64 83H92M64 98H82" />
            <path
              d="M64 60C56 60 53 54.5 47.5 54.5C42.5 54.5 41 58.5 43 62.5C45.7 67.5 43 73 37 73S28.3 67.5 31 62.5C33 58.5 31.5 54.5 27 53.5C22.5 52.5 19 51 13 47.5M64 60H80.5V72H95.5V56L104 47.5H116"
              strokeWidth="5"
            />
          </g>
          <g fill="#000">
            <circle cx="83.5" cy="29" r="4.6" />
            <circle cx="91.5" cy="41.5" r="4.6" />
            <circle cx="93.5" cy="83" r="4.6" />
            <circle cx="82.5" cy="98" r="4.6" />
            <circle cx="64" cy="60" r="13.5" />
          </g>
        </mask>
      </defs>
      <path
        d="M44 0H84C115 0 128 13 128 44V84C128 115 115 128 84 128H44C13 128 0 115 0 84V44C0 13 13 0 44 0Z"
        fill="url(#brand-t)"
      />
      <path
        d="M44 0H84C115 0 128 13 128 44V84C128 115 115 128 84 128H44C13 128 0 115 0 84V44C0 13 13 0 44 0Z"
        clipPath="url(#brand-k)"
        stroke="var(--logo-rim)"
        strokeOpacity=".55"
        strokeWidth="5"
      />
      <g>
        <circle cx="64" cy="60" r="32" fill="url(#brand-g)" />
        <g mask="url(#brand-m)">
          <path
            d="M61 22C61 17.5 57.5 15 52.5 15C42 15 33 20 31.5 29.5A14 14 0 0 0 20.6 49.2A14.9 14.9 0 0 0 19.3 73.2A15.1 15.1 0 0 0 28.9 95.5C30.5 106 40 113 52 113C57.5 113 61 110.5 61 106Z"
            fill="url(#brand-l)"
          />
          <path
            d="M69 17H86L109 40V88L86 111H69Z"
            fill="url(#brand-r)"
            stroke="url(#brand-r)"
            strokeWidth="4"
            strokeLinejoin="round"
          />
        </g>
        <circle cx="64" cy="60" r="8.6" fill="var(--logo-core)" />
        <circle cx="64" cy="60" r="3.4" fill="#ffffff" />
      </g>
      <path
        d="M173 122.6Q163.7 122.6 158.8 119.2Q154 115.7 154 111Q154 106.9 157.2 102.9Q160.5 99 169.2 93.9Q170.5 93.2 170.7 92.3Q170.9 91.4 169.6 90.6Q166.3 88.5 165.6 85.6Q165 82.8 167.1 81.6L176.1 76.4Q177.2 75.9 177.3 75Q177.4 74.1 176.1 73.4Q172.9 71.5 171.3 68Q169.7 64.5 169.7 60.4Q169.7 54 172.8 48.5Q175.9 43 181.2 39.6Q186.4 36.2 192.9 36.2Q195.7 36.2 197.5 36.9Q199 37.4 199.7 36Q201.7 31.6 204.8 29.1Q207.9 26.5 211.3 26.5Q213.8 26.5 215.2 27.8Q216.5 29.1 216.5 31.4Q216.5 33.6 215.2 35Q213.9 36.4 211.9 36.4Q210.4 36.4 209.6 35.8Q208.9 35.3 208.3 34.7Q207.7 34.1 206.4 34.1Q203.8 34.1 202.3 37Q201.8 38.1 202 39Q202.3 39.9 203 40.8Q206 44.8 206 51Q206 56.5 203.6 61.5Q201.2 66.5 197 70Q192.8 73.5 187.4 74.7Q185.3 75.1 183.6 75.8Q181.8 76.4 179.3 78.1L174.5 80.9Q172.8 82 173.6 83.6Q174.4 85.2 178.2 86.6L188.3 90.4Q194.9 92.7 197.5 96.1Q200 99.6 200 104.2Q200 109.8 196.3 114Q192.6 118.1 186.4 120.3Q180.3 122.6 173 122.6ZM177.6 62.5Q177.6 67.9 179.2 70.4Q180.8 72.8 183.7 72.8Q187.5 72.8 190.8 69.3Q194 65.8 196 60.3Q198 54.8 198 48.9Q198 43 196.5 40.9Q194.9 38.7 191.9 38.7Q188.2 38.7 184.9 42.2Q181.6 45.6 179.6 51.1Q177.6 56.5 177.6 62.5ZM174.3 119.6Q178.9 119.6 182.9 118.1Q186.9 116.6 189.5 113.7Q192 110.9 192 107Q192 103.1 190 100.6Q188.1 98 182.4 95.9L180.2 95.1Q178.1 94.3 175.9 94.5Q173.8 94.7 171.9 95.7Q165.6 99.2 163.3 102.3Q161.1 105.4 161.1 109Q161.1 113.4 164.3 116.5Q167.5 119.6 174.3 119.6ZM221 98.2Q214.8 98.2 211 93.3Q207.2 88.4 207.2 79.4Q207.2 71.6 210 63.9Q212.8 56.3 217.2 50Q221.7 43.8 227.1 40Q232.5 36.2 237.5 36.2Q243.1 36.2 245.5 38.9Q247.9 41.5 247.9 46Q247.9 51.3 244.2 56.6Q240.5 61.8 233.8 65.9Q227.2 70.1 218.2 72.1Q215.6 72.7 215.5 75Q215.4 75.9 215.4 76.7Q215.4 77.6 215.4 78.4Q215.4 85.2 217.7 88.6Q220 92 224 92Q228.5 92 232.6 87.9Q236.8 83.8 239.7 76.2Q240 75.1 241.1 75.1Q241.8 75.1 242 75.7Q242.1 76.3 241.9 77.1Q238.1 87.5 232.8 92.8Q227.4 98.2 221 98.2ZM216.7 67.6Q216.4 68.4 217 68.9Q217.5 69.5 218.3 69.2Q225.6 67.2 230.6 63.2Q235.5 59.1 238.1 54Q240.6 48.9 240.6 44.1Q240.6 39.2 236.7 39.2Q233.3 39.2 229.3 43.2Q225.3 47.2 221.8 53.7Q218.4 60.2 216.7 67.6ZM260 98.2Q253.7 98.2 249.9 93.3Q246.2 88.4 246.2 79.4Q246.2 71.6 248.9 63.9Q251.7 56.3 256.2 50Q260.7 43.8 266 40Q271.4 36.2 276.5 36.2Q282 36.2 284.4 38.9Q286.9 41.5 286.9 46Q286.9 51.3 283.2 56.6Q279.4 61.8 272.8 65.9Q266.1 70.1 257.1 72.1Q254.5 72.7 254.4 75Q254.3 75.9 254.3 76.7Q254.3 77.6 254.3 78.4Q254.3 85.2 256.6 88.6Q258.9 92 262.9 92Q267.4 92 271.6 87.9Q275.8 83.8 278.6 76.2Q279 75.1 280 75.1Q280.7 75.1 280.9 75.7Q281.1 76.3 280.8 77.1Q277.1 87.5 271.7 92.8Q266.3 98.2 260 98.2ZM255.6 67.6Q255.4 68.4 255.9 68.9Q256.4 69.5 257.2 69.2Q264.6 67.2 269.5 63.2Q274.5 59.1 277 54Q279.6 48.9 279.6 44.1Q279.6 39.2 275.7 39.2Q272.2 39.2 268.2 43.2Q264.2 47.2 260.8 53.7Q257.4 60.2 255.6 67.6ZM321.2 98.2Q315.2 98.2 311.4 88.4L304.9 71.2Q303.7 68.4 302 68.4Q300.2 68.4 298.9 71.4Q297.7 74 296.4 78.4Q295 82.8 293.8 88L292.1 95.8Q291.7 97.1 290.4 97.1H285.8Q284.2 97.1 284.5 95.6L301.7 21.6Q302.2 19.6 301.7 18.7Q301.3 17.8 299.6 17.7L296.1 17.3Q294.3 17.1 294.5 15.8Q294.8 14.7 296.2 14.5Q301.3 13.7 304.3 12.6Q307.4 11.5 309.1 10.1Q310 9.4 310.7 9.4Q312.2 9.4 311.9 11.2L300.9 57.9Q300.8 58.7 301.3 58.9Q301.7 59 302.1 58.3L306 51.3Q314.5 36.2 325.1 36.2Q329.1 36.2 331.5 38.3Q333.8 40.5 333.8 44.1Q333.8 49.9 328.2 55.7Q322.6 61.5 313.5 65.1Q310.7 66.2 311.9 68.9L318.7 86.4Q319.9 89.3 321.1 90.5Q322.3 91.8 324 91.8Q326.8 91.8 328.2 88.4Q329.6 85.1 330.6 76.7Q330.9 75.1 332.1 75.1Q333.4 75.1 333.2 77.5Q332.7 87.4 329.5 92.8Q326.4 98.2 321.2 98.2ZM303.2 63.1Q302.7 64.2 303.1 64.7Q303.5 65.2 304.6 65Q314.4 62.5 320.4 56.9Q326.4 51.2 326.4 44.3Q326.4 39.9 323 39.9Q319 39.9 313.7 46.1Q308.3 52.3 303.2 63.1ZM372.3 98.2Q368.1 98.2 365.9 94.6Q363.8 91.1 365.7 83.6L374.8 49.4Q376.1 44.8 375.2 43Q374.3 41.3 372.7 41.3Q370.1 41.3 366.8 44.5Q363.6 47.8 360.1 53.4Q356.6 59 353.4 66Q350.1 73 347.4 80.7Q344.7 88.5 343 95.8Q342.7 97.1 341.4 97.1H336.4Q334.8 97.1 335.1 95.6L352.4 21.6Q352.9 19.4 352.4 18.6Q351.9 17.8 350.2 17.7L346.7 17.3Q344.9 17.2 345.2 15.8Q345.4 14.7 346.8 14.5Q351.1 13.8 354.4 12.8Q357.7 11.8 359.7 10.1Q360.6 9.4 361.4 9.4Q362.9 9.4 362.5 11.2L350.9 61.3Q350.8 62.2 351.3 62.3Q351.8 62.4 352.1 61.7Q356.8 52 361.1 46.5Q365.3 40.9 369.1 38.6Q372.8 36.2 375.8 36.2Q380.2 36.2 382.2 39.7Q384.2 43.3 382.2 50.6L373.2 84.8Q372.4 88.1 373.1 89.8Q373.8 91.4 375.7 91.4Q378.1 91.4 380.3 88.3Q382.6 85.2 385.2 76.4Q385.5 75.1 386.7 75.1Q387.6 75.1 387.8 75.8Q388 76.6 387.8 77.5Q385.5 85.5 382.9 90.1Q380.3 94.6 377.7 96.4Q375 98.2 372.3 98.2ZM398.9 98.2Q394.6 98.2 392.2 94.5Q389.9 90.8 389.9 83.8Q389.9 77 391.8 70.2Q393.7 63.5 397 57.3Q400.3 51.2 404.5 46.5Q408.6 41.7 413.3 39Q418 36.2 422.6 36.2Q424.8 36.2 426.8 37.1Q428.8 38 430.1 39.9Q430.8 40.9 431.5 40.9Q432.2 40.9 433 39.9Q434.2 38 435.1 37.4Q435.9 36.9 436.6 36.9Q438.1 36.9 437.8 38.6L427.3 83.8Q425.5 91.4 429.6 91.4Q432.4 91.4 434.5 87.8Q436.7 84.1 439 76.4Q439.3 75.1 440.5 75.1Q441.3 75.1 441.6 75.8Q441.8 76.6 441.6 77.5Q439.3 88.6 435.5 93.4Q431.8 98.2 426.5 98.2Q421.9 98.2 419.9 94.3Q418 90.4 419.5 83.6L421 77.1Q421.3 76.3 420.7 76.2Q420.2 76.1 419.9 76.8Q413.4 88.7 408.3 93.4Q403.3 98.2 398.9 98.2ZM401.8 92.1Q404.6 92.1 408.1 88.7Q411.5 85.3 414.8 79.9Q418.2 74.4 421 68.2Q423.9 61.9 425.6 56.1Q427.3 50.4 427.3 46.4Q427.3 39.2 422.2 39.2Q419.1 39.2 415.7 41.9Q412.3 44.7 409.2 49.4Q406 54.1 403.5 60.1Q401 66.1 399.4 72.5Q397.9 78.9 397.9 85.1Q397.9 89.2 398.9 90.7Q399.9 92.1 401.8 92.1ZM448.4 95.6 459.6 48.5Q460.2 45.9 459.8 44.4Q459.4 42.9 457.6 42.9Q455.5 42.9 453 46.1Q450.4 49.2 447.2 57.9Q446.8 59.4 445.6 59.4Q443.8 59.4 444.6 57.3Q447.2 49.2 450.1 44.6Q453 40 456 38.1Q458.9 36.2 461.4 36.2Q465.3 36.2 466.9 39.1Q468.6 42 467.1 48.6L464.1 61.3Q464 62.2 464.5 62.3Q464.9 62.4 465.3 61.7Q469.9 52.1 474.1 46.5Q478.4 40.9 482.2 38.6Q485.9 36.2 489 36.2Q493.4 36.2 495.4 39.7Q497.4 43.3 495.4 50.6L486.4 84.8Q485.6 88.1 486.3 89.8Q487 91.4 488.9 91.4Q491.2 91.4 493.5 88.3Q495.8 85.2 498.3 76.4Q498.7 75.1 499.9 75.1Q500.8 75.1 501 75.8Q501.2 76.6 500.9 77.5Q498.7 85.5 496.1 90.1Q493.5 94.6 490.8 96.4Q488.2 98.2 485.5 98.2Q481.2 98.2 479.1 94.6Q477 91.1 478.9 83.6L487.9 49.4Q489.2 44.8 488.4 43Q487.5 41.3 485.8 41.3Q483.2 41.3 479.9 44.5Q476.6 47.8 473.2 53.4Q469.8 59 466.5 66.1Q463.2 73.1 460.5 80.8Q457.9 88.5 456.2 95.8Q455.8 97.1 454.5 97.1H449.7Q448.1 97.1 448.4 95.6Z"
        fill="var(--logo-word)"
        stroke="var(--logo-word)"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <circle cx="514.9" cy="90.4" r="7.3" fill="var(--logo-dot)" />
    </svg>
  );
}

export function SiteHeader() {
  const { lang } = useLang();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const currentPage = pageKeyFromPathname(pathname) ?? "home";
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const syncFromDom = () => setDark(document.documentElement.classList.contains("dark"));
    syncFromDom();
    const media = matchMedia("(prefers-color-scheme: dark)");
    const onMediaChange = (e: MediaQueryListEvent) => {
      try {
        if (localStorage.getItem("theme")) return;
      } catch {
        /* Storage is optional. */
      }
      document.documentElement.classList.toggle("dark", e.matches);
      setDark(e.matches);
    };
    media.addEventListener("change", onMediaChange);
    return () => media.removeEventListener("change", onMediaChange);
  }, []);

  function toggle() {
    const next = document.documentElement.classList.toggle("dark");
    setDark(next);
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {
      /* Storage is optional. */
    }
  }

  return (
    <header className="masthead wrap">
      <Link to={localizedPath("home", lang)} className="brand" aria-label="geekhan">
        <BrandLogo />
      </Link>
      <nav aria-label={lang === "tr" ? "Ana menü" : "Main menu"}>
        {navPages.map((page) => (
          <Link
            key={page}
            to={localizedPath(page, lang)}
            activeOptions={{ exact: true, includeSearch: false }}
          >
            {pageLabels[page][lang]}
          </Link>
        ))}
      </nav>
      <div className="settings">
        <div role="group" aria-label={lang === "tr" ? "Dil" : "Language"}>
          <Link
            to={localizedPath(currentPage, "tr")}
            lang="tr"
            hrefLang="tr"
            aria-label="Türkçe"
            aria-current={lang === "tr" ? "true" : undefined}
          >
            TR
          </Link>
          <span aria-hidden="true">/</span>
          <Link
            to={localizedPath(currentPage, "en")}
            lang="en"
            hrefLang="en"
            aria-label="English"
            aria-current={lang === "en" ? "true" : undefined}
          >
            EN
          </Link>
        </div>
        <button
          type="button"
          className="round theme-toggle"
          onClick={toggle}
          aria-pressed={dark}
          aria-label={
            dark
              ? lang === "tr"
                ? "Açık temaya geç"
                : "Switch to light theme"
              : lang === "tr"
                ? "Koyu temaya geç"
                : "Switch to dark theme"
          }
        >
          <Moon size={18} className="icon-moon" aria-hidden="true" />
          <Sun size={18} className="icon-sun" aria-hidden="true" />
        </button>
      </div>
    </header>
  );
}

export function SiteFooter() {
  const { lang } = useLang();
  return (
    <footer className="wrap">
      <span>
        © <span suppressHydrationWarning>{new Date().getFullYear()}</span> Gökhan Tekyıldırım
      </span>
      <span>
        <MapPin size={15} aria-hidden="true" /> Sivas, Türkiye
      </span>
      <div>
        <a href={drive}>
          Drive <ArrowUpRight aria-hidden="true" />
        </a>
        <a href={github} rel="me">
          GitHub <ArrowUpRight aria-hidden="true" />
        </a>
        <a href={orcid} rel="me">
          ORCID <ArrowUpRight aria-hidden="true" />
        </a>
        <Link to={localizedPath("contact", lang)}>
          {lang === "tr" ? "İletişim" : "Contact"} <ArrowUpRight aria-hidden="true" />
        </Link>
      </div>
    </footer>
  );
}
