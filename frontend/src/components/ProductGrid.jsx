import ProductCard from './ProductCard';

export default function ProductGrid({
  products,
  wishlist,
  comparison,
  onCardClick,
  onWishlist,
  onCompare,
  onBuyNow,
}) {
  const wishIds = new Set(wishlist.map((p) => p.id));
  const compareIds = new Set(comparison.map((p) => p.id));

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          inWishlist={wishIds.has(product.id)}
          inCompare={compareIds.has(product.id)}
          onCardClick={onCardClick}
          onWishlist={onWishlist}
          onCompare={onCompare}
          onBuyNow={onBuyNow}
        />
      ))}
    </div>
  );
}
