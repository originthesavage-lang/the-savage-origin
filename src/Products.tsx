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
type Category = {
  id: string;
  name: string;
};
export default function Products() {
  const [products, setProducts] = React.useState<Product[]>([]);
  const [categories, setCategories] = React.useState<Category[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState('');
  const [message, setMessage] = React.useState('');
  const [name, setName] = React.useState('');
  const [description, setDescription] = React.useState('');
  const [price, setPrice] = React.useState('');
  const [category, setCategory] = React.useState('');
  async function loadData() {
    setLoading(true);
    setError('');
    const [productsResult, categoriesResult] = await Promise.all([
      supabase
        .from('products')
        .select('id, name, description, price, category, created_at')
        .order('created_at', { ascending: false }),
      supabase
        .from('categories')
        .select('id, name')
        .order('name', { ascending: true }),
    ]);
    if (productsResult.error || categoriesResult.error) {
      setError('Impossible de charger les produits ou les catégories.');
      setLoading(false);
      return;
    }
    setProducts((productsResult.data || []) as Product[]);
    setCategories((categoriesResult.data || []) as Category[]);
    setLoading(false);
  }
  React.useEffect(() => {
    loadData();
  }, []);
  async function createProduct(e: React.FormEvent) {
    e.preventDefault();
    setMessage('');
    const productPrice = Number(price);
    if (
      !name.trim() ||
      !Number.isFinite(productPrice) ||
      productPrice <= 0 ||
      !category
    ) {
      setMessage('Vérifie tous les champs.');
      return;
    }
    setSaving(true);
    const { error } = await supabase
      .from('products')
      .insert({
        name: name.trim(),
        description: description.trim() || null,
        price: productPrice,
        category,
      });
    if (error) {
      setMessage('Erreur lors de la création du produit.');
      setSaving(false);
      return;
    }
    setName('');
    setDescription('');
    setPrice('');
    setCategory('');
    setMessage('Produit créé avec succès.');
    await loadData();
    setSaving(false);
  }
  return (
    <section>
      <h2>PRODUCTS</h2>
      <h3>ADD PRODUCT</h3>
      <form onSubmit={createProduct}>
        <input
          type="text"
          placeholder="PRODUCT NAME"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <textarea
          placeholder="PRODUCT DESCRIPTION"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <input
          type="number"
          min="0.01"
          step="0.01"
          placeholder="PRICE (DA)"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          required
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          required
        >
          <option value="">SELECT CATEGORY</option>
          {categories.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>
        <button type="submit" disabled={saving}>
          {saving ? 'CREATING...' : 'ADD PRODUCT'}
        </button>
      </form>
      <p>{message}</p>
      <h3>YOUR PRODUCTS</h3>
      <button type="button" onClick={loadData}>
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
          <p>
            Category:{' '}
            {categories.find((item) => item.id === product.category)?.name
              || 'Unknown category'}
          </p>
          <p>{product.description || 'No description'}</p>
        </article>
      ))}
    </section>
  );
}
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
