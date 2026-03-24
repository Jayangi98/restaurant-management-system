package com.indianvibz.model;

import com.indianvibz.model.enums.OrderStatus;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import javax.persistence.*;
import java.time.LocalDateTime;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Entity
@Table(name = "orders")
public class Orders {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Basic(optional = false)
    @Column(name = "order_id")
    private Long order_id;

    // FK -> dining_table
    @JoinColumn(name = "table_id", referencedColumnName = "table_id")
    @ManyToOne(optional = false, fetch = FetchType.EAGER)
    private DiningTable table_id;

    // FK -> customer
    @JoinColumn(name="customer_id", referencedColumnName="customer_id")
    @ManyToOne(optional = false, fetch = FetchType.EAGER)
    private Customer customer_id;


    // FK -> users (who took the order)
    @JoinColumn(name = "taken_by_user_id", referencedColumnName = "user_id")
    @ManyToOne(optional = false, fetch = FetchType.EAGER)
    private User taken_by_user_id;

    @Basic(optional = false)
    @Column(name = "order_time")
    private LocalDateTime order_time;

    @Basic(optional = false)
    @Enumerated(EnumType.STRING)
    @Column(name = "status")
    private OrderStatus status;

    @Basic(optional = true)
    @Column(name = "notes")
    private String notes;

    // Simple constructor (like your style)
    public Orders(Long order_id) {
        this.order_id = order_id;
    }
}

