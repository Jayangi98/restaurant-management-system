package com.indianvibz.model;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import javax.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Entity
@Table(name = "menu_item")
public class MenuItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "item_id")
    private Integer itemId;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "category_id", referencedColumnName = "category_id")
    private MenuCategory category;

    @Column(name = "name", length = 150, nullable = false)
    private String name;

    @Column(name = "description", length = 500)
    private String description;

    @Column(name = "base_price", precision = 10, scale = 2, nullable = false)
    private BigDecimal basePrice;

    @Column(name = "is_available", nullable = false)
    private Boolean isAvailable;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @Column(name = "item_code", length = 20, unique = true)
    private String itemCode;

    // ✅ for /nextnumber
    public MenuItem(String itemCode){
        this.itemCode = itemCode;
    }

    // ✅ for list() projection
    public MenuItem(Integer itemId, String itemCode, String name, BigDecimal basePrice){
        this.itemId = itemId;
        this.itemCode = itemCode;
        this.name = name;
        this.basePrice = basePrice;
    }
}



