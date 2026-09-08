package backend.com.service;

import backend.com.dto.StockMovementRequest;
import backend.com.entity.InventoryLocation;
import backend.com.entity.Product;
import backend.com.entity.StockMovement;
import backend.com.repository.ProductRepository;
import backend.com.repository.StockMovementRepository;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class StockMovementService {

    private final StockMovementRepository movementRepo;
    private final ProductRepository productRepo;
    private final InventoryLocationService locationService;

    public StockMovementService(StockMovementRepository movementRepo, ProductRepository productRepo,
                                 InventoryLocationService locationService) {
        this.movementRepo = movementRepo;
        this.productRepo = productRepo;
        this.locationService = locationService;
    }

    public List<StockMovement> getAll() {
        return movementRepo.findAllByOrderByCreatedAtDesc();
    }

    public List<StockMovement> getByProduct(Long productId) {
        return movementRepo.findByProductIdOrderByCreatedAtDesc(productId);
    }

    public StockMovement stockIn(StockMovementRequest req) {
        validatePositiveQuantity(req.getQuantity());

        InventoryLocation loc = locationService.getOrCreateForProductAndBin(req.getProductId(), req.getBinId());
        loc.setQuantity(loc.getQuantity() + req.getQuantity());
        locationService.save(loc);

        return record(req.getProductId(), StockMovement.MovementType.STOCK_IN, req.getQuantity(),
                null, formatLocation(loc), req.getReference());
    }

    public StockMovement stockOut(StockMovementRequest req) {
        validatePositiveQuantity(req.getQuantity());

        InventoryLocation loc = locationService.getExistingForProductAndBin(req.getProductId(), req.getBinId());
        if (loc.getQuantity() < req.getQuantity()) {
            throw new RuntimeException("Insufficient stock: only " + loc.getQuantity() + " available in that bin");
        }
        loc.setQuantity(loc.getQuantity() - req.getQuantity());
        locationService.save(loc);

        return record(req.getProductId(), StockMovement.MovementType.STOCK_OUT, req.getQuantity(),
                formatLocation(loc), null, req.getReference());
    }

    public StockMovement transfer(StockMovementRequest req) {
        validatePositiveQuantity(req.getQuantity());
        if (req.getFromBinId() == null || req.getToBinId() == null) {
            throw new RuntimeException("Transfer requires both a source and destination bin");
        }
        if (req.getFromBinId().equals(req.getToBinId())) {
            throw new RuntimeException("Source and destination bin cannot be the same");
        }

        InventoryLocation fromLoc = locationService.getExistingForProductAndBin(req.getProductId(), req.getFromBinId());
        if (fromLoc.getQuantity() < req.getQuantity()) {
            throw new RuntimeException("Insufficient stock: only " + fromLoc.getQuantity() + " available at source");
        }
        fromLoc.setQuantity(fromLoc.getQuantity() - req.getQuantity());
        locationService.save(fromLoc);

        InventoryLocation toLoc = locationService.getOrCreateForProductAndBin(req.getProductId(), req.getToBinId());
        toLoc.setQuantity(toLoc.getQuantity() + req.getQuantity());
        locationService.save(toLoc);

        return record(req.getProductId(), StockMovement.MovementType.TRANSFER, req.getQuantity(),
                formatLocation(fromLoc), formatLocation(toLoc), req.getReference());
    }

    public StockMovement adjust(StockMovementRequest req) {
        if (req.getQuantity() == null || req.getQuantity() == 0) {
            throw new RuntimeException("Adjustment quantity must be a non-zero delta");
        }

        InventoryLocation loc = locationService.getOrCreateForProductAndBin(req.getProductId(), req.getBinId());
        int newQty = loc.getQuantity() + req.getQuantity();
        if (newQty < 0) {
            throw new RuntimeException("Adjustment would result in negative stock (" + newQty + ")");
        }
        loc.setQuantity(newQty);
        locationService.save(loc);

        return record(req.getProductId(), StockMovement.MovementType.ADJUSTMENT, req.getQuantity(),
                null, formatLocation(loc), req.getReference());
    }

    private StockMovement record(Long productId, StockMovement.MovementType type, Integer quantity,
                                  String fromLocation, String toLocation, String reference) {
        Product product = productRepo.findById(productId)
                .orElseThrow(() -> new RuntimeException("Product not found with id: " + productId));

        StockMovement movement = new StockMovement();
        movement.setProduct(product);
        movement.setMovementType(type);
        movement.setQuantity(quantity);
        movement.setFromLocation(fromLocation);
        movement.setToLocation(toLocation);
        movement.setReference(reference);
        movement.setPerformedBy(SecurityContextHolder.getContext().getAuthentication().getName());

        return movementRepo.save(movement);
    }

    private String formatLocation(InventoryLocation loc) {
        return loc.getRack().getRackCode() + "-" + loc.getShelf().getShelfCode() + "-" + loc.getBin().getBinCode();
    }

    private void validatePositiveQuantity(Integer quantity) {
        if (quantity == null || quantity <= 0) {
            throw new RuntimeException("Quantity must be greater than zero");
        }
    }
}