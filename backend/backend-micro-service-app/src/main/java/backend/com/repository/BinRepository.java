package backend.com.repository;

import backend.com.entity.Bin;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface BinRepository extends JpaRepository<Bin, Long> {
    List<Bin> findByShelfId(Long shelfId);
    
 // add to BinRepository
    @Query("SELECT COUNT(b) FROM Bin b WHERE NOT EXISTS " +
           "(SELECT 1 FROM InventoryLocation il WHERE il.bin = b AND il.quantity > 0)")
    Long countEmptyBins();
}