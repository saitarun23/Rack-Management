package backend.com.dto;

import lombok.Data;
import java.util.List;

@Data
public class RackMapShelf {
    private Long id;
    private String shelfCode;
    private List<RackMapBin> bins;
}