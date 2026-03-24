package com.indianvibz.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import javax.persistence.*;
import java.time.LocalDateTime;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Entity
@Table(name = "loyalty_account")
public class LoyaltyAccount {

    @Id
    @Basic(optional = false)
    @Column(name = "customer_id")
    private Integer customer_id;

    @Basic(optional = false)
    @Column(name = "points_balance")
    private Integer points_balance;

    @Basic(optional = true)
    @Column(name = "updated_at")
    private LocalDateTime updated_at;

    // Relationship with Customer
    @OneToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "customer_id", referencedColumnName = "customer_id",
            insertable = false, updatable = false)
    private Customer customer;

    // Convenience constructor
    public LoyaltyAccount(Integer customer_id) {
        this.customer_id = customer_id;
    }
}

