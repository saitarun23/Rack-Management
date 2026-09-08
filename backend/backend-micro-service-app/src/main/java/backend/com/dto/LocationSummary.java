package backend.com.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class LocationSummary {
    private String rackCode;
    private String shelfCode;
    private String binCode;
    private Integer quantity;
}