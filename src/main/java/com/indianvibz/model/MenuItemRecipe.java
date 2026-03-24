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
@Table(name = "menu_item_recipe")
public class MenuItemRecipe {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Basic(optional = false)
    @Column(name = "recipe_id")
    private Long recipe_id;

    // 🔗 Menu Item
    @JoinColumn(name = "menu_item_id", referencedColumnName = "item_id")
    @ManyToOne(optional = false, fetch = FetchType.EAGER)
    private MenuItem menu_item_id;

    // 🔗 Inventory Item
    @JoinColumn(name="inventory_item_id", referencedColumnName="inventory_item_id")
    @ManyToOne(optional=false, fetch=FetchType.EAGER)
    private InventoryItem inventory_item_id;


    @Basic(optional = false)
    @Column(name = "qty_required")
    private BigDecimal qty_required;

    // ---- Constructors (like your Item class style) ----

    public MenuItemRecipe(Long recipe_id, BigDecimal qty_required) {
        this.recipe_id = recipe_id;
        this.qty_required = qty_required;
    }

    public MenuItemRecipe(BigDecimal qty_required) {
        this.qty_required = qty_required;
    }
}

