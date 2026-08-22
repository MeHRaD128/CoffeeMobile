import { useState, useEffect, useRef } from "react";

/* ─────────────────────────────────────────────
   تمام استایل‌های منو به صورت CSS-in-JS
   ───────────────────────────────────────────── */
const NAV_STYLES = `
  .ac-localnav,
  .ac-localnav *,
  .ac-localnav *::before,
  .ac-localnav *::after {
    box-sizing: content-box;
    margin: 0;
    padding: 0;
    pointer-events: auto;
    letter-spacing: normal;
  }
  .ac-localnav * {
    font-size: 1em;
    font-family: inherit;
    font-weight: inherit;
    line-height: inherit;
    text-align: inherit;
  }
  .ac-localnav ul { list-style: none; }
  .ac-localnav a,
  .ac-localnav a:hover { text-decoration: none; }

  .ac-localnav,
  .ac-localnav input,
  .ac-localnav button,
  .ac-localnav select {
    font-family: "SF Pro Text","SF Pro Icons","Helvetica Neue",Helvetica,Arial,sans-serif;
    font-synthesis: none;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }

  .ac-localnav {
    position: sticky;
    top: 0;
    left: 0;
    width: 100%;
    height: 52px;
    min-width: 1024px;
    z-index: 9997;
    font-weight: normal;
    -webkit-text-size-adjust: 100%;
    text-size-adjust: 100%;
  }
  @media only screen and (max-width: 1044px) {
    .ac-localnav { min-width: 320px; }
  }
  @media only screen and (max-width: 767px) {
    .ac-localnav { height: 48px; }
  }

  .ac-ln-wrapper {
    position: absolute;
    top: 0; left: 0;
    width: 100%;
    height: auto;
    min-height: 100%;
    z-index: 1;
  }

  .ac-ln-content {
    margin: 0 auto;
    max-width: 980px;
    padding: 0 22px;
    position: relative;
    z-index: 2;
  }
  .ac-ln-content::before,
  .ac-ln-content::after { content: ' '; display: table; }
  .ac-ln-content::after { clear: both; }
  @media only screen and (max-width: 767px) {
    .ac-ln-content { padding: 0 16px; }
  }

  .ac-ln-background {
    position: absolute;
    left: 0; top: 0;
    width: 100%; height: 100%;
    z-index: 1;
    transition: background-color 0.5s cubic-bezier(0.28,0.11,0.32,1);
    background-color: rgba(255,255,255,0.9);
  }
  @supports ((-webkit-backdrop-filter:initial) or (backdrop-filter:initial)) {
    .ac-ln-background {
      -webkit-backdrop-filter: saturate(180%) blur(20px);
      backdrop-filter: saturate(180%) blur(20px);
      background-color: rgba(255,255,255,0.7);
    }
  }
  .ac-ln-background::after {
    content: "";
    display: block;
    position: absolute;
    top: 100%; left: 50%;
    margin-left: -490px;
    width: 980px; height: 1px;
    background-color: rgba(29,29,31,0.2);
    z-index: 1;
  }
  @media only screen and (max-width: 1023px) {
    .ac-ln-background::after { margin-left:0; left:0; width:100%; }
  }

  .ac-ln-title {
    font-size: 21px;
    line-height: 1.143;
    font-weight: 600;
    letter-spacing: 0.011em;
    font-family: "SF Pro Display","SF Pro Icons","Helvetica Neue",Helvetica,Arial,sans-serif;
    display: block;
    float: left;
    margin: 14px 0 -14px;
    height: 52px;
    white-space: nowrap;
    color: #1d1d1f;
    cursor: default;
  }
  .ac-ln-title a {
    display: inline-block;
    color: #1d1d1f;
    letter-spacing: inherit;
    line-height: inherit;
    white-space: nowrap;
    text-decoration: none;
    transition: color 0.5s cubic-bezier(0.28,0.11,0.32,1);
  }
  @media only screen and (max-width: 767px) {
    .ac-ln-title {
      font-size: 19px;
      display: inline-block;
      margin: 12px 0 -12px;
      height: 48px;
    }
  }

  .ac-ln-menu {
    font-size: 12px;
    line-height: 1;
    font-weight: 400;
    letter-spacing: -0.01em;
    float: right;
    margin-top: 0;
  }

  .ac-ln-actions {
    float: left;
    padding-top: 18px;
  }
  @media only screen and (max-width: 767px) {
    .ac-ln-actions {
      right: 0;
      padding: 16px 16px 0;
      position: absolute;
      top: 0;
      z-index: 1;
    }
  }

  .ac-ln-action { margin-left: 24px; float: left; }
  .ac-ln-action-button { margin-top: 0; }
  @media only screen and (max-width: 767px) {
    .ac-ln-action-button { padding-inline-end: 16px; }
  }

  .ac-ln-menu-tray {
    float: left;
    padding-top: 18px;
  }
  @media only screen and (max-width: 767px) {
    .ac-ln-menu-tray {
      float: none;
      overflow: hidden;
      pointer-events: none;
      visibility: hidden;
      width: 100%;
      padding-top: 0;
      max-height: 0;
      background-color: #fff;
      height: 0;
      display: flex;
      align-items: flex-start;
      transition: max-height 0.5s cubic-bezier(0.28,0.11,0.32,1) 0.4s,
                  visibility 0s linear 1s;
    }
    .ac-ln-menu-tray.is-open {
      max-height: 400px;
      overflow-y: auto;
      pointer-events: auto;
      visibility: visible;
      height: max-content;
      transition-delay: 0.2s, 0s;
    }
  }

  .ac-ln-menu-items {
    display: flex;
    flex-flow: row nowrap;
  }
  @media only screen and (max-width: 767px) {
    .ac-ln-menu-items {
      flex-flow: column;
      font-size: 24px;
      font-weight: 600;
      letter-spacing: 0.009em;
      font-family: "SF Pro Display","SF Pro Icons","Helvetica Neue",Helvetica,Arial,sans-serif;
      padding: 16px 36px 24px 36px;
      width: 100%;
    }
  }

  .ac-ln-menu-item {
    margin-left: 40px;
    float: left;
    list-style: none;
    position: relative;
    transition: all 300ms cubic-bezier(0.4,0,0.25,1);
  }
  @media only screen and (max-width: 767px) {
    .ac-ln-menu-item {
      margin-left: 0;
      display: inline-block;
      float: none;
      width: 100%;
      height: 44px;
    }
    .ac-ln-menu-item:first-child .ac-ln-menu-link { border-top: 0; }
  }

  .ac-ln-menu-link {
    color: #1d1d1f;
    display: inline-block;
    line-height: 22px;
    white-space: nowrap;
    text-decoration: none;
    cursor: pointer;
    background: none;
    border: none;
    font: inherit;
    padding: 0;
  }
  .ac-ln-menu-link:hover { color: #06c; text-decoration: none; }
  @media only screen and (max-width: 767px) {
    .ac-ln-menu-link {
      border-top: 1px solid rgba(210,210,215,0.5);
      display: flex;
      align-items: center;
      height: 100%;
      line-height: 1.3;
    }
  }

  .ac-ln-action-menucta { display: none; }
  @media only screen and (max-width: 767px) {
    .ac-ln-action-menucta {
      display: block;
      float: left;
      margin-top: -2px;
      position: relative;
      z-index: 1;
    }
  }

  .ac-ln-menucta {
    margin-right: -11px;
    cursor: pointer;
    display: block;
    overflow: hidden;
    width: 40px;
    height: 30px;
    -webkit-tap-highlight-color: transparent;
    background: none;
    border: none;
    padding: 0;
    position: relative;
  }
  .ac-ln-menucta svg {
    position: absolute;
    top: 50%; left: 50%;
    transform: translate(-50%,-50%);
    width: 16px; height: 9px;
    color: #1d1d1f;
    transition: transform 0.32s ease;
  }
  .ac-ln-menucta.is-open svg {
    transform: translate(-50%,-50%) rotate(180deg);
  }

  .ac-ln-menucta-anchor-label {
    position: absolute;
    clip: rect(1px,1px,1px,1px);
    overflow: hidden;
    height: 1px; width: 1px;
    padding: 0; border: 0;
  }

  .nr-sf-content {
    background-color: #e8e8ed;
    cursor: pointer;
    border-radius: 12px;
    margin-top: -2px;
    padding: 5px 12px 4px;
    font-size: 12px;
    line-height: 1.333;
    font-weight: 400;
    letter-spacing: -0.01em;
    transition: background-color 300ms cubic-bezier(0.4,0,0.25,1);
  }
  .nr-sf-content:hover { background-color: #d2d2d7; }

  .nr-sf-link {
    color: #1d1d1f;
    background: none;
    border: 0;
    cursor: pointer;
    font: inherit;
    padding: 0;
  }
  .nr-sf-link:hover { color: #06c; }

  @media only screen and (max-width: 767px) {
    .nr-sf-link span { display: none; }
  }

  .search-tray {
    font-size: 14px;
    line-height: 1.429;
    font-weight: 400;
    letter-spacing: -0.016em;
    visibility: hidden;
    position: relative;
    z-index: 2;
    max-height: 0;
    color: #1d1d1f;
    overflow: hidden;
    transition: max-height 0.4s cubic-bezier(0.4,0,0.25,1),
                visibility 0s linear 0.4s;
  }
  .search-tray.is-open {
    visibility: visible;
    max-height: 600px;
    transition-delay: 0s;
  }
  .search-tray.is-open ~ .ac-ln-background,
  .ac-localnav.search-active .ac-ln-background {
    -webkit-backdrop-filter: saturate(180%) blur(20px);
    backdrop-filter: saturate(180%) blur(20px);
    background-color: rgba(255,255,255,0.9);
  }

  .search-wrapper,
  .search-content {
    max-width: 980px;
    padding: 0 22px;
    margin: 0 auto;
  }
  .search-wrapper { padding-top: 33px; }

  .search-form {
    font-size: 21px;
    font-weight: 600;
    letter-spacing: 0.011em;
    font-family: "SF Pro Display","SF Pro Icons","Helvetica Neue",Helvetica,Arial,sans-serif;
    width: 100%;
  }
  .search-form-wrapper {
    display: flex;
    align-items: center;
    border-bottom: 1px solid rgba(210,210,215,0.5);
    padding-bottom: 12px;
  }
  .search-form input {
    font-family: "SF Pro Display","SF Pro Icons","Helvetica Neue",Helvetica,Arial,sans-serif;
    font-size: inherit;
    border: none;
    outline: none;
    background: transparent;
    color: #1d1d1f;
    width: 100%;
    margin-left: 8px;
    caret-color: #1d1d1f;
  }
  .search-form input::placeholder { color: #6e6e73; }

  .search-form-close {
    cursor: pointer;
    color: #86868b;
    font-size: 18px;
    border: 0;
    background: none;
    transition: color 300ms cubic-bezier(0.4,0,0.25,1);
    line-height: 1;
    padding: 0 4px;
  }
  .search-form-close:hover { color: #1d1d1f; }

  .search-content { padding-top: 40px; padding-bottom: 64px; }
  .localnav-results-count { width:0; height:0; opacity:0; }

  /* Dark mode */
  .ac-localnav-dark .ac-ln-background {
    background-color: rgba(29,29,31,0.9) !important;
  }
  .ac-localnav-dark .ac-ln-title,
  .ac-localnav-dark .ac-ln-title a { color: #f5f5f7; }
  .ac-localnav-dark .ac-ln-menu-link { color: #f5f5f7; }
  .ac-localnav-dark .ac-ln-menu-link:hover { color: #2997ff; }
  .ac-localnav-dark .ac-ln-menucta svg { color: #f5f5f7; }
  .ac-localnav-dark .nr-sf-content { background-color: #333336; }
  .ac-localnav-dark .nr-sf-link { color: #f5f5f7; }
`;

/* ─────────────────────────────────────────────
   کامپوننت appleNavi
   Props:
     title        {string}   — نام بخش (پیش‌فرض: "Newsroom")
     titleHref    {string}   — لینک عنوان
     navItems     {Array}    — [{ label, href }]
     dark         {boolean}  — dark mode
     searchAction {string}   — آدرس فرم سرچ
     onSearch     {function} — callback هنگام submit سرچ
   ───────────────────────────────────────────── */
const AppleNavi = ({
  title = "Newsroom",
  titleHref = "/newsroom/",
  navItems = [
    { label: "Apple Services", href: "/newsroom/apple-services/" },
    { label: "Apple Stories", href: "/newsroom/apple-stories/" },
  ],
  dark = false,
  searchAction = "/newsroom/search/",
  onSearch = null,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const inputRef = useRef(null);

  /* inject styles یک‌بار در head */
  useEffect(() => {
    const id = "apple-navi-styles";
    if (!document.getElementById(id)) {
      const tag = document.createElement("style");
      tag.id = id;
      tag.textContent = NAV_STYLES;
      document.head.appendChild(tag);
    }
  }, []);

  /* فوکوس روی input هنگام باز شدن سرچ */
  useEffect(() => {
    if (searchOpen && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [searchOpen]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (onSearch) onSearch(query);
  };

  const navClass = [
    "ac-localnav",
    "ac-localnav-scrim",
    dark ? "ac-localnav-dark" : "",
    searchOpen ? "search-active" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <nav
      id="ac-localnav"
      className={navClass}
      role="navigation"
      aria-label={title}
    >
      <div className="ac-ln-wrapper">
        <div className="ac-ln-background" />

        {/* <div className="ac-ln-content">
          <span className="ac-ln-title">
            <a href={titleHref}>{title}</a>
          </span>

          <div className="ac-ln-menu">
            <div className="ac-ln-actions">

              <div className="ac-ln-action ac-ln-action-menucta">
                <button
                  className={`ac-ln-menucta${menuOpen ? " is-open" : ""}`}
                  aria-expanded={menuOpen}
                  aria-controls="ac-ln-menu-tray"
                  onClick={() => setMenuOpen((v) => !v)}
                >
                  <span className="ac-ln-menucta-anchor-label">
                    {menuOpen ? "Close" : "Open"} {title} navigation
                  </span>
                  <svg viewBox="0 0 16 9" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                    <polyline
                      shapeRendering="geometricPrecision"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      fill="none"
                      fillRule="evenodd"
                      points="15.265 .835 8 8.167 .735 .835"
                    />
                  </svg>
                </button>
              </div>

              <div
                id="ac-ln-menu-tray"
                className={`ac-ln-menu-tray${menuOpen ? " is-open" : ""}`}
              >
                <ul className="ac-ln-menu-items">
                  {navItems.map((item) => (
                    <li key={item.href} className="ac-ln-menu-item">
                      <a className="ac-ln-menu-link" href={item.href}>
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="ac-ln-action ac-ln-action-button">
                <div className="nr-sf-content">
                  {!searchOpen ? (
                    <button
                      className="nr-sf-link"
                      type="button"
                      aria-expanded={false}
                      onClick={() => setSearchOpen(true)}
                    >
                      Search <span>{title}</span>
                    </button>
                  ) : (
                    <button
                      className="nr-sf-link"
                      type="button"
                      onClick={() => { setSearchOpen(false); setQuery(""); }}
                    >
                      Close
                    </button>
                  )}
                </div>
              </div>

            </div>
          </div>
        </div> */}

        {/* <div
          id="search-tray"
          className={`search-tray${searchOpen ? " is-open" : ""}`}
          aria-hidden={!searchOpen}
        >
          <div className="search-wrapper">
            <form
              className="search-form"
              action={searchAction}
              method="get"
              onSubmit={handleSearchSubmit}
            >
              <div className="search-form-wrapper">
                <span aria-hidden="true" style={{ color: "#6e6e73", fontSize: 17 }}>⌕</span>
                <input
                  ref={inputRef}
                  type="text"
                  className="search-form-input"
                  placeholder={`Search ${title}`}
                  name="q"
                  aria-label={`Search ${title}`}
                  autoComplete="off"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
                {query && (
                  <button
                    className="search-form-close"
                    type="button"
                    aria-label="Clear search"
                    onClick={() => setQuery("")}
                  >
                    ✕
                  </button>
                )}
              </div>
              <div className="localnav-results-count" role="status" aria-live="polite" />
            </form>
          </div>
          <div className="search-content" />
        </div> */}
      </div>
    </nav>
  );
};

export default AppleNavi;
