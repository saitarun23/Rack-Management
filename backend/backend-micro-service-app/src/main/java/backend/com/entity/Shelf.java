package backend.com.entity;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "shelves")
@Data
public class Shelf {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "rack_id", nullable = false)
    private Rack rack;

    @Column(name = "shelf_code", nullable = false, length = 20)
    private String shelfCode;

    @Column(name = "shelf_number", length = 20)
    private String shelfNumber;
}