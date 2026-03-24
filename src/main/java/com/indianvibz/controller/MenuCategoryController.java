package com.indianvibz.controller;

import com.indianvibz.model.MenuCategory;
import com.indianvibz.model.User;
import com.indianvibz.repository.MenuCategoryRepository;
import com.indianvibz.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;

@RequestMapping(value = "/menucategory")
@RestController
public class MenuCategoryController {

    @Autowired private MenuCategoryRepository dao;
    @Autowired private UserService userService;
    @Autowired private PrevilageController previlageController;

    @GetMapping(value = "/list", produces = "application/json")
    public List<MenuCategory> listActive() {
        return dao.listActive();
    }

    @GetMapping(value = "/findAll", params = {"page","size"}, produces = "application/json")
    public Page<MenuCategory> findAll(@RequestParam("page") int page, @RequestParam("size") int size){
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findUserByUserName(auth.getName());
        HashMap<String,Boolean> priv = previlageController.getPrivilages(user,"MENUCATEGORY");
        if(user != null && priv != null && priv.get("select")){
            return dao.findAll(PageRequest.of(page,size));
        }
        return null;
    }

    @GetMapping(value = "/findAll", params = {"page","size","searchtext"}, produces = "application/json")
    public Page<MenuCategory> findAll(@RequestParam("page") int page,
                                      @RequestParam("size") int size,
                                      @RequestParam("searchtext") String searchtext){
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findUserByUserName(auth.getName());
        HashMap<String,Boolean> priv = previlageController.getPrivilages(user,"MENUCATEGORY");
        if(user != null && priv != null && priv.get("select")){
            return dao.findAll(searchtext, PageRequest.of(page,size));
        }
        return null;
    }

    @PostMapping
    public String insert(@RequestBody MenuCategory category){
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findUserByUserName(auth.getName());
        HashMap<String,Boolean> priv = previlageController.getPrivilages(user,"MENUCATEGORY");
        if(user != null && priv != null && priv.get("add")){
            try{
                MenuCategory exist = dao.findByName(category.getName());
                if(exist != null) return "Error : Category already exists";
                dao.save(category);
                return "0";
            }catch(Exception ex){
                return "Save not Completed : " + ex.getMessage();
            }
        }
        return "You don't have privilege to Insert";
    }

    @PutMapping
    public String update(@RequestBody MenuCategory category){
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findUserByUserName(auth.getName());
        HashMap<String,Boolean> priv = previlageController.getPrivilages(user,"MENUCATEGORY");
        if(user != null && priv != null && priv.get("update")){
            try{
                dao.save(category);
                return "0";
            }catch(Exception ex){
                return "Update not Completed : " + ex.getMessage();
            }
        }
        return "You don't have privilege to Update";
    }

    @DeleteMapping
    public String delete(@RequestBody MenuCategory category){
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findUserByUserName(auth.getName());
        HashMap<String,Boolean> priv = previlageController.getPrivilages(user,"MENUCATEGORY");

        if(user != null && priv != null && priv.get("delete")){
            try{
                // Soft delete
                category.setIsActive(false);
                dao.save(category);
                return "0";
            }catch(Exception ex){
                return "Delete not Completed : " + ex.getMessage();
            }
        }
        return "You don't have privilege to Delete";
    }


}

