package backend.com.repository;

import backend.com.entity.InventoryLocation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface InventoryLocationRepository extends JpaRepository<InventoryLocation, Long> {

    List<InventoryLocation> findByProductId(Long productId);

    Optional<InventoryLocation> findByProductIdAndBinId(Long productId, Long binId);

    List<InventoryLocation> findByBinId(Long binId);

    @Query("SELECT COALESCE(SUM(il.quantity), 0) FROM InventoryLocation il WHERE il.product.id = :productId")
    Integer getTotalStockForProduct(@Param("productId") Long productId);
    
 // add to InventoryLocationRepository
    @Query("SELECT il.product.id, r.rackCode, s.shelfCode, b.binCode, il.quantity " +
           "FROM InventoryLocation il " +
           "JOIN il.rack r JOIN il.shelf s JOIN il.bin b " +
           "WHERE il.product.id IN :productIds")
    List<Object[]> findLocationRowsForProducts(@Param("productIds") List<Long> productIds);
}