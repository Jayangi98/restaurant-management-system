package com.indianvibz.repository;

import com.indianvibz.model.MenuCategory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface MenuCategoryRepository extends JpaRepository<MenuCategory, Integer> {

    // ✅ use ENTITY FIELD NAME isActive
    @Query("select c from MenuCategory c where c.isActive = true order by c.name")
    List<MenuCategory> listActive();

    MenuCategory findByName(String name);

    // search support (used in controller)
    @Query("select c from MenuCategory c where lower(c.name) like lower(concat('%',:searchtext,'%'))")
    Page<MenuCategory> findAll(@Param("searchtext") String searchtext, Pageable pageable);
}


