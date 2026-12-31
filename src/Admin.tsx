import React from 'react';
import { supabase } from './lib/supabase';

export default function Admin() {
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [loading, setLoading] = React.useState(true);
  const [authorized, setAuthorized] = React.useState(false);
  const [error, setError] = React.useState('');

  React.useEffect(() => {
    async function checkAdmin() {
      const { data } = await supabase.auth.getSession();

      if (data.session) {
        const { data: isAdmin } = await supabase.rpc('is_admin');
        setAuthorized(isAdmin === true);
      }

      setLoading(false);
    }

    checkAdmin();
  }, []);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError('E-mail ou mot de passe incorrect.');
      return;
    }

    const { data: isAdmin, error: adminError } =
      await supabase.rpc('is_admin');

    if (adminError || isAdmin !== true) {
      await supabase.auth.signOut();
      setError('Accès administrateur refusé.');
      return;
    }

    setAuthorized(true);
  }

  if (loading) return <p>Loading...</p>;

  if (!authorized) {
    return (
      <main className="admin">
        <h1>THE SAVAGE ORIGIN</h1>
        <h2>ADMIN LOGIN</h2>

        <form onSubmit={handleLogin}>
          <input
            type="email"
            placeholder="E-mail"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button type="submit">LOGIN</button>
        </form>

        <p>{error}</p>
      </main>
    );
  }

  return (
    <main className="admin">
      <h1>THE SAVAGE ORIGIN</h1>
      <p>ADMIN CENTER</p>
      <h2>Welcome to your Admin Center</h2>
      <button onClick={() => supabase.auth.signOut().then(() => {
        setAuthorized(false);
      })}>
        LOG OUT
      </button>
    </main>
  );
}
