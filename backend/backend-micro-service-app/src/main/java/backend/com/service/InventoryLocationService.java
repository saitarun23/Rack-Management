package backend.com.service;

import backend.com.dto.InventoryLocationRequest;
import backend.com.entity.*;
import backend.com.repository.*;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class InventoryLocationService {

    private final InventoryLocationRepository repo;
    private final ProductRepository productRepo;
    private final WarehouseRepository warehouseRepo;
    private final RackRepository rackRepo;
    private final ShelfRepository shelfRepo;
    private final BinRepository binRepo;

    public InventoryLocationService(InventoryLocationRepository repo, ProductRepository productRepo,
                                     WarehouseRepository warehouseRepo, RackRepository rackRepo,
                                     ShelfRepository shelfRepo, BinRepository binRepo) {
        this.repo = repo;
        this.productRepo = productRepo;
        this.warehouseRepo = warehouseRepo;
        this.rackRepo = rackRepo;
        this.shelfRepo = shelfRepo;
        this.binRepo = binRepo;
    }

    public List<InventoryLocation> getAll() {
        return repo.findAll();
    }

    public InventoryLocation getById(Long id) {
        return repo.findById(id)
                .orElseThrow(() -> new RuntimeException("Inventory location not found with id: " + id));
    }

    public List<InventoryLocation> getByProduct(Long productId) {
        return repo.findByProductId(productId);
    }

    public int getTotalStockForProduct(Long productId) {
        return repo.getTotalStockForProduct(productId);
    }

    public InventoryLocation createLocation(InventoryLocationRequest req) {
        if (repo.findByProductIdAndBinId(req.getProductId(), req.getBinId()).isPresent()) {
            throw new RuntimeException("This product already has a location in that bin — update its quantity instead of creating a new row");
        }

        InventoryLocation loc = new InventoryLocation();
        applyRequest(loc, req);
        return repo.save(loc);
    }

    public InventoryLocation updateLocation(Long id, InventoryLocationRequest req) {
        InventoryLocation existing = getById(id);
        applyRequest(existing, req);
        return repo.save(existing);
    }

    public void deleteLocation(Long id) {
        repo.delete(getById(id));
    }

    private void applyRequest(InventoryLocation loc, InventoryLocationRequest req) {
        Product product = productRepo.findById(req.getProductId())
                .orElseThrow(() -> new RuntimeException("Product not found with id: " + req.getProductId()));
        Warehouse warehouse = warehouseRepo.findById(req.getWarehouseId())
                .orElseThrow(() -> new RuntimeException("Warehouse not found with id: " + req.getWarehouseId()));
        Rack rack = rackRepo.findById(req.getRackId())
                .orElseThrow(() -> new RuntimeException("Rack not found with id: " + req.getRackId()));
        Shelf shelf = shelfRepo.findById(req.getShelfId())
                .orElseThrow(() -> new RuntimeException("Shelf not found with id: " + req.getShelfId()));
        Bin bin = binRepo.findById(req.getBinId())
                .orElseThrow(() -> new RuntimeException("Bin not found with id: " + req.getBinId()));

        loc.setProduct(product);
        loc.setWarehouse(warehouse);
        loc.setRack(rack);
        loc.setShelf(shelf);
        loc.setBin(bin);
        loc.setQuantity(req.getQuantity() != null ? req.getQuantity() : 0);
    }
    
 // add to InventoryLocationService
    public InventoryLocation getOrCreateForProductAndBin(Long productId, Long binId) {
        return repo.findByProductIdAndBinId(productId, binId).orElseGet(() -> {
            Product product = productRepo.findById(productId)
                    .orElseThrow(() -> new RuntimeException("Product not found with id: " + productId));
            Bin bin = binRepo.findById(binId)
                    .orElseThrow(() -> new RuntimeException("Bin not found with id: " + binId));

            InventoryLocation loc = new InventoryLocation();
            loc.setProduct(product);
            loc.setBin(bin);
            loc.setShelf(bin.getShelf());
            loc.setRack(bin.getShelf().getRack());
            loc.setWarehouse(bin.getShelf().getRack().getZone().getWarehouse());
            loc.setQuantity(0);
            return repo.save(loc);
        });
    }
    
 // add to InventoryLocationService
    public void save(InventoryLocation loc) {
        repo.save(loc);
    }

    public InventoryLocation getExistingForProductAndBin(Long productId, Long binId) {
        return repo.findByProductIdAndBinId(productId, binId)
                .orElseThrow(() -> new RuntimeException("No stock found for this product in that bin"));
    }
}