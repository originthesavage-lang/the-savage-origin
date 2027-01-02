
import React from 'react';
import { supabase } from './supabase';

type Product = {
  id: string;
  name: string;
  description: string | null;
  price: number;
  old_price: number | null;
  category_id: string | null;
  created_at: string;
};

type Category = {
  id: string;
  name: string;
};

type Variant = {
  id: string;
  product_id: string;
  size: string;
  color: string;
  stock: number;
};

type ProductImage = {
  id: string;
  product_id: string;
  image_url: string;
  position: number;
  media_asset_id: string | null;
};

type MediaAsset = {
  id: string;
  file_name: string;
  storage_path: string;
  mime_type: string | null;
  folder: string;
};

const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

export default function Products() {
  const [products, setProducts] = React.useState<Product[]>([]);
  const [categories, setCategories] = React.useState<Category[]>([]);
  const [variants, setVariants] = React.useState<Variant[]>([]);
  const [images, setImages] = React.useState<ProductImage[]>([]);
  const [mediaAssets, setMediaAssets] = React.useState<MediaAsset[]>([]);

  const [loading, setLoading] = React.useState(true);
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState('');
  const [message, setMessage] = React.useState('');

  const [editingId, setEditingId] = React.useState<string | null>(null);

  const [name, setName] = React.useState('');
  const [description, setDescription] = React.useState('');
  const [price, setPrice] = React.useState('');
  const [oldPrice, setOldPrice] = React.useState('');
  const [category, setCategory] = React.useState('');

  const [selectedSizes, setSelectedSizes] = React.useState<string[]>([]);
  const [colors, setColors] = React.useState('');
  const [stocks, setStocks] = React.useState<Record<string, string>>({});

  const [selectedMediaIds, setSelectedMediaIds] = React.useState<string[]>([]);
  const [newFiles, setNewFiles] = React.useState<File[]>([]);

  async function loadData() {
    setLoading(true);
    setError('');

    const results = await Promise.all([
      supabase
        .from('products')
        .select('id, name, description, price, old_price, category_id, created_at')
        .order('created_at', { ascending: false }),

      supabase
        .from('categories')
        .select('id, name')
        .order('name'),

      supabase
        .from('product_variants')
        .select('id, product_id, size, color, stock'),

      supabase
        .from('product_images')
        .select('id, product_id, image_url, position, media_asset_id')
        .order('position'),

      supabase
        .from('media_assets')
        .select('id, file_name, storage_path, mime_type, folder')
        .order('created_at', { ascending: false }),
    ]);

    const failed = results.find((result) => result.error);

    if (failed?.error) {
      setError(failed.error.message);
    } else {
      setProducts(results[0].data || []);
      setCategories(results[1].data || []);
      setVariants(results[2].data || []);
      setImages(results[3].data || []);
      setMediaAssets(results[4].data || []);
    }

    setLoading(false);
  }

  React.useEffect(() => {
    loadData();
  }, []);

  function resetForm() {
    setEditingId(null);
    setName('');
    setDescription('');
    setPrice('');
    setOldPrice('');
    setCategory('');
    setSelectedSizes([]);
    setColors('');
    setStocks({});
    setSelectedMediaIds([]);
    setNewFiles([]);
    setMessage('');
  }

  function toggleSize(size: string) {
    setSelectedSizes((current) =>
      current.includes(size)
        ? current.filter((item) => item !== size)
        : [...current, size]
    );
  }

  function toggleMedia(id: string) {
    setSelectedMediaIds((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  }

  function editProduct(product: Product) {
    const productVariants = variants.filter(
      (item) => item.product_id === product.id
    );

    const productImages = images.filter(
      (item) => item.product_id === product.id
    );

    const existingSizes = Array.from(
      new Set(productVariants.map((item) => item.size))
    );

    const existingColors = Array.from(
      new Set(productVariants.map((item) => item.color))
    );

    const stockValues: Record<string, string> = {};

    productVariants.forEach((item) => {
      stockValues[`${item.size}|${item.color}`] = String(item.stock);
    });

    setEditingId(product.id);
    setName(product.name);
    setDescription(product.description || '');
    setPrice(String(product.price));
    setOldPrice(product.old_price ? String(product.old_price) : '');
    setCategory(product.category_id || '');
    setSelectedSizes(existingSizes);
    setColors(existingColors.join(', '));
    setStocks(stockValues);

    setSelectedMediaIds(
      productImages
        .map((item) => item.media_asset_id)
        .filter((id): id is string => Boolean(id))
    );

    setNewFiles([]);
    setMessage('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function uploadFiles(productId: string) {
    if (newFiles.length === 0) return;

    const uploadedAssets: {
      id: string;
      url: string;
    }[] = [];

    for (const file of newFiles) {
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '-');
      const path = `${Date.now()}-${Math.random()
        .toString(36)
        .slice(2)}-${safeName}`;

      const { error: uploadError } = await supabase.storage
        .from('product-images')
        .upload(path, file);

      if (uploadError) {
        throw new Error(`Upload image : ${uploadError.message}`);
      }

      const { data: urlData } = supabase.storage
        .from('product-images')
        .getPublicUrl(path);

      const { data: asset, error: assetError } = await supabase
        .from('media_assets')
        .insert({
          file_name: file.name,
          storage_path: path,
          mime_type: file.type || null,
          file_size: file.size,
          folder: 'Products',
        })
        .select('id')
        .single();

      if (assetError || !asset) {
        await supabase.storage.from('product-images').remove([path]);
        throw new Error(
          `Enregistrement média : ${assetError?.message || 'Erreur inconnue'}`
        );
      }

      uploadedAssets.push({
        id: asset.id,
        url: urlData.publicUrl,
      });
    }

    const allSelectedIds = [
      ...new Set([
        ...selectedMediaIds,
        ...uploadedAssets.map((item) => item.id),
      ]),
    ];

    const { data: existingImages, error: existingError } = await supabase
      .from('product_images')
      .select('media_asset_id, position')
      .eq('product_id', productId);

    if (existingError) {
      throw new Error(existingError.message);
    }

    const alreadyLinked = new Set(
      (existingImages || [])
        .map((item) => item.media_asset_id)
        .filter(Boolean)
    );

    let nextPosition =
      Math.max(-1, ...(existingImages || []).map((item) => item.position)) + 1;

    const assetsToLink = [
      ...allSelectedIds
        .filter((id) => !alreadyLinked.has(id))
        .map((id) => ({
          id,
          url:
            uploadedAssets.find((item) => item.id === id)?.url ||
            null,
        })),
    ];

    for (const item of assetsToLink) {
      let imageUrl = item.url;

      if (!imageUrl) {
        const asset = mediaAssets.find((media) => media.id === item.id);

        if (!asset) continue;

        const { data } = supabase.storage
          .from('product-images')
          .getPublicUrl(asset.storage_path);

        imageUrl = data.publicUrl;
      }

      const { error: imageError } = await supabase
        .from('product_images')
        .insert({
          product_id: productId,
          image_url: imageUrl,
          media_asset_id: item.id,
          position: nextPosition,
        });

      if (imageError) {
        throw new Error(`Enregistrement image : ${imageError.message}`);
      }

      nextPosition += 1;
    }
  }

  async function saveProduct(e: React.FormEvent) {
    e.preventDefault();
    setMessage('');
    setError('');

    const productPrice = Number(price);
    const previousPrice = oldPrice.trim() ? Number(oldPrice) : null;

    const colorList = Array.from(
      new Set(
        colors
          .split(',')
          .map((color) => color.trim())
          .filter(Boolean)
      )
    );

    if (
      !name.trim() ||
      !category ||
      !Number.isFinite(productPrice) ||
      productPrice <= 0 ||
      (previousPrice !== null &&
        (!Number.isFinite(previousPrice) || previousPrice <= 0))
    ) {
      setMessage('Vérifie le nom, la catégorie et les prix.');
      return;
    }

    if (selectedSizes.length === 0 || colorList.length === 0) {
      setMessage('Ajoute au moins une taille et une couleur.');
      return;
    }

    for (const size of selectedSizes) {
      for (const color of colorList) {
        const value = stocks[`${size}|${color}`] ?? '0';

        if (!Number.isInteger(Number(value)) || Number(value) < 0) {
          setMessage(`Stock invalide : ${size} / ${color}`);
          return;
        }
      }
    }

    setSaving(true);

    try {
      const productData = {
        name: name.trim(),
        description: description.trim() || null,
        price: productPrice,
        old_price: previousPrice,
        category_id: category,
      };

      let productId = editingId;

      if (editingId) {
        const { error: updateError } = await supabase
          .from('products')
          .update(productData)
          .eq('id', editingId);

        if (updateError) throw updateError;
      } else {
        const { data, error: insertError } = await supabase
          .from('products')
          .insert(productData)
          .select('id')
          .single();

        if (insertError) throw insertError;
        productId = data.id;
      }

      if (!productId) {
        throw new Error('Identifiant du produit introuvable.');
      }

      const { data: existingVariants, error: variantsError } = await supabase
        .from('product_variants')
        .select('id, size, color, stock')
        .eq('product_id', productId);

      if (variantsError) throw variantsError;

      const selectedCombinations = new Set<string>();
      const variantsToSave = [];

      for (const size of selectedSizes) {
        for (const color of colorList) {
          const key = `${size}|${color}`;
          selectedCombinations.add(key);

          variantsToSave.push({
            product_id: productId,
            size,
            color,
            stock: Number(stocks[key] ?? '0'),
          });
        }
      }

      if (variantsToSave.length > 0) {
        const { error: upsertError } = await supabase
          .from('product_variants')
          .upsert(variantsToSave, {
            onConflict: 'product_id,size,color',
          });

        if (upsertError) throw upsertError;
      }

      const removedVariants = (existingVariants || []).filter(
        (item) => !selectedCombinations.has(`${item.size}|${item.color}`)
      );

      for (const variant of removedVariants) {
        const { error: stockError } = await supabase
          .from('product_variants')
          .update({ stock: 0 })
          .eq('id', variant.id);

        if (stockError) throw stockError;
      }

      await uploadFiles(productId);

      resetForm();
      setMessage('Produit enregistré avec succès.');
      await loadData();
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Une erreur est survenue.';

      setMessage(`Erreur : ${errorMessage}`);
    } finally {
      setSaving(false);
    }
  }

  function getTotalStock(productId: string) {
    return variants
      .filter((item) => item.product_id === productId)
      .reduce((total, item) => total + item.stock, 0);
  }

return (
    <>
      <style>{`
  .savage-products {
    width: 100%;
    color: #e8e8e8;
    background: #101010;
    padding: 28px;
    border: 1px solid #343434;
    box-sizing: border-box;
  }

  .savage-products h2,
  .savage-products h3 {
    color: #d0d0d0;
    letter-spacing: 3px;
    text-transform: uppercase;
  }

  .savage-product-form {
    display: flex;
    flex-direction: column;
    gap: 16px;
    max-width: 850px;
  }

  .savage-product-form input:not([type="checkbox"]):not([type="file"]),
  .savage-product-form textarea,
  .savage-product-form select {
    width: 100%;
    min-height: 50px;
    box-sizing: border-box;
    padding: 14px 16px;
    color: #eeeeee;
    background: #191919;
    border: 1px solid #555;
    border-radius: 5px;
    font: inherit;
    outline: none;
  }

  .savage-product-form input:focus,
  .savage-product-form textarea:focus,
  .savage-product-form select:focus {
    border-color: #c0c0c0;
    box-shadow: 0 0 0 2px #aaaaaa22;
  }

  .savage-product-form textarea {
    min-height: 120px;
    resize: vertical;
  }

  .savage-product-form select option {
    background: #191919;
    color: white;
  }

  .savage-product-form label {
    color: #c5c5c5;
  }

  .savage-product-form input[type="checkbox"] {
    accent-color: #bdbdbd;
    width: 18px;
    height: 18px;
    vertical-align: middle;
    margin-right: 8px;
  }

  .savage-product-form input[type="file"] {
    width: 100%;
    padding: 18px;
    box-sizing: border-box;
    color: #ccc;
    background: #191919;
    border: 1px dashed #777;
    border-radius: 5px;
  }

  .savage-product-form button,
  .savage-products > button,
  .savage-products article button {
    min-height: 48px;
    padding: 12px 22px;
    color: #111;
    background: linear-gradient(135deg, #eeeeee, #999999);
    border: 1px solid #ddd;
    border-radius: 4px;
    font-weight: 700;
    letter-spacing: 1px;
    cursor: pointer;
  }

  .savage-products article {
    background: #181818;
    border: 1px solid #444 !important;
    border-radius: 6px;
  }

  @media (max-width: 600px) {
    .savage-products {
      padding: 16px;
    }

    .savage-product-form {
      gap: 13px;
    }

    .savage-product-form button {
      width: 100%;
    }
  }
`}</style>
    <section className="savage-products">
      <h2>PRODUCTS</h2>

      <h3>{editingId ? 'EDIT PRODUCT' : 'ADD PRODUCT'}</h3>

     <form className="savage-product-form" onSubmit={saveProduct}>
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
          placeholder="CURRENT PRICE (DA)"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          required
        />

        <input
          type="number"
          min="0.01"
          step="0.01"
          placeholder="OLD PRICE (DA) - OPTIONAL"
          value={oldPrice}
          onChange={(e) => setOldPrice(e.target.value)}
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

        <h4>SIZES</h4>

        {SIZES.map((size) => (
          <label key={size} style={{ marginRight: 12 }}>
            <input
              type="checkbox"
              checked={selectedSizes.includes(size)}
              onChange={() => toggleSize(size)}
            />
            {size}
          </label>
        ))}

        <h4>COLORS</h4>

        <input
          type="text"
          placeholder="Black, White, Red..."
          value={colors}
          onChange={(e) => setColors(e.target.value)}
        />

        <p>Separate colors with commas.</p>

        <h4>STOCK PER SIZE / COLOR</h4>

        {selectedSizes.flatMap((size) =>
          colors
            .split(',')
            .map((color) => color.trim())
            .filter(Boolean)
            .map((color) => {
              const key = `${size}|${color}`;

              return (
                <label
                  key={key}
                  style={{ display: 'block', marginBottom: 8 }}
                >
                  {size} / {color}
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={stocks[key] ?? '0'}
                    onChange={(e) =>
                      setStocks((current) => ({
                        ...current,
                        [key]: e.target.value,
                      }))
                    }
                  />
                </label>
              );
            })
        )}

        <h4>ADD IMAGES FROM COMPUTER</h4>

        <input
          type="file"
          accept="image/*"
          multiple
          onChange={(e) =>
            setNewFiles(Array.from(e.target.files || []))
          }
        />

        <p>{newFiles.length} new image(s) selected.</p>

        <h4>MEDIA LIBRARY</h4>

        {mediaAssets.map((asset) => (
          <label
            key={asset.id}
            style={{ display: 'block', marginBottom: 6 }}
          >
            <input
              type="checkbox"
              checked={selectedMediaIds.includes(asset.id)}
              onChange={() => toggleMedia(asset.id)}
            />
            {asset.file_name} ({asset.folder})
          </label>
        ))}

        <button type="submit" disabled={saving}>
          {saving
            ? 'SAVING...'
            : editingId
              ? 'SAVE CHANGES'
              : 'ADD PRODUCT'}
        </button>

        {editingId && (
          <button type="button" onClick={resetForm}>
            CANCEL EDIT
          </button>
        )}
      </form>

      {message && <p>{message}</p>}
      {error && <p>Error: {error}</p>}

      <hr />

      <h3>YOUR PRODUCTS</h3>

      <button type="button" onClick={loadData}>
        REFRESH
      </button>

      {loading && <p>Loading products...</p>}

      {!loading && products.length === 0 && (
        <p>No products yet.</p>
      )}

      {products.map((product) => {
        const productImages = images.filter(
          (item) => item.product_id === product.id
        );

        const totalStock = getTotalStock(product.id);

        return (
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

            {product.old_price && (
              <p>Old price: {product.old_price} DA</p>
            )}

            <p>
              Category:{' '}
              {categories.find(
                (item) => item.id === product.category_id
              )?.name || 'Unknown category'}
            </p>

            <p>{product.description || 'No description'}</p>

            <p>
              Stock: {totalStock}
              {' — '}
              {totalStock > 0 ? 'AVAILABLE' : 'SOLD OUT'}
            </p>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {productImages.map((image) => (
                <img
                  key={image.id}
                  src={image.image_url}
                  alt={product.name}
                  style={{
                    width: 90,
                    height: 90,
                    objectFit: 'cover',
                  }}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={() => editProduct(product)}
            >
              EDIT PRODUCT
            </button>
          </article>
        );
      })}
     </section>
    </>
  );
}
