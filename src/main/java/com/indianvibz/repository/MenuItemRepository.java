package com.indianvibz.repository;

import com.indianvibz.model.MenuItem;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface MenuItemRepository extends JpaRepository<MenuItem,Integer> {

    @Query("select m from MenuItem m where " +
            "m.itemCode like concat('%',:searchtext,'%') or " +
            "m.name like concat('%',:searchtext,'%') or " +
            "m.category.name like concat('%',:searchtext,'%')")
    Page<MenuItem> findAll(@Param("searchtext") String searchtext, Pageable pageable);

    @Query("select m from MenuItem m where m.isAvailable = true")
    List<MenuItem> list();

    @Query(
            value = "SELECT CONCAT('MI', LPAD(IFNULL(MAX(CAST(SUBSTRING(item_code,3) AS UNSIGNED)),0)+1,6,'0')) FROM menu_item",
            nativeQuery = true
    )
    String getNextNumber();

    @Query("select m from MenuItem m where m.itemCode = :code")
    MenuItem findByCode(@Param("code") String code);
}


