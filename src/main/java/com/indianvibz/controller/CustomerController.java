package com.indianvibz.controller;

import com.indianvibz.model.Customer;
import com.indianvibz.model.CustomerStatus;
import com.indianvibz.model.User;
import com.indianvibz.repository.CustomerRepository;
import com.indianvibz.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;

@RequestMapping(value = "/customer")
@RestController
public class CustomerController {

    @Autowired
    private UserService userService;

    @Autowired
    private PrevilageController previlagecontroller;

    @Autowired
    private CustomerRepository dao;

    @GetMapping(value = "/nextnumber", produces = "application/json")
    public Customer nextNumber() {
        String nextNumber = dao.getNextNumber();
        return new Customer(nextNumber);
    }

    @GetMapping(value = "/list", produces = "application/json")
    public List<Customer> customerList() {
        return dao.list();
    }

    @GetMapping(value = "/findAll", params = {"page", "size"}, produces = "application/JSON")
    public Page<Customer> findAll(@RequestParam("page") int page,
                                  @RequestParam("size") int size) {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findUserByUserName(auth.getName());
        HashMap<String, Boolean> priv = previlagecontroller.getPrivilages(user, "CUSTOMER");

        if (user != null & priv != null & priv.get("select")) {
            return dao.findAll(PageRequest.of(page, size));
        } else {
            return null;
        }
    }

    @GetMapping(value = "/findAll", params = {"page", "size", "searchtext"}, produces = "application/JSON")
    public Page<Customer> findAll(@RequestParam("page") int page,
                                  @RequestParam("size") int size,
                                  @RequestParam("searchtext") String searchtext) {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findUserByUserName(auth.getName());
        HashMap<String, Boolean> priv = previlagecontroller.getPrivilages(user, "CUSTOMER");

        if (user != null & priv != null & priv.get("select")) {
            return dao.findAll(PageRequest.of(page, size));
        } else {
            return null;
        }
    }

    @PostMapping
    public String insert(@RequestBody Customer customer) {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findUserByUserName(auth.getName());
        HashMap<String, Boolean> priv = previlagecontroller.getPrivilages(user, "CUSTOMER");

        if (user != null & priv != null & priv.get("add")) {
            try {
                if (customer.getCustomerstatus() == null) {
                    customer.setCustomerstatus(new CustomerStatus(1));
                }
                if (customer.getCreated_at() == null) {
                    customer.setCreated_at(LocalDateTime.now());
                }
                dao.save(customer);
                return "0";
            } catch (Exception ex) {
                return "Save not Completed " + ex.getMessage();
            }
        } else {
            return "Youn don't have privilage to Insert....";
        }
    }

    @PutMapping
    public String update(@RequestBody Customer customer) {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findUserByUserName(auth.getName());
        HashMap<String, Boolean> priv = previlagecontroller.getPrivilages(user, "CUSTOMER");

        if (user != null & priv != null & priv.get("update")) {
            try {
                customer.setUpdated_at(LocalDateTime.now());
                dao.save(customer);
                return "0";
            } catch (Exception ex) {
                return "Update not Completed " + ex.getMessage();
            }
        } else {
            return "Youn don't have privilage to update....";
        }
    }

    @DeleteMapping
    public String delete(@RequestBody Customer customer) {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findUserByUserName(auth.getName());
        HashMap<String, Boolean> priv = previlagecontroller.getPrivilages(user, "CUSTOMER");

        if (user != null & priv != null & priv.get("delete")) {
            try {
                Customer ext = dao.findById(customer.getCustomerId()).orElse(null);

                if (ext == null) {
                    return "Delete not Completed: Customer not found";
                }

                ext.setCustomerstatus(new CustomerStatus(3));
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
