package backend.com.service;

import backend.com.dto.*;
import backend.com.entity.*;
import backend.com.repository.*;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class RackMapService {

    private final ZoneRepository zoneRepo;
    private final RackRepository rackRepo;
    private final ShelfRepository shelfRepo;
    private final BinRepository binRepo;
    private final InventoryLocationRepository locationRepo;

    public RackMapService(ZoneRepository zoneRepo, RackRepository rackRepo, ShelfRepository shelfRepo,
                           BinRepository binRepo, InventoryLocationRepository locationRepo) {
        this.zoneRepo = zoneRepo;
        this.rackRepo = rackRepo;
        this.shelfRepo = shelfRepo;
        this.binRepo = binRepo;
        this.locationRepo = locationRepo;
    }

    public List<RackMapRack> getMapForWarehouse(Long warehouseId) {
        List<Zone> zones = zoneRepo.findByWarehouseId(warehouseId);

        return zones.stream()
                .flatMap(zone -> rackRepo.findByZoneId(zone.getId()).stream()
                        .map(rack -> buildRackMapRack(rack, zone)))
                .collect(Collectors.toList());
    }

    private RackMapRack buildRackMapRack(Rack rack, Zone zone) {
        RackMapRack dto = new RackMapRack();
        dto.setId(rack.getId());
        dto.setRackCode(rack.getRackCode());
        dto.setRackName(rack.getRackName());
        dto.setZoneName(zone.getZoneName());

        List<RackMapShelf> shelves = shelfRepo.findByRackId(rack.getId()).stream()
                .map(this::buildRackMapShelf)
                .collect(Collectors.toList());
        dto.setShelves(shelves);

        return dto;
    }

    private RackMapShelf buildRackMapShelf(Shelf shelf) {
        RackMapShelf dto = new RackMapShelf();
        dto.setId(shelf.getId());
        dto.setShelfCode(shelf.getShelfCode());

        List<RackMapBin> bins = binRepo.findByShelfId(shelf.getId()).stream()
                .map(this::buildRackMapBin)
                .collect(Collectors.toList());
        dto.setBins(bins);

        return dto;
    }

    private RackMapBin buildRackMapBin(Bin bin) {
        List<InventoryLocation> locations = locationRepo.findByBinId(bin.getId());
        int totalQty = locations.stream().mapToInt(InventoryLocation::getQuantity).sum();

        RackMapBin dto = new RackMapBin();
        dto.setId(bin.getId());
        dto.setBinCode(bin.getBinCode());
        dto.setCapacity(bin.getCapacity());
        dto.setTotalQuantity(totalQty);
        dto.setProductCount(locations.size());

        return dto;
    }

    public List<BinContent> getBinContents(Long binId) {
        return locationRepo.findByBinId(binId).stream()
                .map(loc -> new BinContent(
                        loc.getProduct().getId(),
                        loc.getProduct().getPartNumber(),
                        loc.getProduct().getProductName(),
                        loc.getQuantity()))
                .collect(Collectors.toList());
    }
}