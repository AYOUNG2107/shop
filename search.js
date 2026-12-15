export function filterProducts(products, searchTerm) {
  const normalizedSearchTerm = searchTerm.trim().toLowerCase();
  return products.filter((product) =>
    String(product.name ?? "").toLowerCase().includes(normalizedSearchTerm),
  );
}
