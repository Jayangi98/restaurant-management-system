package com.indianvibz.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import javax.persistence.*;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Entity
@Table(name = "supplier")
public class Supplier {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Basic(optional = false)
    @Column(name = "supplier_id")
    private Integer supplier_id;

    @Basic(optional = false)
    @Column(name = "supplier_name", length = 150)
    private String supplier_name;

    @Basic(optional = false)
    @Column(name = "phone", length = 20)
    private String phone;

    @Basic(optional = true)
    @Column(name = "email", length = 150)
    private String email;

    @Basic(optional = true)
    @Column(name = "address", length = 255)
    private String address;

    /* =========================
       Convenience Constructors
       ========================= */

    public Supplier(Integer supplier_id, String supplier_name) {
        this.supplier_id = supplier_id;
        this.supplier_name = supplier_name;
    }

    public Supplier(String supplier_name) {
        this.supplier_name = supplier_name;
    }
}

