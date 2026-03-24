package com.indianvibz.repository;


import com.indianvibz.model.Employeestatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;


public interface EmployeestatusRepository extends JpaRepository<Employeestatus, Integer>
{

    @Query(value="SELECT new Employeestatus(e.id,e.name) FROM Employeestatus e")
    List<Employeestatus> list();


}