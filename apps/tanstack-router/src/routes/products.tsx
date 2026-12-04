import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { getProduct, type Product } from "../api";
import { Header } from "../ui";

export const Route = createFileRoute("/products")({
  validateSearch: (search: Record<string, unknown>): { id?: number } => ({
    id: search.id == null ? undefined : Number(search.id),
  }),
  loaderDeps: ({ search: { id } }) => ({ id }),
  loader: async ({ deps: { id } }) => ({
    product: await getProduct(Number(id)),
  }),
  component: Products,
});

function Products() {
  const { product } = Route.useLoaderData();
  return (
    <div className="page">
      <Header title={product?.name ?? "No product"} />
      {product ? (
        <ProductView key={product.id} product={product} />
      ) : (
        <p className="error">Product not found.</p>
      )}
    </div>
  );
}

function ProductView({ product }: { product: Product }) {
  const [quantity, setQuantity] = useState(1);
  return (
    <div className="content stack">
      <p>{product.description}</p>
      <p>₩{(product.price * quantity).toLocaleString()}</p>
      <div className="row">
        <button
          className="like"
          onClick={() => setQuantity((q) => Math.max(1, q - 1))}
        >
          −
        </button>
        <span aria-label="Quantity">{quantity}</span>
        <button className="like" onClick={() => setQuantity((q) => q + 1)}>
          +
        </button>
      </div>
      <h3>Other products</h3>
      <ul>
        {[product.id + 1, product.id + 2].map((id) => (
          <li key={id}>
            <Link to="/products" search={{ id }}>
              Product {id}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
