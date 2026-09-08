package backend.com.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class DashboardStats {
    private Long totalParts;
    private Long totalRacks;
    private Long lowStockCount;
    private Long emptyBinsCount;
}