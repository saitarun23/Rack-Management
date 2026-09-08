import CategoriesAdmin from "./CategoriesAdmin";
import CategoriesStaff from "./CategoriesStaff";

export default function Categories() {
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  return user.role === "ADMIN" ? <CategoriesAdmin /> : <CategoriesStaff />;
}