package backend.com.controller;

import backend.com.dto.BinContent;
import backend.com.dto.RackMapRack;
import backend.com.service.RackMapService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/rack-map")
public class RackMapController {

    private final RackMapService service;

    public RackMapController(RackMapService service) {
        this.service = service;
    }

    @GetMapping("/{warehouseId}")
    public ResponseEntity<List<RackMapRack>> getMap(@PathVariable Long warehouseId) {
        return ResponseEntity.ok(service.getMapForWarehouse(warehouseId));
    }

    @GetMapping("/bins/{binId}/contents")
    public ResponseEntity<List<BinContent>> getBinContents(@PathVariable Long binId) {
        return ResponseEntity.ok(service.getBinContents(binId));
    }
}