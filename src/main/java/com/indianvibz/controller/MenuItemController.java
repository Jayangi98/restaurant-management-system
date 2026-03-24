package com.indianvibz.controller;

import com.indianvibz.model.MenuItem;
import com.indianvibz.model.User;
import com.indianvibz.repository.MenuItemRepository;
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

@RequestMapping(value = "/menuitem")
@RestController
public class MenuItemController {

    @Autowired private UserService userService;
    @Autowired private PrevilageController previlageController;
    @Autowired private MenuItemRepository dao;

    @GetMapping(value="/nextnumber", produces="application/json")
    public MenuItem nextNumber(){
        String next = dao.getNextNumber();   // returns MI000001
        return new MenuItem(next);
    }

    @GetMapping(value="/list", produces="application/json")
    public List<MenuItem> list(){
        return dao.list();
    }

    @GetMapping(value="/findAll", params={"page","size"}, produces="application/json")
    public Page<MenuItem> findAll(@RequestParam("page") int page, @RequestParam("size") int size){
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findUserByUserName(auth.getName());
        HashMap<String,Boolean> priv = previlageController.getPrivilages(user,"MENUITEM");

        if(user != null && priv != null && priv.get("select")){
            return dao.findAll(PageRequest.of(page, size, Sort.Direction.DESC, "itemId"));
        }
        return null;
    }

    @GetMapping(value="/findAll", params={"page","size","searchtext"}, produces="application/json")
    public Page<MenuItem> findAll(@RequestParam("page") int page,
                                  @RequestParam("size") int size,
                                  @RequestParam("searchtext") String searchtext){
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findUserByUserName(auth.getName());
        HashMap<String,Boolean> priv = previlageController.getPrivilages(user,"MENUITEM");

        if(user != null && priv != null && priv.get("select")){
            return dao.findAll(searchtext, PageRequest.of(page, size, Sort.Direction.DESC, "itemId"));
        }
        return null;
    }

    @PostMapping
    public String insert(@RequestBody MenuItem item){
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findUserByUserName(auth.getName());
        HashMap<String,Boolean> priv = previlageController.getPrivilages(user,"MENUITEM");

        if(user != null && priv != null && priv.get("add")){
            try{
                String nextCode = dao.getNextNumber();

                // check duplicate code
                if(dao.findByCode(nextCode) != null) return "Error : Item code exists";

                item.setItemCode(nextCode);
                item.setCreatedAt(LocalDateTime.now());
                item.setUpdatedAt(LocalDateTime.now());

                // default availability
                if(item.getIsAvailable() == null) item.setIsAvailable(true);

                dao.save(item);
                return "0";
            }catch(Exception ex){
                return "Save not Completed : " + ex.getMessage();
            }
        }
        return "You don't have privilege to Insert";
    }

    @PutMapping
    public String update(@RequestBody MenuItem item){
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findUserByUserName(auth.getName());
        HashMap<String,Boolean> priv = previlageController.getPrivilages(user,"MENUITEM");

        if(user != null && priv != null && priv.get("update")){
            try{
                item.setUpdatedAt(LocalDateTime.now());
                dao.save(item);
                return "0";
            }catch(Exception ex){
                return "Update not Completed : " + ex.getMessage();
            }
        }
        return "You don't have privilege to Update";
    }

    @DeleteMapping
    public String delete(@RequestBody MenuItem item){
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findUserByUserName(auth.getName());
        HashMap<String,Boolean> priv = previlageController.getPrivilages(user,"MENUITEM");

        if(user != null && priv != null && priv.get("delete")){
            try{
                // Soft delete (recommended)
                item.setIsAvailable(false);
                item.setUpdatedAt(LocalDateTime.now());
                dao.save(item);
                return "0";
            }catch(Exception ex){
                return "Delete not Completed : " + ex.getMessage();
            }
        }
        return "You don't have privilege to Delete";
    }
}
