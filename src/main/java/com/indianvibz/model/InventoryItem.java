package com.indianvibz.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import javax.persistence.*;
import java.math.BigDecimal;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Entity
@Table(name = "inventory_item")
public class InventoryItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Basic(optional = false)
    @Column(name = "inventory_item_id")
    private Integer inventory_item_id;

    @Basic(optional = false)
    @Column(name = "item_name", length = 150)
    private String item_name;

    @Basic(optional = false)
    @Column(name = "unit", length = 30)
    private String unit;

    @Basic(optional = false)
    @Column(name = "reorder_level", precision = 10, scale = 2)
    private BigDecimal reorder_level;

    @Basic(optional = false)
    @Column(name = "current_qty", precision = 10, scale = 2)
    private BigDecimal current_qty;

    /* ---------------- Constructors (Helper) ---------------- */

    public InventoryItem(Integer inventory_item_id, String item_name) {
        this.inventory_item_id = inventory_item_id;
        this.item_name = item_name;
    }
}

