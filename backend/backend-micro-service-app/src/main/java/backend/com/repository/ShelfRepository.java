package backend.com.repository;

import backend.com.entity.Shelf;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ShelfRepository extends JpaRepository<Shelf, Long> {
    List<Shelf> findByRackId(Long rackId);
}