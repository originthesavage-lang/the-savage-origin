import React from 'react';

export default function Admin() {
  return (
    <main className="admin">
      <header>
        <h1>THE SAVAGE ORIGIN</h1>
        <p>ADMIN CENTER</p>
      </header>

      <nav>
        <button>Dashboard</button>
        <button>Products</button>
        <button>Orders</button>
        <button>Settings</button>
      </nav>

      <section>
        <h2>Welcome to your Admin Center</h2>
        <p>Manage your store from one place.</p>
      </section>
    </main>
  );
}
