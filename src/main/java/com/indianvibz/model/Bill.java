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
@Table(name = "bill")
public class Bill {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Basic(optional = false)
    @Column(name = "bill_id")
    private Long bill_id;


    @JoinColumn(name = "order_id", referencedColumnName = "order_id")
    @ManyToOne(optional = false, fetch = FetchType.EAGER)
    private Orders order_id;

    @Basic(optional = false)
    @Column(name = "sub_total")
    private BigDecimal sub_total;

    @Basic(optional = false)
    @Column(name = "discount_amount")
    private BigDecimal discount_amount;

    @Basic(optional = false)
    @Column(name = "tax_amount")
    private BigDecimal tax_amount;

    @Basic(optional = false)
    @Column(name = "service_charge")
    private BigDecimal service_charge;

    @Basic(optional = false)
    @Column(name = "grand_total")
    private BigDecimal grand_total;

    @Basic(optional = false)
    @Column(name = "created_at")
    private LocalDateTime created_at;

    // optional: simple constructors like your style
    public Bill(Long bill_id) {
        this.bill_id = bill_id;
    }
}

