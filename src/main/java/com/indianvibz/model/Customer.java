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
@Table(name = "customer")
public class Customer {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Basic(optional = false)
    @Column(name = "customer_id")
    private Integer customerId;


    @Basic(optional = false)
    @Column(name = "full_name", length = 150)
    private String full_name;

    @Basic(optional = false)
    @Column(name = "customercode", length = 20)
    private String customercode;

    @Basic(optional = false)
    @Column(name = "phone", length = 20)
    private String phone;

    @Basic(optional = true)
    @Column(name = "email", length = 150)
    private String email;

    @Basic(optional = false)
    @Column(name = "created_at")
    private LocalDateTime created_at;

    @Basic(optional = true)
    @Column(name = "updated_at")
    private LocalDateTime updated_at;

    @ManyToOne
    @JoinColumn(name = "customerstatus_id", referencedColumnName = "id")
    private CustomerStatus customerstatus;

    // Convenience constructor (for id only)
    public Customer(Integer customer_id) {
        this.customerId = customer_id;
    }

    // Convenience constructor (for nextnumber endpoint)
    public Customer(String customercode) {
        this.customercode = customercode;
    }

    // ✅ REQUIRED for repository list() projection
    public Customer(Integer customer_id, String customercode, String full_name, String phone) {
        this.customerId = customer_id;
        this.customercode = customercode;
        this.full_name = full_name;
        this.phone = phone;
    }
}

