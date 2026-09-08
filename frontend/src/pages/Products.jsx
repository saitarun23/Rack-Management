import ProductsAdmin from "./ProductsAdmin";
import ProductsStaff from "./ProductsStaff";

export default function Products() {
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  return user.role === "ADMIN" ? <ProductsAdmin /> : <ProductsStaff />;
}