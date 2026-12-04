import { useEffect, useState } from "react";
import { getProduct, type Product } from "../api";
import { Header } from "../Header";
import { Link } from "../router";

export function Products({ id }: { id: number }) {
  const [product, setProduct] = useState<Product | null | undefined>(undefined);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    let active = true;
    getProduct(id).then((p) => active && setProduct(p));
    return () => {
      active = false;
    };
  }, [id]);

  if (product === undefined) {
    return (
      <div className="page">
        <Header title="" />
        <p className="loading">Loading…</p>
      </div>
    );
  }
  return (
    <div className="page">
      <Header title={product?.name ?? "No product"} />
      {product ? (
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
            {[product.id + 1, product.id + 2].map((other) => (
              <li key={other}>
                <Link href={`/products?id=${other}`}>Product {other}</Link>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="error">Product not found.</p>
      )}
    </div>
  );
}
