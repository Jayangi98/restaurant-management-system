package com.indianvibz.repository;

import com.indianvibz.model.SupplierInventoryItem;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface SupplierInventoryItemRepository extends JpaRepository<SupplierInventoryItem, Integer> {

    @Query("select sii from SupplierInventoryItem sii where " +
            "cast(sii.id as string) like concat('%',:searchtext,'%') or " +
            "cast(sii.supplier_id as string) like concat('%',:searchtext,'%') or " +
            "cast(sii.inventory_item_id as string) like concat('%',:searchtext,'%') or " +
            "cast(sii.buy_price as string) like concat('%',:searchtext,'%') or " +
            "sii.supplier.supplier_name like concat('%',:searchtext,'%') or " +
            "sii.inventory_item.item_name like concat('%',:searchtext,'%')")
    Page<SupplierInventoryItem> findAll(String searchtext, Pageable pageable);

    @Query("select sii from SupplierInventoryItem sii order by sii.id desc")
    List<SupplierInventoryItem> list();

    @Query("select sii from SupplierInventoryItem sii where sii.supplier_id = ?1 order by sii.id desc")
    List<SupplierInventoryItem> listBySupplier(Integer supplierId);

    @Query("select sii from SupplierInventoryItem sii where sii.inventory_item_id = ?1 order by sii.id desc")
    List<SupplierInventoryItem> listByInventoryItem(Integer inventoryItemId);

    @Query("select sii from SupplierInventoryItem sii where sii.inventory_item_id = ?1 and sii.preferred = true")
    SupplierInventoryItem findPreferredByInventoryItem(Integer inventoryItemId);
}

