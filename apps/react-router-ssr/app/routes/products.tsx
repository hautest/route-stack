import { useState } from "react";
import { Link } from "react-router";
import { getProduct, type Product } from "../data.server";
import { Header } from "../ui";
import type { Route } from "./+types/products";

export async function loader({ request }: Route.LoaderArgs) {
  const id = Number(new URL(request.url).searchParams.get("id"));
  return { product: await getProduct(id) };
}

export default function Products({ loaderData }: Route.ComponentProps) {
  const { product } = loaderData;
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
            <Link to={`/products?id=${id}`}>Product {id}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
