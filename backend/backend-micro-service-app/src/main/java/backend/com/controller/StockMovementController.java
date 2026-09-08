package backend.com.controller;

import backend.com.dto.StockMovementRequest;
import backend.com.entity.StockMovement;
import backend.com.service.StockMovementService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/stock-movements")
public class StockMovementController {

    private final StockMovementService service;

    public StockMovementController(StockMovementService service) {
        this.service = service;
    }

    @GetMapping
    public ResponseEntity<List<StockMovement>> getAll(@RequestParam(required = false) Long productId) {
        return ResponseEntity.ok(productId != null ? service.getByProduct(productId) : service.getAll());
    }

    @PostMapping("/stock-in")
    public ResponseEntity<StockMovement> stockIn(@RequestBody StockMovementRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.stockIn(req));
    }

    @PostMapping("/stock-out")
    public ResponseEntity<StockMovement> stockOut(@RequestBody StockMovementRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.stockOut(req));
    }

    @PostMapping("/transfer")
    public ResponseEntity<StockMovement> transfer(@RequestBody StockMovementRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.transfer(req));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/adjustment")
    public ResponseEntity<StockMovement> adjust(@RequestBody StockMovementRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.adjust(req));
    }
}