import React from 'react';
import { supabase } from './supabase';

type Product = {
  id: string;
  name: string;
  description: string | null;
  price: number;
  category: string | null;
  created_at: string;
};

export default function Products() {
  const [products, setProducts] = React.useState<Product[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState('');

  async function loadProducts() {
    setLoading(true);
    setError('');

    const { data, error } = await supabase
      .from('products')
      .select('id, name, description, price, category, created_at')
      .order('created_at', { ascending: false });

    if (error) {
      setError('Impossible de charger les produits.');
      setLoading(false);
      return;
    }

    setProducts((data || []) as Product[]);
    setLoading(false);
  }

  React.useEffect(() => {
    loadProducts();
  }, []);

  return (
    <section>
      <h2>PRODUCTS</h2>

      <button type="button" onClick={loadProducts}>
        REFRESH
      </button>

      {loading && <p>Loading products...</p>}

      {error && <p>{error}</p>}

      {!loading && !error && products.length === 0 && (
        <p>No products yet.</p>
      )}

      {products.map((product) => (
        <article
          key={product.id}
          style={{
            border: '1px solid #777',
            padding: 16,
            marginBottom: 12,
          }}
        >
          <h3>{product.name}</h3>
          <p>Price: {product.price} DA</p>
          <p>Category: {product.category || 'No category'}</p>
          <p>{product.description || 'No description'}</p>
        </article>
      ))}
    </section>
  );
}
