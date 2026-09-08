package backend.com.repository;

import backend.com.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ProductRepository extends JpaRepository<Product, Long> {

    Optional<Product> findByPartNumber(String partNumber);
    boolean existsByPartNumber(String partNumber);

 // add to ProductRepository
    @Query("SELECT COUNT(p) FROM Product p " +
           "WHERE p.status = 'ACTIVE' AND " +
           "(SELECT COALESCE(SUM(il.quantity), 0) FROM InventoryLocation il WHERE il.product = p) < p.minimumStock")
    Long countLowStockProducts();
    
    @Query("SELECT DISTINCT p FROM Product p " +
           "LEFT JOIN p.category c " +
           "LEFT JOIN InventoryLocation il ON il.product = p " +
           "LEFT JOIN il.rack r " +
           "LEFT JOIN il.bin b " +
           "WHERE (:query IS NULL OR :query = '' OR " +
           "  LOWER(p.productName) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "  LOWER(p.partNumber) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "  LOWER(p.brand) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "  LOWER(p.vehicleModel) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "  LOWER(c.categoryName) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "  LOWER(r.rackCode) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "  LOWER(b.binCode) LIKE LOWER(CONCAT('%', :query, '%'))) " +
           "AND (:categoryId IS NULL OR c.id = :categoryId) " +
           "AND (:brand IS NULL OR :brand = '' OR p.brand = :brand) " +
           "AND (:vehicleModel IS NULL OR :vehicleModel = '' OR p.vehicleModel = :vehicleModel) " +
           "AND (:rackId IS NULL OR r.id = :rackId)")
    List<Product> searchProducts(@Param("query") String query,
                                  @Param("categoryId") Long categoryId,
                                  @Param("brand") String brand,
                                  @Param("vehicleModel") String vehicleModel,
                                  @Param("rackId") Long rackId);
}