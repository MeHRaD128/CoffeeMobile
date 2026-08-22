import { useState, useEffect, useRef } from "react";

/* ═══════════════════════════════════════════════════════════
   AppleNaviBase — کامپوننت پایه (Base Component)

   این کامپوننت برای ارث‌بری طراحی شده.
   هیچ چیز hard-code نشده — همه چیز از طریق props
   یا override کردن متدها قابل تغییر است.

   نحوه استفاده / extend کردن:

   1) ساده‌ترین حالت (فقط props):
      <AppleNaviBase title="Developer" navItems={myItems} />

   2) تزریق محتوای سفارشی به داخل نوار:
      <AppleNaviBase
        title="Developer"
        navItems={myItems}
        renderExtra={() => <MyCustomButton />}
      />

   3) ساخت کامپوننت جدید از روی Base:
      const DeveloperNav = (props) => (
        <AppleNaviBase
          title="Developer"
          navItems={devItems}
          dark={true}
          {...props}
        />
      );

   4) Override کامل search tray:
      <AppleNaviBase
        title="Store"
        navItems={storeItems}
        renderSearchTray={({ query, onClose }) => (
          <MyCustomSearchPanel query={query} onClose={onClose} />
        )}
      />
   ═══════════════════════════════════════════════════════════ */

/* ─── استایل‌های پایه ───────────────────────────────────── */
export const APPLE_NAV_BASE_STYLES = `
  .anb-nav,
  .anb-nav *,
  .anb-nav *::before,
  .anb-nav *::after {
    box-sizing: content-box;
    margin: 0;
    padding: 0;
    pointer-events: auto;
    letter-spacing: normal;
  }
  .anb-nav * {
    font-size: 1em;
    font-family: inherit;
    font-weight: inherit;
    line-height: inherit;
    text-align: inherit;
  }
  .anb-nav ul  { list-style: none; }
  .anb-nav a,
  .anb-nav a:hover { text-decoration: none; }

  .anb-nav,
  .anb-nav input,
  .anb-nav button,
  .anb-nav select {
    font-family: "SF Pro Text","SF Pro Icons","Helvetica Neue",Helvetica,Arial,sans-serif;
    font-synthesis: none;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }

  .anb-nav {
    position: sticky;
    top: 0; left: 0;
    width: 100%;
    height: var(--anb-height, 52px);
    min-width: 1024px;
    z-index: var(--anb-z, 9997);
    font-weight: normal;
    -webkit-text-size-adjust: 100%;
    text-size-adjust: 100%;
  }
  @media only screen and (max-width: 1044px) { .anb-nav { min-width: 320px; } }
  @media only screen and (max-width: 767px)  { .anb-nav { height: 48px; } }

  .anb-wrapper {
    position: absolute;
    top: 0; left: 0;
    width: 100%; height: auto;
    min-height: 100%;
    z-index: 1;
  }

  .anb-content {
    margin: 0 auto;
    max-width: var(--anb-max-width, 980px);
    padding: 0 22px;
    position: relative;
    z-index: 2;
  }
  .anb-content::before,
  .anb-content::after { content: ' '; display: table; }
  .anb-content::after  { clear: both; }
  @media only screen and (max-width: 767px) {
    .anb-content { padding: 0 16px; }
  }

  .anb-bg {
    position: absolute;
    left: 0; top: 0;
    width: 100%; height: 100%;
    z-index: 1;
    transition: background-color 0.5s cubic-bezier(0.28,0.11,0.32,1);
    background-color: rgba(255,255,255,0.9);
  }
  @supports ((-webkit-backdrop-filter:initial) or (backdrop-filter:initial)) {
    .anb-bg {
      -webkit-backdrop-filter: saturate(180%) blur(20px);
      backdrop-filter: saturate(180%) blur(20px);
      background-color: rgba(255,255,255,0.7);
    }
  }
  .anb-bg::after {
    content: "";
    display: block;
    position: absolute;
    top: 100%; left: 50%;
    margin-left: calc(var(--anb-max-width, 980px) / -2);
    width: var(--anb-max-width, 980px);
    height: 1px;
    background-color: rgba(29,29,31,0.2);
    z-index: 1;
  }
  @media only screen and (max-width: 1023px) {
    .anb-bg::after { margin-left:0; left:0; width:100%; }
  }

  .anb-title {
    font-size: var(--anb-title-size, 21px);
    line-height: 1.143;
    font-weight: 600;
    letter-spacing: 0.011em;
    font-family: "SF Pro Display","SF Pro Icons","Helvetica Neue",Helvetica,Arial,sans-serif;
    display: block;
    float: left;
    margin: 14px 0 -14px;
    height: 52px;
    white-space: nowrap;
    color: var(--anb-title-color, #1d1d1f);
    cursor: default;
  }
  .anb-title a {
    display: inline-block;
    color: var(--anb-title-color, #1d1d1f);
    letter-spacing: inherit;
    line-height: inherit;
    white-space: nowrap;
    text-decoration: none;
    transition: color 0.5s cubic-bezier(0.28,0.11,0.32,1);
  }
  @media only screen and (max-width: 767px) {
    .anb-title { font-size: 19px; display: inline-block; margin: 12px 0 -12px; height: 48px; }
  }

  .anb-menu { font-size: 12px; line-height: 1; font-weight: 400; letter-spacing: -0.01em; float: right; margin-top: 0; }

  .anb-actions { float: left; padding-top: 18px; }
  @media only screen and (max-width: 767px) {
    .anb-actions { right:0; padding: 16px 16px 0; position: absolute; top:0; z-index:1; }
  }

  .anb-action { margin-left: 24px; float: left; }

  .anb-tray { float: left; padding-top: 18px; }
  @media only screen and (max-width: 767px) {
    .anb-tray {
      float: none; overflow: hidden; pointer-events: none;
      visibility: hidden; width: 100%; padding-top: 0;
      max-height: 0; background-color: #fff; height: 0;
      display: flex; align-items: flex-start;
      transition: max-height 0.5s cubic-bezier(0.28,0.11,0.32,1) 0.4s,
                  visibility 0s linear 1s;
    }
    .anb-tray.is-open {
      max-height: 400px; overflow-y: auto;
      pointer-events: auto; visibility: visible;
      height: max-content; transition-delay: 0.2s, 0s;
    }
  }

  .anb-items { display: flex; flex-flow: row nowrap; }
  @media only screen and (max-width: 767px) {
    .anb-items {
      flex-flow: column;
      font-size: 24px; font-weight: 600; letter-spacing: 0.009em;
      font-family: "SF Pro Display","SF Pro Icons","Helvetica Neue",Helvetica,Arial,sans-serif;
      padding: 16px 36px 24px 36px; width: 100%;
    }
  }

  .anb-item {
    margin-left: 40px; float: left; list-style: none;
    position: relative; transition: all 300ms cubic-bezier(0.4,0,0.25,1);
  }
  @media only screen and (max-width: 767px) {
    .anb-item { margin-left:0; display:inline-block; float:none; width:100%; height:44px; }
    .anb-item:first-child .anb-link { border-top: 0; }
  }

  .anb-link {
    color: var(--anb-link-color, #1d1d1f);
    display: inline-block;
    line-height: 22px; white-space: nowrap;
    text-decoration: none; cursor: pointer;
    background: none; border: none; font: inherit; padding: 0;
  }
  .anb-link:hover { color: var(--anb-link-hover, #06c); text-decoration: none; }
  @media only screen and (max-width: 767px) {
    .anb-link {
      border-top: 1px solid rgba(210,210,215,0.5);
      display: flex; align-items: center; height: 100%; line-height: 1.3;
    }
  }

  .anb-hamburger-wrap { display: none; }
  @media only screen and (max-width: 767px) {
    .anb-hamburger-wrap { display: block; float: left; margin-top: -2px; position: relative; z-index: 1; }
  }

  .anb-hamburger {
    margin-right: -11px; cursor: pointer; display: block;
    overflow: hidden; width: 40px; height: 30px;
    -webkit-tap-highlight-color: transparent;
    background: none; border: none; padding: 0; position: relative;
  }
  .anb-hamburger svg {
    position: absolute; top: 50%; left: 50%;
    transform: translate(-50%,-50%);
    width: 16px; height: 9px;
    color: var(--anb-icon-color, #1d1d1f);
    transition: transform 0.32s ease;
  }
  .anb-hamburger.is-open svg { transform: translate(-50%,-50%) rotate(180deg); }

  .anb-sr-only {
    position: absolute; clip: rect(1px,1px,1px,1px);
    overflow: hidden; height: 1px; width: 1px; padding: 0; border: 0;
  }

  .anb-search-btn-wrap {
    background-color: var(--anb-search-bg, #e8e8ed);
    cursor: pointer; border-radius: 12px; margin-top: -2px;
    padding: 5px 12px 4px; font-size: 12px; line-height: 1.333;
    font-weight: 400; letter-spacing: -0.01em;
    transition: background-color 300ms cubic-bezier(0.4,0,0.25,1);
  }
  .anb-search-btn-wrap:hover { background-color: var(--anb-search-bg-hover, #d2d2d7); }

  .anb-search-btn {
    color: var(--anb-search-color, #1d1d1f);
    background: none; border: 0; cursor: pointer; font: inherit; padding: 0;
  }
  .anb-search-btn:hover { color: var(--anb-link-hover, #06c); }
  @media only screen and (max-width: 767px) { .anb-search-btn span { display: none; } }

  .anb-search-tray {
    font-size: 14px; font-weight: 400; letter-spacing: -0.016em;
    visibility: hidden; position: relative; z-index: 2;
    max-height: 0; color: var(--anb-text, #1d1d1f); overflow: hidden;
    transition: max-height 0.4s cubic-bezier(0.4,0,0.25,1), visibility 0s linear 0.4s;
  }
  .anb-search-tray.is-open { visibility: visible; max-height: 600px; transition-delay: 0s; }

  .anb-search-inner, .anb-search-results {
    max-width: var(--anb-max-width, 980px);
    padding: 0 22px; margin: 0 auto;
  }
  .anb-search-inner { padding-top: 33px; }

  .anb-search-form {
    font-size: 21px; font-weight: 600; letter-spacing: 0.011em;
    font-family: "SF Pro Display","SF Pro Icons","Helvetica Neue",Helvetica,Arial,sans-serif;
    width: 100%;
  }
  .anb-search-row {
    display: flex; align-items: center;
    border-bottom: 1px solid rgba(210,210,215,0.5);
    padding-bottom: 12px;
  }
  .anb-search-form input {
    font-family: "SF Pro Display","SF Pro Icons","Helvetica Neue",Helvetica,Arial,sans-serif;
    font-size: inherit; border: none; outline: none;
    background: transparent; color: var(--anb-text, #1d1d1f);
    width: 100%; margin-left: 8px; caret-color: #1d1d1f;
  }
  .anb-search-form input::placeholder { color: #6e6e73; }
  .anb-search-clear {
    cursor: pointer; color: #86868b; font-size: 18px;
    border: 0; background: none;
    transition: color 300ms cubic-bezier(0.4,0,0.25,1);
    line-height: 1; padding: 0 4px;
  }
  .anb-search-clear:hover { color: var(--anb-text, #1d1d1f); }
  .anb-search-results { padding-top: 40px; padding-bottom: 64px; }

  /* ── Dark mode (از طریق CSS Variable) ── */
  .anb-dark { --anb-title-color: #f5f5f7; --anb-link-color: #f5f5f7; --anb-link-hover: #2997ff; --anb-icon-color: #f5f5f7; --anb-search-bg: #333336; --anb-search-bg-hover: #424245; --anb-search-color: #f5f5f7; --anb-text: #f5f5f7; }
  .anb-dark .anb-bg { background-color: rgba(29,29,31,0.9) !important; }
  .anb-dark .anb-tray { background-color: #1d1d1f; }
  .anb-dark .anb-link { border-top-color: #424245; }
`;

/* ─── اینجکت استایل در DOM ──────────────────────────────── */
const injectStyles = (id, css) => {
  if (typeof document !== "undefined" && !document.getElementById(id)) {
    const tag = document.createElement("style");
    tag.id = id;
    tag.textContent = css;
    document.head.appendChild(tag);
  }
};

/* ═══════════════════════════════════════════════════════════
   کامپوننت AppleNaviBase
   ═══════════════════════════════════════════════════════════ */
const AppleNaviBase = ({
  children,
  /* ── محتوا ── */
  title        = "Newsroom",
  titleHref    = "/newsroom/",
  navItems     = [],

  /* ── ظاهر ── */
  dark         = false,
  className    = "",
  style        = {},

  /* ── رفتار ── */
  searchAction = "/search/",
  onSearch     = null,

  /* ── slot‌های قابل override ── */
  renderTitle       = null,   // () => ReactNode
  renderNavItem     = null,   // (item, idx) => ReactNode
  renderExtra       = null,   // () => ReactNode — بعد از لینک‌ها
  renderSearchTray  = null,   // ({ query, isOpen, onClose }) => ReactNode
  renderSearchIcon  = null,   // () => ReactNode — آیکون داخل سرچ باکس
}) => {

  const [menuOpen,   setMenuOpen]   = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query,      setQuery]      = useState("");
  const inputRef = useRef(null);

  useEffect(() => { injectStyles("apple-nav-base-styles", APPLE_NAV_BASE_STYLES); }, []);

  useEffect(() => {
    if (searchOpen && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [searchOpen]);

  const closeSearch = () => { setSearchOpen(false); setQuery(""); };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSearch) onSearch(query);
  };

  const navClass = [
    "anb-nav",
    dark      ? "anb-dark" : "",
    className,
  ].filter(Boolean).join(" ");

  /* ─── رندر عنوان ─── */
  const TitleNode = renderTitle
    ? renderTitle()
    : <a href={titleHref}>{title}</a>;

  /* ─── رندر لینک‌های منو ─── */
  const ItemNodes = navItems.map((item, idx) =>
    renderNavItem
      ? <li key={idx} className="anb-item">{renderNavItem(item, idx)}</li>
      : (
        <li key={idx} className="anb-item">
          <a className="anb-link" href={item.href}>{item.label}</a>
        </li>
      )
  );

  /* ─── رندر پنل سرچ ─── */
  // const SearchTrayNode = renderSearchTray
  //   ? renderSearchTray({ query, isOpen: searchOpen, onClose: closeSearch })
  //   : (
  //     <div className={`anb-search-tray${searchOpen ? " is-open" : ""}`} aria-hidden={!searchOpen}>
  //       <div className="anb-search-inner">
  //         <form className="anb-search-form" action={searchAction} method="get" onSubmit={handleSubmit}>
  //           <div className="anb-search-row">
  //             {renderSearchIcon
  //               ? renderSearchIcon()
  //               : <span aria-hidden="true" style={{ color:"#6e6e73", fontSize:17 }}>⌕</span>
  //             }
  //             <input
  //               ref={inputRef}
  //               type="text"
  //               name="q"
  //               placeholder={`Search ${title}`}
  //               aria-label={`Search ${title}`}
  //               autoComplete="off"
  //               value={query}
  //               onChange={(e) => setQuery(e.target.value)}
  //             />
  //             {query && (
  //               <button className="anb-search-clear" type="button" aria-label="Clear" onClick={() => setQuery("")}>
  //                 ✕
  //               </button>
  //             )}
  //           </div>
  //           <div role="status" aria-live="polite" style={{width:0,height:0,opacity:0}} />
  //         </form>
  //       </div>
  //       <div className="anb-search-results" />
  //     </div>
  //   );

  return (
    <nav className={navClass} role="navigation" aria-label={title} style={style}>
      <div className="anb-wrapper">
        <div className="anb-bg" />

        <div className="anb-content">
          {/* عنوان */}
          {/* <span className="anb-title">{TitleNode}</span> */}

          {/* منو */}
          <div className="anb-menu">
            <div className="anb-actions">

              {children}

              {/* همبرگر موبایل */}
              {/* <div className="anb-hamburger-wrap">
                <button
                  className={`anb-hamburger${menuOpen ? " is-open" : ""}`}
                  aria-expanded={menuOpen}
                  onClick={() => setMenuOpen((v) => !v)}
                >
                  <span className="anb-sr-only">{menuOpen ? "Close" : "Open"} navigation</span>
                  <svg viewBox="0 0 16 9" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                    <polyline
                    shapeRendering="geometricPrecision"
                    stroke="currentColor"
                    strokeLinecap="round"
                      strokeLinejoin="round"
                      fill="none"
                      points="15.265 .835 8 8.167 .735 .835"
                      />
                      </svg>
                      </button>
                      </div> */}

              {/* لیست لینک‌ها */}
              {/* <div className={`anb-action anb-tray${menuOpen ? " is-open" : ""}`}>
                <ul className="anb-items">
                  {ItemNodes}
                  </ul>
                  </div> */}

              {/* slot اضافی (مثلاً دکمه‌های سفارشی) */}
              {/* {renderExtra && (
                <div className="anb-action">{renderExtra()}</div>
              )} */}

              {/* دکمه سرچ */}
              {/* <div className="anb-action">
                <div className="anb-search-btn-wrap">
                <button
                className="anb-search-btn"
                type="button"
                aria-expanded={searchOpen}
                onClick={() => (searchOpen ? closeSearch() : setSearchOpen(true))}
                >
                {searchOpen ? "Close" : <>Search <span>{title}</span></>}
                </button>
                </div>
                </div> */}

            </div>
          </div>
        </div>

        {/* پنل سرچ */}
        {/* {SearchTrayNode} */}

      </div>
    </nav>
  );
};

export default AppleNaviBase;
