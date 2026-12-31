import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import Admin from './Admin';
import { supabase } from './lib/supabase';
const products = [
  { color: '#F0EDE5', name: 'IVORY' },
  { color: '#171717', name: 'BLACK' },
  { color: '#77796A', name: 'OLIVE' },
  { color: '#704747', name: 'BURGUNDY' },
  { color: '#292929', name: 'CHARCOAL' },
];

function App() {
  const [selectedColor, setSelectedColor] = React.useState('#F5F3EF');

  return (
  <main className="home">
    <header className="header">
      <a className="logo" href="#">TS<span>.</span></a>
        <nav>
          <a href="#collections">COLLECTIONS</a>
          <a href="#drop">DROPS</a>
          <a href="#story">STORY</a>
          <a href="#archive">ARCHIVE</a>
        </nav>

        <div className="header-icons">
          <button aria-label="Search">⌕</button>
          <button aria-label="Favorites">♡</button>
          <button aria-label="Bag">♧</button>
        </div>
      </header>

      <section className="hero" id="drop">
        <p className="eyebrow">THE ORIGIN OF SOMETHING DIFFERENT</p>

        <h1>THE SAVAGE<br />ORIGIN</h1>

        <p className="slogan">BORN WILD. BUILT DIFFERENT.</p>

        <div className="collection" id="collections">
          <p className="drop-label">THE FIRST CHAPTER</p>
          <h2>DROP 001</h2>

          <div className="metal-rail" aria-label="Empty clothing rail">
  <div className="rail-support" />
  <div className="rail-bar" />
  <div className="rail-support" />
</div>
<div className="rail-controls">
  <button>PREV</button>

  <div className="rail-dots">
    <span className="active" />
    <span />
    <span />
    <span />
    <span />
  </div>

  <div className="color-dots">
  {['#F5F3EF', '#171717', '#77796A', '#704747', '#B99A5B'].map((color) => (
    <button
      key={color}
      className={`color-dot ${selectedColor === color ? 'selected' : ''}`}
      style={{ backgroundColor: color }}
      onClick={() => setSelectedColor(color)}
      aria-label={`Select color ${color}`}
    />
  ))}
</div>

  <button>NEXT</button>
</div>
          <button className="explore-button">
            EXPLORE DROP <span>↗</span>
          </button>
        </div>
      </section>

      <footer>
        <span>THE SAVAGE ORIGIN</span>
        <span>EST. 2026</span>
      </footer>
    </main>
  );
}

const Page = window.location.pathname === '/admin' ? Admin : App;

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Page />
  </React.StrictMode>
);
