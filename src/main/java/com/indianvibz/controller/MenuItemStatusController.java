package com.indianvibz.controller;

import com.indianvibz.model.MenuItemStatus;
import com.indianvibz.repository.MenuItemStatusRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RequestMapping(value = "/menuitemstatus")
@RestController
public class MenuItemStatusController {

    @Autowired private MenuItemStatusRepository dao;

    @GetMapping(value="/list", produces="application/json")
    public List<MenuItemStatus> list(){
        return dao.list();
    }
}

