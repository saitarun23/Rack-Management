package backend.com.repository;

import backend.com.entity.Rack;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface RackRepository extends JpaRepository<Rack, Long> {
    List<Rack> findByZoneId(Long zoneId);
}