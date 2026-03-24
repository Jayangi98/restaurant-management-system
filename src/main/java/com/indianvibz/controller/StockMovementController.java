package com.indianvibz.controller;

import com.indianvibz.model.StockMovement;
import com.indianvibz.model.User;
import com.indianvibz.model.enums.StockReferenceType;
import com.indianvibz.repository.StockMovementRepository;
import com.indianvibz.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;

@RequestMapping(value = "/stockmovement")
@RestController
public class StockMovementController {

    @Autowired
    private UserService userService;

    @Autowired
    private PrevilageController previlagecontroller;

    @Autowired
    private StockMovementRepository dao;

    @GetMapping(value = "/list", produces = "application/json")
    public List<StockMovement> list() {
        return dao.list();
    }

    @GetMapping(value = "/byinventory/{inventoryItemId}", produces = "application/json")
    public List<StockMovement> listByInventory(@PathVariable("inventoryItemId") Integer inventoryItemId) {
        return dao.listByInventoryItem(inventoryItemId);
    }

    @GetMapping(value = "/byref", params = {"refType", "refId"}, produces = "application/json")
    public List<StockMovement> listByReference(@RequestParam("refType") StockReferenceType refType,
                                               @RequestParam("refId") Long refId) {
        return dao.listByReference(refType, refId);
    }

    @GetMapping(value = "/findAll", params = {"page", "size"}, produces = "application/JSON")
    public Page<StockMovement> findAll(@RequestParam("page") int page,
                                       @RequestParam("size") int size) {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findUserByUserName(auth.getName());
        HashMap<String, Boolean> priv = previlagecontroller.getPrivilages(user, "STOCKMOVEMENT");

        if (user != null & priv != null & priv.get("select")) {
            return dao.findAll(PageRequest.of(page, size));
        } else {
            return null;
        }
    }

    @GetMapping(value = "/findAll", params = {"page", "size", "searchtext"}, produces = "application/JSON")
    public Page<StockMovement> findAll(@RequestParam("page") int page,
                                       @RequestParam("size") int size,
                                       @RequestParam("searchtext") String searchtext) {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findUserByUserName(auth.getName());
        HashMap<String, Boolean> priv = previlagecontroller.getPrivilages(user, "STOCKMOVEMENT");

        if (user != null & priv != null & priv.get("select")) {
            return dao.findAll(searchtext, PageRequest.of(page, size));
        } else {
            return null;
        }
    }

    @PostMapping
    public String insert(@RequestBody StockMovement sm) {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findUserByUserName(auth.getName());
        HashMap<String, Boolean> priv = previlagecontroller.getPrivilages(user, "STOCKMOVEMENT");

        if (user != null & priv != null & priv.get("add")) {
            try {
                if (sm.getCreated_at() == null) {
                    sm.setCreated_at(LocalDateTime.now());
                }
                dao.save(sm);
                return "0";
            } catch (Exception ex) {
                return "Save not Completed " + ex.getMessage();
            }
        } else {
            return "Youn don't have privilage to Insert....";
        }
    }

    @PutMapping
    public String update(@RequestBody StockMovement sm) {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findUserByUserName(auth.getName());
        HashMap<String, Boolean> priv = previlagecontroller.getPrivilages(user, "STOCKMOVEMENT");

        if (user != null & priv != null & priv.get("update")) {
            try {
                dao.save(sm);
                return "0";
            } catch (Exception ex) {
                return "Update not Completed " + ex.getMessage();
            }
        } else {
            return "Youn don't have privilage to update....";
        }
    }

    @DeleteMapping
    public String delete(@RequestBody StockMovement sm) {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findUserByUserName(auth.getName());
        HashMap<String, Boolean> priv = previlagecontroller.getPrivilages(user, "STOCKMOVEMENT");

        if (user != null & priv != null & priv.get("delete")) {
            try {
                dao.deleteById(sm.getMovement_id());
                return "0";
            } catch (Exception ex) {
                return "Delete not Completed " + ex.getMessage();
            }
        } else {
            return "Youn don't have privilage for delete....";
        }
    }
}

