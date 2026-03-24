package com.indianvibz.repository;

import com.indianvibz.model.Supplier;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface SupplierRepository extends JpaRepository<Supplier, Integer> {

    @Query("select s from Supplier s where " +
            "s.supplier_name like concat('%',:searchtext,'%') or " +
            "trim(s.phone) like concat('%',:searchtext,'%') or " +
            "trim(s.email) like concat('%',:searchtext,'%') or " +
            "s.address like concat('%',:searchtext,'%')")
    Page<Supplier> findAll(String searchtext, Pageable pageable);

    @Query("select new Supplier(s.supplier_id, s.supplier_name) from Supplier s order by s.supplier_id desc")
    List<Supplier> list();
}

