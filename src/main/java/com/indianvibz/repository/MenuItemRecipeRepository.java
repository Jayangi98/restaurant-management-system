package com.indianvibz.repository;

import com.indianvibz.model.MenuItemRecipe;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface MenuItemRecipeRepository extends JpaRepository<MenuItemRecipe, Long> {

    @Query("select mir from MenuItemRecipe mir where " +
            "cast(mir.recipe_id as string) like concat('%',:searchtext,'%') or " +
            "cast(mir.qty_required as string) like concat('%',:searchtext,'%') or " +
            "cast(mir.menu_item_id.itemId as string) like concat('%',:searchtext,'%') or " +
            "cast(mir.inventory_item_id.inventory_item_id as string) like concat('%',:searchtext,'%')")
    Page<MenuItemRecipe> findAll(String searchtext, Pageable pageable);

    @Query("select mir from MenuItemRecipe mir order by mir.recipe_id desc")
    List<MenuItemRecipe> list();

    @Query("select mir from MenuItemRecipe mir where mir.menu_item_id.itemId = ?1 order by mir.recipe_id desc")
    List<MenuItemRecipe> listByMenuItem(Integer menuItemId);


    @Query("select mir from MenuItemRecipe mir where mir.inventory_item_id.inventory_item_id = ?1 order by mir.recipe_id desc")
    List<MenuItemRecipe> listByInventoryItem(Long inventoryItemId);
}

