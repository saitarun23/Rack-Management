package backend.com.dto;
import lombok.Data;

@Data
public class BinRequest {
    private Long shelfId;
    private String binCode;
    private Integer capacity;
    private String status;
}