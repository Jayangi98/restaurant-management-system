package com.indianvibz.repository;

import com.indianvibz.model.PurchaseOrderItem;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface PurchaseOrderItemRepository extends JpaRepository<PurchaseOrderItem, Long> {

    @Query("select poi from PurchaseOrderItem poi where " +
            "cast(poi.po_item_id as string) like concat('%',:searchtext,'%') or " +
            "cast(poi.po_id.po_id as string) like concat('%',:searchtext,'%') or " +
            "cast(poi.inventory_item_id.inventory_item_id as string) like concat('%',:searchtext,'%') or " +
            "cast(poi.qty as string) like concat('%',:searchtext,'%') or " +
            "cast(poi.unit_cost as string) like concat('%',:searchtext,'%')")
    Page<PurchaseOrderItem> findAll(String searchtext, Pageable pageable);

    @Query("select poi from PurchaseOrderItem poi order by poi.po_item_id desc")
    List<PurchaseOrderItem> list();

    @Query("select poi from PurchaseOrderItem poi where poi.po_id.po_id = ?1 order by poi.po_item_id desc")
    List<PurchaseOrderItem> listByPO(Long poId);
}

