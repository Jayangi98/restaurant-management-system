package com.indianvibz.model;

import com.indianvibz.model.enums.OrderLineStatus;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import javax.persistence.*;
import java.math.BigDecimal;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Entity
@Table(name = "order_item")
public class OrderItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Basic(optional = false)
    @Column(name = "order_item_id")
    private Long order_item_id;

    // FK -> orders
    @JoinColumn(name = "order_id", referencedColumnName = "order_id")
    @ManyToOne(optional = false, fetch = FetchType.EAGER)
    private Orders order_id;

    // FK -> menu_item
    @JoinColumn(name = "menu_item_id", referencedColumnName = "item_id")
    @ManyToOne(optional = false, fetch = FetchType.EAGER)
    private MenuItem menu_item_id;

    @Basic(optional = false)
    @Column(name = "qty")
    private Integer qty;

    @Basic(optional = false)
    @Column(name = "unit_price")
    private BigDecimal unit_price;

    @Basic(optional = false)
    @Enumerated(EnumType.STRING)
    @Column(name = "line_status")
    private OrderLineStatus line_status;

    @Basic(optional = true)
    @Column(name = "notes")
    private String notes;

    // Constructor used in projections / quick mapping
    public OrderItem(Long order_item_id) {
        this.order_item_id = order_item_id;
    }
}

