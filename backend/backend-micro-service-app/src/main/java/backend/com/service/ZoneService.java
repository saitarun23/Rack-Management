package backend.com.service;

import backend.com.dto.ZoneRequest;
import backend.com.entity.Warehouse;
import backend.com.entity.Zone;
import backend.com.repository.WarehouseRepository;
import backend.com.repository.ZoneRepository;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class ZoneService {
    private final ZoneRepository repo;
    private final WarehouseRepository warehouseRepo;

    public ZoneService(ZoneRepository repo, WarehouseRepository warehouseRepo) {
        this.repo = repo;
        this.warehouseRepo = warehouseRepo;
    }

    public List<Zone> getAll() { return repo.findAll(); }
    public List<Zone> getByWarehouse(Long warehouseId) { return repo.findByWarehouseId(warehouseId); }

    public Zone getById(Long id) {
        return repo.findById(id).orElseThrow(() -> new RuntimeException("Zone not found with id: " + id));
    }

    public Zone create(ZoneRequest req) {
        Zone z = new Zone();
        applyRequest(z, req);
        return repo.save(z);
    }

    public Zone update(Long id, ZoneRequest req) {
        Zone z = getById(id);
        applyRequest(z, req);
        return repo.save(z);
    }

    public void delete(Long id) { repo.delete(getById(id)); }

    private void applyRequest(Zone z, ZoneRequest req) {
        Warehouse w = warehouseRepo.findById(req.getWarehouseId())
                .orElseThrow(() -> new RuntimeException("Warehouse not found with id: " + req.getWarehouseId()));
        z.setWarehouse(w);
        z.setZoneCode(req.getZoneCode());
        z.setZoneName(req.getZoneName());
    }
}