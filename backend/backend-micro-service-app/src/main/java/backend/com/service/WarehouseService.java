package backend.com.service;

import backend.com.dto.WarehouseRequest;
import backend.com.entity.Warehouse;
import backend.com.repository.WarehouseRepository;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class WarehouseService {
    private final WarehouseRepository repo;
    public WarehouseService(WarehouseRepository repo) { this.repo = repo; }

    public List<Warehouse> getAll() { return repo.findAll(); }

    public Warehouse getById(Long id) {
        return repo.findById(id).orElseThrow(() -> new RuntimeException("Warehouse not found with id: " + id));
    }

    public Warehouse create(WarehouseRequest req) {
        Warehouse w = new Warehouse();
        w.setWarehouseName(req.getWarehouseName());
        w.setLocation(req.getLocation());
        return repo.save(w);
    }

    public Warehouse update(Long id, WarehouseRequest req) {
        Warehouse w = getById(id);
        w.setWarehouseName(req.getWarehouseName());
        w.setLocation(req.getLocation());
        return repo.save(w);
    }

    public void delete(Long id) { repo.delete(getById(id)); }
}