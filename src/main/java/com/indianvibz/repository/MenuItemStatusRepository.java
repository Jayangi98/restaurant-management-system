package com.indianvibz.repository;

import com.indianvibz.model.MenuItemStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface MenuItemStatusRepository extends JpaRepository<MenuItemStatus,Integer> {
    @Query("select s from MenuItemStatus s")
    List<MenuItemStatus> list();
}

