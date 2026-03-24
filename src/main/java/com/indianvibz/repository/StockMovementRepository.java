package com.indianvibz.repository;

import com.indianvibz.model.StockMovement;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface StockMovementRepository extends JpaRepository<StockMovement, Long> {

    @Query("select sm from StockMovement sm where " +
            "cast(sm.movement_id as string) like concat('%',:searchtext,'%') or " +
            "cast(sm.inventory_item_id as string) like concat('%',:searchtext,'%') or " +
            "cast(sm.movement_type as string) like concat('%',:searchtext,'%') or " +
            "cast(sm.qty as string) like concat('%',:searchtext,'%') or " +
            "cast(sm.ref_type as string) like concat('%',:searchtext,'%') or " +
            "cast(sm.ref_id as string) like concat('%',:searchtext,'%')")
    Page<StockMovement> findAll(String searchtext, Pageable pageable);

    @Query("select sm from StockMovement sm order by sm.movement_id desc")
    List<StockMovement> list();

    @Query("select sm from StockMovement sm where sm.inventory_item_id = ?1 order by sm.movement_id desc")
    List<StockMovement> listByInventoryItem(Integer inventoryItemId);

    @Query("select sm from StockMovement sm where sm.ref_type = ?1 and sm.ref_id = ?2 order by sm.movement_id desc")
    List<StockMovement> listByReference(com.indianvibz.model.enums.StockReferenceType refType, Long refId);
}

