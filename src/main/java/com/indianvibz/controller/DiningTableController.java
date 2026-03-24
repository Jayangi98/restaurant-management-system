package com.indianvibz.controller;

import com.indianvibz.model.DiningTable;
import com.indianvibz.model.User;
import com.indianvibz.model.enums.DiningTableStatus;
import com.indianvibz.repository.DiningTableRepository;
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

@RequestMapping(value = "/diningtable")
@RestController
public class DiningTableController {

    @Autowired
    private UserService userService;

    @Autowired
    private PrevilageController previlagecontroller;

    @Autowired
    private DiningTableRepository dao;

    @GetMapping(value = "/list", produces = "application/json")
    public List<DiningTable> list() {
        return dao.list();
    }

    @GetMapping(value = "/findAll", params = {"page", "size"}, produces = "application/JSON")
    public Page<DiningTable> findAll(@RequestParam("page") int page,
                                     @RequestParam("size") int size) {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findUserByUserName(auth.getName());
        HashMap<String, Boolean> priv = previlagecontroller.getPrivilages(user, "DININGTABLE");

        if (user != null & priv != null & priv.get("select")) {
            return dao.findAll(PageRequest.of(page, size));
        } else {
            return null;
        }
    }

    @GetMapping(value = "/findAll", params = {"page", "size", "searchtext"}, produces = "application/JSON")
    public Page<DiningTable> findAll(@RequestParam("page") int page,
                                     @RequestParam("size") int size,
                                     @RequestParam("searchtext") String searchtext) {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findUserByUserName(auth.getName());
        HashMap<String, Boolean> priv = previlagecontroller.getPrivilages(user, "DININGTABLE");

        if (user != null & priv != null & priv.get("select")) {
            return dao.findAll(searchtext, PageRequest.of(page, size));
        } else {
            return null;
        }
    }

    @PostMapping
    public String insert(@RequestBody DiningTable diningTable) {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findUserByUserName(auth.getName());
        HashMap<String, Boolean> priv = previlagecontroller.getPrivilages(user, "DININGTABLE");

        if (user != null & priv != null & priv.get("add")) {
            try {
                if (diningTable.getCreated_at() == null) {
                    diningTable.setCreated_at(LocalDateTime.now());
                }
                if (diningTable.getStatus() == null) {
                    // ✅ change this value if your enum uses a different default
                    diningTable.setStatus(DiningTableStatus.FREE);
                }
                dao.save(diningTable);
                return "0";
            } catch (Exception ex) {
                return "Save not Completed " + ex.getMessage();
            }
        } else {
            return "Youn don't have privilage to Insert....";
        }
    }

    @PutMapping
    public String update(@RequestBody DiningTable diningTable) {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findUserByUserName(auth.getName());
        HashMap<String, Boolean> priv = previlagecontroller.getPrivilages(user, "DININGTABLE");

        if (user != null & priv != null & priv.get("update")) {
            try {
                diningTable.setUpdated_at(LocalDateTime.now());
                dao.save(diningTable);
                return "0";
            } catch (Exception ex) {
                return "Update not Completed " + ex.getMessage();
            }
        } else {
            return "Youn don't have privilage to update....";
        }
    }

    @DeleteMapping
    public String delete(@RequestBody DiningTable diningTable) {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findUserByUserName(auth.getName());
        HashMap<String, Boolean> priv = previlagecontroller.getPrivilages(user, "DININGTABLE");

        if (user != null & priv != null & priv.get("delete")) {
            try {
                DiningTable ext = dao.findById(diningTable.getTable_id()).orElse(null);

                if (ext == null) {
                    return "Delete not Completed: Table not found";
                }

                // Soft delete by status (change value to match your enum)
                ext.setStatus(DiningTableStatus.OUT_OF_SERVICE);
                dao.save(ext);
                return "0";
            } catch (Exception ex) {
                return "Delete not Completed " + ex.getMessage();
            }
        } else {
            return "Youn don't have privilage for delete....";
        }
    }
}

