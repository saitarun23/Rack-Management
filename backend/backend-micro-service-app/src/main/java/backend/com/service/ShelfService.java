package backend.com.service;

import backend.com.dto.ShelfRequest;
import backend.com.entity.Rack;
import backend.com.entity.Shelf;
import backend.com.repository.RackRepository;
import backend.com.repository.ShelfRepository;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class ShelfService {
    private final ShelfRepository repo;
    private final RackRepository rackRepo;

    public ShelfService(ShelfRepository repo, RackRepository rackRepo) {
        this.repo = repo;
        this.rackRepo = rackRepo;
    }

    public List<Shelf> getAll() { return repo.findAll(); }
    public List<Shelf> getByRack(Long rackId) { return repo.findByRackId(rackId); }

    public Shelf getById(Long id) {
        return repo.findById(id).orElseThrow(() -> new RuntimeException("Shelf not found with id: " + id));
    }

    public Shelf create(ShelfRequest req) {
        Shelf s = new Shelf();
        applyRequest(s, req);
        return repo.save(s);
    }

    public Shelf update(Long id, ShelfRequest req) {
        Shelf s = getById(id);
        applyRequest(s, req);
        return repo.save(s);
    }

    public void delete(Long id) { repo.delete(getById(id)); }

    private void applyRequest(Shelf s, ShelfRequest req) {
        Rack r = rackRepo.findById(req.getRackId())
                .orElseThrow(() -> new RuntimeException("Rack not found with id: " + req.getRackId()));
        s.setRack(r);
        s.setShelfCode(req.getShelfCode());
        s.setShelfNumber(req.getShelfNumber());
    }
}