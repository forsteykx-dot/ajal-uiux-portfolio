/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect } from "react";
import { createPortal } from "react-dom";
import { bootStudio } from "./ui/StudioApp";

function StudioShell() {
  return (
    <>
      <a className="skip-link" href="#content">
        Skip to content
      </a>
      <div className="loader" aria-hidden="true">
        <canvas />
      </div>
      <canvas id="gl" aria-hidden="true" />
      <header className="nav">
        <div className="nav-left">
          <a className="logo" href="/" aria-label="6G Studio">
            <svg width="64" height="24" viewBox="0 0 64 24" fill="currentColor" aria-hidden="true">
              <g className="logo-top">
                <path d="M32.0017 4.47023C39.6701 3.3177 46.4232 4.06718 49.5285 6.19903H64C62.7253 0.686191 48.6931 -1.51228 31.9983 1.09257V4.47023H32.0017Z" />
                <path d="M1.14161 13.7871H12.8539C14.112 10.1496 21.4077 6.30562 30.6703 4.68341C31.1163 4.6068 31.559 4.53352 31.9983 4.47023V1.09257C31.3693 1.18917 30.7336 1.29577 30.0979 1.40569C16.139 3.85066 4.78943 8.89383 1.14161 13.7871Z" />
              </g>
              <g className="logo-bottom">
                <path d="M0 17.8043C1.27474 23.3171 15.3069 25.5156 32.0017 22.9108V19.5331C24.3332 20.6856 17.5801 19.9362 14.4748 17.8043H0Z" />
                <path d="M33.3297 19.3166C32.8837 19.3932 32.441 19.4665 32.0017 19.5298V22.9074C32.6307 22.8108 33.2664 22.7042 33.9021 22.5943C47.861 20.1493 59.2106 15.1095 62.8584 10.2129L42.163 10.2196C46.6429 13.7871 42.589 17.6944 33.3263 19.3166H33.3297Z" />
              </g>
            </svg>
          </a>
          <div className="clocks">
            <p className="clock">
              <span className="grey">Paris (FR)</span>
              <span data-tz="Europe/Paris">--:--</span>
              <span className="grey" data-ampm="Europe/Paris" />
            </p>
            <p className="clock">
              <span className="grey">Seoul (SK)</span>
              <span data-tz="Asia/Seoul">--:--</span>
              <span className="grey" data-ampm="Asia/Seoul" />
            </p>
          </div>
        </div>
        <div className="nav-right">
          <nav className="links" aria-label="Navigation">
            <a href="/" data-home="">
              Works
            </a>
            <a href="/about" data-open="about">
              About
            </a>
            <a href="/clients" data-open="clients">
              Clients
            </a>
            <a href="/contact" data-open="contact">
              Contact
            </a>
          </nav>
          <button className="sound" type="button" aria-pressed="true">
            <span className="sound-label">Sound on</span>
            <span className="chip wave" aria-hidden="true">
              <span className="chip-icon">
                <svg viewBox="0 0 20 24" width="19" height="23">
                  <path />
                </svg>
              </span>
            </span>
          </button>
        </div>
      </header>
      <nav className="filters" aria-label="Filter works" />
      <aside className="brands" aria-label="Selected clients">
        <p className="grey brands-label">My clients include</p>
        <ul className="brand-logos" />
      </aside>
      <footer className="foot">
        <p className="copyright grey">
          <span data-year="">2026</span> © 6GSTUDIO
        </p>
        <div className="scroll-hint">
          <p className="grey">Scroll to discover</p>
        </div>
        <div className="worlds" />
      </footer>
      <div className="worlds-switch" />
      <main id="content" tabIndex={-1}>
        <div className="page-text">
          <h1>Logos by 6G Studio</h1>
          <p>Logos projects by 6G Studio, branding and social media design between Paris and Seoul.</p>
          <nav aria-label="Works">
            <ul>
              <li>
                <a href="/projects/82-logo">+82: LOGO</a>
              </li>
              <li>
                <a href="/projects/agence-tali-logo">AGENCE TALI: LOGO</a>
              </li>
              <li>
                <a href="/projects/boda-media-logo">BODA MEDIA: LOGO</a>
              </li>
              <li>
                <a href="/projects/hype-logo">HYPE: LOGO</a>
              </li>
              <li>
                <a href="/projects/hyperswap-logo">HYPERSWAP: LOGO</a>
              </li>
              <li>
                <a href="/projects/kultur-logo">KULTUR: LOGO</a>
              </li>
              <li>
                <a href="/projects/mashup-logo">MASHUP: LOGO</a>
              </li>
              <li>
                <a href="/projects/runess-logo">RUNESS: LOGO</a>
              </li>
            </ul>
          </nav>
          <nav aria-label="Pages">
            <ul>
              <li>
                <a href="/">Works</a>
              </li>
              <li>
                <a href="/about">About</a>
              </li>
              <li>
                <a href="/clients">Clients</a>
              </li>
              <li>
                <a href="/contact">Contact</a>
              </li>
            </ul>
          </nav>
        </div>
        <p className="route-status" role="status" />
        <div className="overlays" />
      </main>
      <canvas id="gl-front" aria-hidden="true" />
      <div className="edge-blur edge-top" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
        <i />
        <i className="edge-rgb" />
        <i className="edge-rgb" />
      </div>
      <div className="edge-blur edge-bottom" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
        <i />
        <i className="edge-rgb" />
        <i className="edge-rgb" />
      </div>
      <svg className="edge-filters" width="0" height="0" aria-hidden="true">
        <filter id="edge-rgb-near" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feColorMatrix in="SourceGraphic" values="1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0" result="r" />
          <feOffset in="r" dy="-1.5" result="rs" />
          <feMerge result="red">
            <feMergeNode in="r" />
            <feMergeNode in="rs" />
          </feMerge>
          <feColorMatrix in="SourceGraphic" values="0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0" result="green" />
          <feColorMatrix in="SourceGraphic" values="0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0" result="b" />
          <feOffset in="b" dy="1.5" result="bs" />
          <feMerge result="blue">
            <feMergeNode in="b" />
            <feMergeNode in="bs" />
          </feMerge>
          <feBlend in="red" in2="green" mode="screen" result="rg" />
          <feBlend in="rg" in2="blue" mode="screen" />
        </filter>
        <filter id="edge-rgb-far" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feColorMatrix in="SourceGraphic" values="1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0" result="r" />
          <feOffset in="r" dy="-3" result="rs" />
          <feMerge result="red">
            <feMergeNode in="r" />
            <feMergeNode in="rs" />
          </feMerge>
          <feColorMatrix in="SourceGraphic" values="0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0" result="green" />
          <feColorMatrix in="SourceGraphic" values="0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0" result="b" />
          <feOffset in="b" dy="3" result="bs" />
          <feMerge result="blue">
            <feMergeNode in="b" />
            <feMergeNode in="bs" />
          </feMerge>
          <feBlend in="red" in2="green" mode="screen" result="rg" />
          <feBlend in="rg" in2="blue" mode="screen" />
        </filter>
      </svg>
    </>
  );
}

export default function App() {
  useEffect(() => {
    void bootStudio();
  }, []);

  return createPortal(<StudioShell />, document.body);
}
