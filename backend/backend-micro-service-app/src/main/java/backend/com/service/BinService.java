package backend.com.service;

import backend.com.dto.BinRequest;
import backend.com.entity.Bin;
import backend.com.entity.Shelf;
import backend.com.repository.BinRepository;
import backend.com.repository.ShelfRepository;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class BinService {
    private final BinRepository repo;
    private final ShelfRepository shelfRepo;

    public BinService(BinRepository repo, ShelfRepository shelfRepo) {
        this.repo = repo;
        this.shelfRepo = shelfRepo;
    }

    public List<Bin> getAll() { return repo.findAll(); }
    public List<Bin> getByShelf(Long shelfId) { return repo.findByShelfId(shelfId); }

    public Bin getById(Long id) {
        return repo.findById(id).orElseThrow(() -> new RuntimeException("Bin not found with id: " + id));
    }

    public Bin create(BinRequest req) {
        Bin b = new Bin();
        applyRequest(b, req);
        return repo.save(b);
    }

    public Bin update(Long id, BinRequest req) {
        Bin b = getById(id);
        applyRequest(b, req);
        return repo.save(b);
    }

    public void delete(Long id) { repo.delete(getById(id)); }

    public Bin toggleStatus(Long id) {
        Bin b = getById(id);
        b.setStatus(b.getStatus() == Bin.Status.ACTIVE ? Bin.Status.INACTIVE : Bin.Status.ACTIVE);
        return repo.save(b);
    }

    private void applyRequest(Bin b, BinRequest req) {
        Shelf s = shelfRepo.findById(req.getShelfId())
                .orElseThrow(() -> new RuntimeException("Shelf not found with id: " + req.getShelfId()));
        b.setShelf(s);
        b.setBinCode(req.getBinCode());
        b.setCapacity(req.getCapacity());
        if (req.getStatus() != null) b.setStatus(Bin.Status.valueOf(req.getStatus()));
    }
}