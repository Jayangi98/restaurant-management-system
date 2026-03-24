package com.indianvibz.repository;

import com.indianvibz.model.PurchaseOrder;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface PurchaseOrderRepository extends JpaRepository<PurchaseOrder, Long> {

    @Query("select po from PurchaseOrder po where " +
            "cast(po.po_id as string) like concat('%',:searchtext,'%') or " +
            "cast(po.status as string) like concat('%',:searchtext,'%') or " +
            "po.supplier_id.supplier_name like concat('%',:searchtext,'%') or " +
            "po.created_by_user_id.userName like concat('%',:searchtext,'%')")
    Page<PurchaseOrder> findAll(String searchtext, Pageable pageable);

    @Query("select po from PurchaseOrder po order by po.po_id desc")
    List<PurchaseOrder> list();

    @Query("select po from PurchaseOrder po where po.supplier_id.supplier_id = ?1 order by po.po_id desc")
    List<PurchaseOrder> listBySupplier(Integer supplierId);
}

