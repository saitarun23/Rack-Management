package backend.com.dto;
import lombok.Data;

@Data
public class ZoneRequest {
    private Long warehouseId;
    private String zoneCode;
    private String zoneName;
}