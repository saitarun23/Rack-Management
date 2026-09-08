package backend.com.dto;
import lombok.Data;

@Data
public class ShelfRequest {
    private Long rackId;
    private String shelfCode;
    private String shelfNumber;
}