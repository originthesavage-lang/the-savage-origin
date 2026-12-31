import './index.css';
import React from 'react';
import ReactDOM from 'react-dom/client';

function App() {
  return (
    <main>
      <h1>THE SAVAGE ORIGIN</h1>
      <p>BORN WILD. BUILT DIFFERENT.</p>
      <h2>DROP 001</h2>
    </main>
  );
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
