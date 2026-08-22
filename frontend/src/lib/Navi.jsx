import { useEffect, useRef } from "react";

const switcherStyles = `
  .navi-switcher {
    position: fixed;
    z-index: 1;
    top: 40px;
    left: 50%;
    translate: -50%;
    display: flex;
    align-items: center;
    gap: 8px;
    width: 244px;
    max-width: 244px;
    height: 70px;
    box-sizing: border-box;
    padding: 8px 12px 10px;
    margin: 0 auto;
    border: none;
    border-radius: 99em;

    background: rgba(187, 187, 188, 0.12);
    backdrop-filter: blur(12px) saturate(150%);
    -webkit-backdrop-filter: blur(12px) saturate(150%);

    box-shadow:
      inset 0 0 0 1px rgba(255, 255, 255, 0.10),
      inset 1.8px 3px 0px -2px rgba(255, 255, 255, 0.90),
      inset -2px -2px 0px -2px rgba(255, 255, 255, 0.80),
      inset -3px -8px 1px -6px rgba(255, 255, 255, 0.60),
      inset -0.3px -1px 4px 0px rgba(0, 0, 0, 0.12),
      inset -1.5px 2.5px 0px -2px rgba(0, 0, 0, 0.20),
      inset 0px 3px 4px -2px rgba(0, 0, 0, 0.20),
      inset 2px -6.5px 1px -4px rgba(0, 0, 0, 0.10),
      0px 1px 5px 0px rgba(0, 0, 0, 0.10),
      0px 6px 16px 0px rgba(0, 0, 0, 0.08);

    transition:
      background-color 400ms cubic-bezier(1, 0.0, 0.4, 1),
      box-shadow 400ms cubic-bezier(1, 0.0, 0.4, 1);
  }

  .navi-switcher__legend {
    position: absolute;
    width: 1px; height: 1px;
    margin: -1px; border: 0; padding: 0;
    white-space: nowrap;
    clip-path: inset(100%);
    clip: rect(0 0 0 0);
    overflow: hidden;
  }

  .navi-switcher__input {
    clip: rect(0 0 0 0);
    clip-path: inset(100%);
    height: 1px; width: 1px;
    overflow: hidden;
    position: absolute;
    white-space: nowrap;
  }

  .navi-switcher__icon {
    display: block;
    width: 100%;
    transition: scale 200ms cubic-bezier(0.5, 0, 0, 1);
  }

  .navi-switcher__option {
    --c: #224;
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 0 16px;
    width: 68px;
    height: 100%;
    box-sizing: border-box;
    border-radius: 99em;
    opacity: 1;
    transition: all 160ms;
  }

  .navi-switcher__option:hover {
    --c: #0052f5;
    cursor: pointer;
  }

  .navi-switcher__option:hover .navi-switcher__icon {
    scale: 1.2;
  }

  .navi-switcher__option:has(input:checked) {
    --c: #224;
    cursor: auto;
  }

  .navi-switcher__option:has(input:checked) .navi-switcher__icon {
    scale: 1;
  }

  .navi-switcher::after {
    content: '';
    position: absolute;
    left: 4px;
    top: 4px;
    display: block;
    width: 84px;
    height: calc(100% - 10px);
    border-radius: 99em;
    background: rgba(187, 187, 188, 0.36);
    backdrop-filter: blur(6px) saturate(150%);
    -webkit-backdrop-filter: blur(6px) saturate(150%);
    z-index: -1;
    box-shadow:
      inset 0 0 0 1px rgba(255, 255, 255, 0.10),
      inset 2px 1px 0px -1px rgba(255, 255, 255, 0.90),
      inset -1.5px -1px 0px -1px rgba(255, 255, 255, 0.80),
      inset -2px -6px 1px -5px rgba(255, 255, 255, 0.60),
      inset -1px 2px 3px -1px rgba(0, 0, 0, 0.20),
      inset 0px -4px 1px -2px rgba(0, 0, 0, 0.10),
      0px 3px 6px 0px rgba(0, 0, 0, 0.08);
  }

  .navi-switcher:has(input[c-option="1"]:checked)::after {
    translate: 0 0;
    transform-origin: right;
    transition:
      background-color 400ms cubic-bezier(1, 0.0, 0.4, 1),
      box-shadow 400ms cubic-bezier(1, 0.0, 0.4, 1),
      translate 400ms cubic-bezier(1, 0.0, 0.4, 1);
    animation: naviScaleToggle1 440ms ease;
  }

  .navi-switcher:has(input[c-option="2"]:checked)::after {
    translate: 76px 0;
    transition:
      background-color 400ms cubic-bezier(1, 0.0, 0.4, 1),
      box-shadow 400ms cubic-bezier(1, 0.0, 0.4, 1),
      translate 400ms cubic-bezier(1, 0.0, 0.4, 1);
    animation: naviScaleToggle2 440ms ease;
  }

  .navi-switcher[c-previous="1"]:has(input[c-option="2"]:checked)::after {
    transform-origin: left;
  }

  .navi-switcher[c-previous="3"]:has(input[c-option="2"]:checked)::after {
    transform-origin: right;
  }

  .navi-switcher:has(input[c-option="3"]:checked)::after {
    translate: 152px 0;
    transform-origin: left;
    transition:
      background-color 400ms cubic-bezier(1, 0.0, 0.4, 1),
      box-shadow 400ms cubic-bezier(1, 0.0, 0.4, 1),
      translate 400ms cubic-bezier(1, 0.0, 0.4, 1);
    animation: naviScaleToggle3 440ms ease;
  }

  @keyframes naviScaleToggle1 {
    0%   { scale: 1 1; }
    50%  { scale: 1.1 1; }
    100% { scale: 1 1; }
  }

  @keyframes naviScaleToggle2 {
    0%   { scale: 1 1; }
    50%  { scale: 1.2 1; }
    100% { scale: 1 1; }
  }

  @keyframes naviScaleToggle3 {
    0%   { scale: 1 1; }
    50%  { scale: 1.1 1; }
    100% { scale: 1 1; }
  }
`;

function Navi() {
  const switcherRef = useRef(null);

  useEffect(() => {
    const styleTag = document.createElement("style");
    styleTag.setAttribute("data-navi", "");
    styleTag.textContent = switcherStyles;
    document.head.appendChild(styleTag);
    return () => styleTag.remove();
  }, []);

  useEffect(() => {
    const el = switcherRef.current;
    if (!el) return;

    const radios = el.querySelectorAll('input[type="radio"]');
    let previousValue = null;

    const initiallyChecked = el.querySelector('input[type="radio"]:checked');
    if (initiallyChecked) {
      previousValue = initiallyChecked.getAttribute("c-option");
      el.setAttribute("c-previous", previousValue);
    }

    const handlers = [];
    radios.forEach((radio) => {
      const handler = () => {
        if (radio.checked) {
          el.setAttribute("c-previous", previousValue ?? "");
          previousValue = radio.getAttribute("c-option");
        }
      };
      radio.addEventListener("change", handler);
      handlers.push({ radio, handler });
    });

    return () => {
      handlers.forEach(({ radio, handler }) =>
        radio.removeEventListener("change", handler)
      );
    };
  }, []);

  return (
    <fieldset className="navi-switcher" ref={switcherRef}>
      <legend className="navi-switcher__legend">Navigation</legend>

      {/* Option 1 */}
      <label className="navi-switcher__option">
        <input
          className="navi-switcher__input"
          type="radio"
          name="navi"
          value="option1"
          c-option="1"
          defaultChecked
        />
        <svg
          className="navi-switcher__icon"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 36 36"
        >
          <path
            fill="var(--c)"
            fillRule="evenodd"
            d="M18 12a6 6 0 1 1 0 12 6 6 0 0 1 0-12Zm0 2a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z"
            clipRule="evenodd"
          />
          <path
            fill="var(--c)"
            d="M17 6.038a1 1 0 1 1 2 0v3a1 1 0 0 1-2 0v-3ZM24.244 7.742a1 1 0 1 1 1.618 1.176L24.1 11.345a1 1 0 1 1-1.618-1.176l1.763-2.427ZM29.104 13.379a1 1 0 0 1 .618 1.902l-2.854.927a1 1 0 1 1-.618-1.902l2.854-.927ZM29.722 20.795a1 1 0 0 1-.619 1.902l-2.853-.927a1 1 0 1 1 .618-1.902l2.854.927ZM25.862 27.159a1 1 0 0 1-1.618 1.175l-1.763-2.427a1 1 0 1 1 1.618-1.175l1.763 2.427ZM19 30.038a1 1 0 0 1-2 0v-3a1 1 0 1 1 2 0v3ZM11.755 28.334a1 1 0 0 1-1.618-1.175l1.764-2.427a1 1 0 1 1 1.618 1.175l-1.764 2.427ZM6.896 22.697a1 1 0 1 1-.618-1.902l2.853-.927a1 1 0 1 1 .618 1.902l-2.853.927ZM6.278 15.28a1 1 0 1 1 .618-1.901l2.853.927a1 1 0 1 1-.618 1.902l-2.853-.927ZM10.137 8.918a1 1 0 0 1 1.618-1.176l1.764 2.427a1 1 0 0 1-1.618 1.176l-1.764-2.427Z"
          />
        </svg>
      </label>

      {/* Option 2 */}
      <label className="navi-switcher__option">
        <input
          className="navi-switcher__input"
          type="radio"
          name="navi"
          value="option2"
          c-option="2"
        />
        {/* <svg className="navi-switcher__icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 36 36">
          <path fill="var(--c)" d="M12.5 8.473a10.968 10.968 0 0 1 8.785-.97 7.435 7.435 0 0 0-3.737 4.672l-.09.373A7.454 7.454 0 0 0 28.732 20.4a10.97 10.97 0 0 1-5.232 7.125l-.497.27c-5.014 2.566-11.175.916-14.234-3.813l-.295-.483C5.53 18.403 7.13 11.93 12.017 8.77l.483-.297Zm4.234.616a8.946 8.946 0 0 0-2.805.883l-.429.234A9 9 0 0 0 10.206 22.5l.241.395A9 9 0 0 0 22.5 25.794l.416-.255a8.94 8.94 0 0 0 2.167-1.99 9.433 9.433 0 0 1-2.782-.313c-5.043-1.352-8.036-6.535-6.686-11.578l.147-.491c.242-.745.573-1.44.972-2.078Z"/>
        </svg> */}
      </label>

      {/* Option 3 */}
      <label className="navi-switcher__option">
        <input
          className="navi-switcher__input"
          type="radio"
          name="navi"
          value="option3"
          c-option="3"
        />
        {/* <svg className="navi-switcher__icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 36 36">
          <path fill="var(--c)" d="M5 21a1 1 0 0 1 1-1h24a1 1 0 1 1 0 2H6a1 1 0 0 1-1-1ZM12 25a1 1 0 0 1 1-1h10a1 1 0 1 1 0 2H13a1 1 0 0 1-1-1ZM15 29a1 1 0 0 1 1-1h4a1 1 0 1 1 0 2h-4a1 1 0 0 1-1-1ZM18 13a6 6 0 0 1 5.915 7h-2.041A4.005 4.005 0 0 0 18 15a4 4 0 0 0-3.874 5h-2.041A6 6 0 0 1 18 13ZM17 7.038a1 1 0 1 1 2 0v3a1 1 0 0 1-2 0v-3ZM24.244 8.742a1 1 0 1 1 1.618 1.176L24.1 12.345a1 1 0 1 1-1.618-1.176l1.763-2.427ZM29.104 14.379a1 1 0 0 1 .618 1.902l-2.854.927a1 1 0 1 1-.618-1.902l2.854-.927ZM6.278 16.28a1 1 0 1 1 .618-1.901l2.853.927a1 1 0 1 1-.618 1.902l-2.853-.927ZM10.137 9.918a1 1 0 0 1 1.618-1.176l1.764 2.427a1 1 0 0 1-1.618 1.176l-1.764-2.427Z"/>
        </svg> */}

        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className="navi-switcher__icon"
          xmlns="http://www.w3.org/2000/svg"
        >
          <g>
            <path
              fill="var(--c)"
              d="M20 9.838c0-.502-.25-.97-.668-1.248l-6.5-4.333c-.504-.336-1.16-.336-1.664 0l-6.5 4.333C4.251 8.868 4 9.336 4 9.838V18.5c0 .828.672 1.5 1.5 1.5h3v-3.5c0-1.933 1.567-3.5 3.5-3.5s3.5 1.567 3.5 3.5V20h3c.828 0 1.5-.672 1.5-1.5V9.838zm2 8.662c0 1.933-1.567 3.5-3.5 3.5h-5v-5.5c0-.829-.672-1.5-1.5-1.5s-1.5.671-1.5 1.5V22h-5C3.567 22 2 20.433 2 18.5V9.838c0-1.17.585-2.263 1.559-2.912l6.5-4.333c1.175-.784 2.707-.784 3.882 0l6.5 4.333C21.415 7.575 22 8.668 22 9.838V18.5z"
            />
          </g>
        </svg>
      </label>
    </fieldset>
  );
}

export default Navi;
