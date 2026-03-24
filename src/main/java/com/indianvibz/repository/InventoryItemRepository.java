package com.indianvibz.repository;

import com.indianvibz.model.InventoryItem;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface InventoryItemRepository extends JpaRepository<InventoryItem, Integer> {

    // ✅ For dropdowns (id + name) if you want
    @Query("select new InventoryItem(i.inventory_item_id, i.item_name) from InventoryItem i order by i.item_name")
    List<InventoryItem> listBasic();

    // ✅ Find by exact name (avoid duplicates)
    @Query("select i from InventoryItem i where lower(i.item_name) = lower(:name)")
    InventoryItem findByName(@Param("name") String name);

    // ✅ Search (id / name / unit)
    @Query("select i from InventoryItem i " +
            "where cast(i.inventory_item_id as string) like concat('%',:search,'%') " +
            "or lower(i.item_name) like lower(concat('%',:search,'%')) " +
            "or lower(i.unit) like lower(concat('%',:search,'%'))")
    Page<InventoryItem> findAll(@Param("search") String search, Pageable pageable);
}
