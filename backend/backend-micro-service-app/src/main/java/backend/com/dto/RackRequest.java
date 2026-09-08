package backend.com.dto;
import lombok.Data;

@Data
public class RackRequest {
    private Long zoneId;
    private String rackCode;
    private String rackName;
    private String description;
    private String status;
}