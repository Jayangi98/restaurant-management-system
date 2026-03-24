package com.indianvibz.controller;

import com.indianvibz.model.Supplier;
import com.indianvibz.model.User;
import com.indianvibz.repository.SupplierRepository;
import com.indianvibz.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;

@RequestMapping(value = "/supplier")
@RestController
public class SupplierController {

    @Autowired
    private UserService userService;

    @Autowired
    private PrevilageController previlagecontroller;

    @Autowired
    private SupplierRepository dao;

    @GetMapping(value = "/list", produces = "application/json")
    public List<Supplier> list() {
        return dao.list();
    }

    @GetMapping(value = "/findAll", params = {"page", "size"}, produces = "application/JSON")
    public Page<Supplier> findAll(@RequestParam("page") int page,
                                  @RequestParam("size") int size) {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findUserByUserName(auth.getName());

        HashMap<String, Boolean> priv = previlagecontroller.getPrivilages(user, "SUPPLIER");

        if (user != null & priv != null & priv.get("select")) {
            return dao.findAll(PageRequest.of(page, size));
        } else {
            return null;
        }
    }

    @GetMapping(value = "/findAll", params = {"page", "size", "searchtext"}, produces = "application/JSON")
    public Page<Supplier> findAll(@RequestParam("page") int page,
                                  @RequestParam("size") int size,
                                  @RequestParam("searchtext") String searchtext) {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findUserByUserName(auth.getName());

        HashMap<String, Boolean> priv = previlagecontroller.getPrivilages(user, "SUPPLIER");

        if (user != null & priv != null & priv.get("select")) {
            return dao.findAll(searchtext, PageRequest.of(page, size));
        } else {
            return null;
        }
    }

    @PostMapping
    public String insert(@RequestBody Supplier supplier) {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findUserByUserName(auth.getName());

        HashMap<String, Boolean> priv = previlagecontroller.getPrivilages(user, "SUPPLIER");

        if (user != null & priv != null & priv.get("add")) {
            try {
                dao.save(supplier);
                return "0";
            } catch (Exception ex) {
                return "Save not Completed " + ex.getMessage();
            }
        } else {
            return "Youn don't have privilage to Insert....";
        }
    }

    @PutMapping
    public String update(@RequestBody Supplier supplier) {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findUserByUserName(auth.getName());

        HashMap<String, Boolean> priv = previlagecontroller.getPrivilages(user, "SUPPLIER");

        if (user != null & priv != null & priv.get("update")) {
            try {
                dao.save(supplier);
                return "0";
            } catch (Exception ex) {
                return "Update not Completed " + ex.getMessage();
            }
        } else {
            return "Youn don't have privilage to update....";
        }
    }

    @DeleteMapping
    public String delete(@RequestBody Supplier supplier) {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findUserByUserName(auth.getName());

        HashMap<String, Boolean> priv = previlagecontroller.getPrivilages(user, "SUPPLIER");

        if (user != null & priv != null & priv.get("delete")) {
            try {
                dao.deleteById(supplier.getSupplier_id());
                return "0";
            } catch (Exception ex) {
                return "Delete not Completed " + ex.getMessage();
            }
        } else {
            return "Youn don't have privilage for delete....";
        }
    }
}
