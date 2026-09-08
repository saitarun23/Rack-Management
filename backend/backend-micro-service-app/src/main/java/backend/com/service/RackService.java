package backend.com.service;

import backend.com.dto.RackRequest;
import backend.com.entity.Rack;
import backend.com.entity.Zone;
import backend.com.repository.RackRepository;
import backend.com.repository.ZoneRepository;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class RackService {
    private final RackRepository repo;
    private final ZoneRepository zoneRepo;

    public RackService(RackRepository repo, ZoneRepository zoneRepo) {
        this.repo = repo;
        this.zoneRepo = zoneRepo;
    }

    public List<Rack> getAll() { return repo.findAll(); }
    public List<Rack> getByZone(Long zoneId) { return repo.findByZoneId(zoneId); }

    public Rack getById(Long id) {
        return repo.findById(id).orElseThrow(() -> new RuntimeException("Rack not found with id: " + id));
    }

    public Rack create(RackRequest req) {
        Rack r = new Rack();
        applyRequest(r, req);
        return repo.save(r);
    }

    public Rack update(Long id, RackRequest req) {
        Rack r = getById(id);
        applyRequest(r, req);
        return repo.save(r);
    }

    public void delete(Long id) { repo.delete(getById(id)); }

    public Rack toggleStatus(Long id) {
        Rack r = getById(id);
        r.setStatus(r.getStatus() == Rack.Status.ACTIVE ? Rack.Status.INACTIVE : Rack.Status.ACTIVE);
        return repo.save(r);
    }

    private void applyRequest(Rack r, RackRequest req) {
        Zone z = zoneRepo.findById(req.getZoneId())
                .orElseThrow(() -> new RuntimeException("Zone not found with id: " + req.getZoneId()));
        r.setZone(z);
        r.setRackCode(req.getRackCode());
        r.setRackName(req.getRackName());
        r.setDescription(req.getDescription());
        if (req.getStatus() != null) r.setStatus(Rack.Status.valueOf(req.getStatus()));
    }
}