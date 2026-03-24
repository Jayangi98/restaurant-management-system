package com.indianvibz.controller;

import com.indianvibz.model.User;
import com.indianvibz.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestMethod;
import org.springframework.web.servlet.ModelAndView;

@Controller
public class UIController {

    @Autowired
    private UserService userService;

    private boolean isLoggedUserValid() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || auth.getName() == null) return false;
        User user = userService.findUserByUserName(auth.getName());
        return user != null;
    }

    private ModelAndView view(String page) {
        ModelAndView mv = new ModelAndView();
        mv.setViewName(page);
        return mv;
    }

    @RequestMapping(value = "/access-denied", method = RequestMethod.GET)
    public ModelAndView error() {
        return view("error.html");
    }

    @RequestMapping(value = "/config", method = RequestMethod.GET)
    public ModelAndView config() {
        return view("config.html");
    }

    // ---------------- Existing ----------------

    @GetMapping({"/employee", "/employee/"})
    public ModelAndView employeeui() {
        return isLoggedUserValid() ? view("employee.html") : view("error.html");
    }

    @GetMapping({"/menucategory", "/menucategory/"})
    public ModelAndView menucategoryui() {
        return isLoggedUserValid() ? view("menucategory.html") : view("error.html");
    }

    @GetMapping({"/menuitem", "/menuitem/"})
    public ModelAndView menuitemui() {
        return isLoggedUserValid() ? view("menuitem.html") : view("error.html");
    }

    @GetMapping({"/menuitemrecipe", "/menuitemrecipe/"})
    public ModelAndView menuitemrecipeui() {
        return isLoggedUserValid() ? view("menuitemrecipe.html") : view("error.html");
    }

    @GetMapping({"/orders", "/orders/"})
    public ModelAndView ordersui() {
        return isLoggedUserValid() ? view("orders.html") : view("error.html");
    }

    @GetMapping({"/orderitem", "/orderitem/"})
    public ModelAndView orderitemui() {
        return isLoggedUserValid() ? view("orderitem.html") : view("error.html");
    }

    @GetMapping({"/privilage", "/privilage/"})
    public ModelAndView privilageui() {
        return isLoggedUserValid() ? view("privilage.html") : view("error.html");
    }

    @RequestMapping(value = "/user", method = RequestMethod.GET)
    public ModelAndView user() {
        return isLoggedUserValid() ? view("user.html") : view("error.html");
    }

    // ---------------- New Screens ----------------

    @GetMapping({"/customer", "/customer/"})
    public ModelAndView customerui() {
        return isLoggedUserValid() ? view("customer.html") : view("error.html");
    }

    @GetMapping({"/supplier", "/supplier/"})
    public ModelAndView supplierui() {
        return isLoggedUserValid() ? view("supplier.html") : view("error.html");
    }

    @GetMapping({"/inventoryitem", "/inventoryitem/"})
    public ModelAndView inventoryitemui() {
        return isLoggedUserValid() ? view("inventoryitem.html") : view("error.html");
    }

    @GetMapping({"/diningtable", "/diningtable/"})
    public ModelAndView diningtableui() {
        return isLoggedUserValid() ? view("diningtable.html") : view("error.html");
    }

    // Purchase Order main screen (PO header + PO items in same page)
    @GetMapping({"/purchaseorder", "/purchaseorder/"})
    public ModelAndView purchaseorderui() {
        return isLoggedUserValid() ? view("purchaseorder.html") : view("error.html");
    }

    @GetMapping({"/goodsreceipt", "/goodsreceipt/"})
    public ModelAndView goodsreceiptui() {
        return isLoggedUserValid() ? view("goodsreceipt.html") : view("error.html");
    }

    @GetMapping({"/stockmovement", "/stockmovement/"})
    public ModelAndView stockmovementui() {
        return isLoggedUserValid() ? view("stockmovement.html") : view("error.html");
    }

    @GetMapping({"/bill", "/bill/"})
    public ModelAndView billui() {
        return isLoggedUserValid() ? view("bill.html") : view("error.html");
    }

    @GetMapping({"/payment", "/payment/"})
    public ModelAndView paymentui() {
        return isLoggedUserValid() ? view("payment.html") : view("error.html");
    }

    @GetMapping({"/loyaltyaccount", "/loyaltyaccount/"})
    public ModelAndView loyaltyaccountui() {
        return isLoggedUserValid() ? view("loyaltyaccount.html") : view("error.html");
    }

    @GetMapping({"/loyaltytransaction", "/loyaltytransaction/"})
    public ModelAndView loyaltytransactionui() {
        return isLoggedUserValid() ? view("loyaltytransaction.html") : view("error.html");
    }
}
