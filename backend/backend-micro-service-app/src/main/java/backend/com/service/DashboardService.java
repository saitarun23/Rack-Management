package backend.com.service;

import backend.com.dto.DashboardStats;
import backend.com.repository.BinRepository;
import backend.com.repository.ProductRepository;
import backend.com.repository.RackRepository;
import org.springframework.stereotype.Service;

@Service
public class DashboardService {

    private final ProductRepository productRepo;
    private final RackRepository rackRepo;
    private final BinRepository binRepo;

    public DashboardService(ProductRepository productRepo, RackRepository rackRepo, BinRepository binRepo) {
        this.productRepo = productRepo;
        this.rackRepo = rackRepo;
        this.binRepo = binRepo;
    }

    public DashboardStats getStats() {
        return new DashboardStats(
                productRepo.count(),
                rackRepo.count(),
                productRepo.countLowStockProducts(),
                binRepo.countEmptyBins()
        );
    }
}