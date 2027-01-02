
import React from 'react';
import { supabase } from './supabase';
import Products from './Products';
type PromoCode = {
  id: string;
  code: string;
  discount_amount_da: number;
  is_active: boolean;
  is_used: boolean;
  created_at: string;
};

export default function Admin() {
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [loading, setLoading] = React.useState(true);
  const [authorized, setAuthorized] = React.useState(false);
  const [error, setError] = React.useState('');

  const [codes, setCodes] = React.useState<PromoCode[]>([]);
  const [newCode, setNewCode] = React.useState('');
  const [discount, setDiscount] = React.useState('');
  const [promoLoading, setPromoLoading] = React.useState(false);
  const [promoMessage, setPromoMessage] = React.useState('');

  async function loadPromoCodes() {
    const { data, error } = await supabase
      .from('promo_codes')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      setPromoMessage('Impossible de charger les codes promo.');
      return;
    }

    setCodes((data || []) as PromoCode[]);
  }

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

  React.useEffect(() => {
    if (authorized) {
      loadPromoCodes();
    }
  }, [authorized]);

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

  async function createPromoCode(e: React.FormEvent) {
    e.preventDefault();
    setPromoMessage('');

    const amount = Number(discount);
    const code = newCode.trim().toUpperCase();

    if (!code || !Number.isInteger(amount) || amount <= 0) {
      setPromoMessage('Entre un code et une réduction entière en DA.');
      return;
    }

    setPromoLoading(true);

    const { error } = await supabase
      .from('promo_codes')
      .insert({
        code,
        discount_amount_da: amount,
      });

    if (error) {
      setPromoMessage(
        error.code === '23505'
          ? 'Ce code existe déjà.'
          : 'Erreur lors de la création du code.'
      );
    } else {
      setPromoMessage('Code promo créé avec succès.');
      setNewCode('');
      setDiscount('');
      await loadPromoCodes();
    }

    setPromoLoading(false);
  }

  async function togglePromoCode(promo: PromoCode) {
    if (promo.is_used) return;

    const { error } = await supabase
      .from('promo_codes')
      .update({ is_active: !promo.is_active })
      .eq('id', promo.id);

    if (error) {
      setPromoMessage('Impossible de modifier ce code.');
      return;
    }

    await loadPromoCodes();
  }

  async function logout() {
    await supabase.auth.signOut();
    setAuthorized(false);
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
<Products />
      <section style={{ marginTop: 40 }}>
        <h2>PROMO CODES</h2>
        <p>Create single-use discount codes in DA.</p>

        <form onSubmit={createPromoCode}>
          <input
            type="text"
            placeholder="PROMO CODE"
            value={newCode}
            onChange={(e) => setNewCode(e.target.value)}
            required
          />

          <input
            type="number"
            min="1"
            step="1"
            placeholder="DISCOUNT AMOUNT (DA)"
            value={discount}
            onChange={(e) => setDiscount(e.target.value)}
            required
          />

          <button type="submit" disabled={promoLoading}>
            {promoLoading ? 'CREATING...' : 'CREATE PROMO CODE'}
          </button>
        </form>

        <p>{promoMessage}</p>

        <h3>YOUR PROMO CODES</h3>

        {codes.length === 0 ? (
          <p>No promo codes yet.</p>
        ) : (
          codes.map((promo) => (
            <div
              key={promo.id}
              style={{
                border: '1px solid #777',
                padding: 16,
                marginBottom: 12,
              }}
            >
              <h3>{promo.code}</h3>

              <p>
                Discount: {promo.discount_amount_da} DA
              </p>

              <p>
                Status:{' '}
                {promo.is_used
                  ? 'EXPIRED - USED'
                  : promo.is_active
                  ? 'ACTIVE'
                  : 'INACTIVE'}
              </p>

              {!promo.is_used && (
                <button
                  type="button"
                  onClick={() => togglePromoCode(promo)}
                >
                  {promo.is_active ? 'DEACTIVATE' : 'ACTIVATE'}
                </button>
              )}
            </div>
          ))
        )}
      </section>

      <button onClick={logout}>LOG OUT</button>
    </main>
  );
}
