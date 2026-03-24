package com.indianvibz.controller;

import com.indianvibz.model.LoyaltyAccount;
import com.indianvibz.model.User;
import com.indianvibz.repository.LoyaltyAccountRepository;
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

@RequestMapping(value = "/loyaltyaccount")
@RestController
public class LoyaltyAccountController {

    @Autowired
    private UserService userService;

    @Autowired
    private PrevilageController previlagecontroller;

    @Autowired
    private LoyaltyAccountRepository dao;

    @GetMapping(value = "/list", produces = "application/json")
    public List<LoyaltyAccount> list() {
        return dao.list();
    }

    @GetMapping(value = "/findAll", params = {"page", "size"}, produces = "application/JSON")
    public Page<LoyaltyAccount> findAll(@RequestParam("page") int page,
                                        @RequestParam("size") int size) {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findUserByUserName(auth.getName());
        HashMap<String, Boolean> priv = previlagecontroller.getPrivilages(user, "LOYALTYACCOUNT");

        if (user != null & priv != null & priv.get("select")) {
            return dao.findAll(PageRequest.of(page, size));
        } else {
            return null;
        }
    }

    @GetMapping(value = "/findAll", params = {"page", "size", "searchtext"}, produces = "application/JSON")
    public Page<LoyaltyAccount> findAll(@RequestParam("page") int page,
                                        @RequestParam("size") int size,
                                        @RequestParam("searchtext") String searchtext) {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findUserByUserName(auth.getName());
        HashMap<String, Boolean> priv = previlagecontroller.getPrivilages(user, "LOYALTYACCOUNT");

        if (user != null & priv != null & priv.get("select")) {
            return dao.findAll(searchtext, PageRequest.of(page, size));
        } else {
            return null;
        }
    }

    @PostMapping
    public String insert(@RequestBody LoyaltyAccount loyaltyAccount) {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findUserByUserName(auth.getName());
        HashMap<String, Boolean> priv = previlagecontroller.getPrivilages(user, "LOYALTYACCOUNT");

        if (user != null & priv != null & priv.get("add")) {
            try {
                if (loyaltyAccount.getUpdated_at() == null) {
                    loyaltyAccount.setUpdated_at(LocalDateTime.now());
                }
                dao.save(loyaltyAccount);
                return "0";
            } catch (Exception ex) {
                return "Save not Completed " + ex.getMessage();
            }
        } else {
            return "Youn don't have privilage to Insert....";
        }
    }

    @PutMapping
    public String update(@RequestBody LoyaltyAccount loyaltyAccount) {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findUserByUserName(auth.getName());
        HashMap<String, Boolean> priv = previlagecontroller.getPrivilages(user, "LOYALTYACCOUNT");

        if (user != null & priv != null & priv.get("update")) {
            try {
                loyaltyAccount.setUpdated_at(LocalDateTime.now());
                dao.save(loyaltyAccount);
                return "0";
            } catch (Exception ex) {
                return "Update not Completed " + ex.getMessage();
            }
        } else {
            return "Youn don't have privilage to update....";
        }
    }

    @DeleteMapping
    public String delete(@RequestBody LoyaltyAccount loyaltyAccount) {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findUserByUserName(auth.getName());
        HashMap<String, Boolean> priv = previlagecontroller.getPrivilages(user, "LOYALTYACCOUNT");

        if (user != null & priv != null & priv.get("delete")) {
            try {
                dao.deleteById(loyaltyAccount.getCustomer_id());
                return "0";
            } catch (Exception ex) {
                return "Delete not Completed " + ex.getMessage();
            }
        } else {
            return "Youn don't have privilage for delete....";
        }
    }
}
