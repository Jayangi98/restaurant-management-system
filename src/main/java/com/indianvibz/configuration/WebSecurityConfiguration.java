package com.indianvibz.configuration;



import com.indianvibz.service.MyUserDetailsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.authentication.builders.AuthenticationManagerBuilder;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configuration.WebSecurityConfigurerAdapter;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.web.header.writers.frameoptions.XFrameOptionsHeaderWriter;
import org.springframework.security.web.util.matcher.AntPathRequestMatcher;

@Configuration
@EnableWebSecurity
public class WebSecurityConfiguration extends WebSecurityConfigurerAdapter {

    @Autowired
    private BCryptPasswordEncoder bCryptPasswordEncoder;

    @Autowired
    private MyUserDetailsService userDetailsService;



    @Override
    protected void configure(AuthenticationManagerBuilder auth) throws Exception {
        auth
                .userDetailsService(userDetailsService)
                .passwordEncoder(bCryptPasswordEncoder);
    }

    @Override
    protected void configure(HttpSecurity http) throws Exception {

        http.authorizeRequests()

                // Public
                .antMatchers("/").permitAll()
                .antMatchers("/resources/**").permitAll()
                .antMatchers("/login").permitAll()
                .antMatchers("/forgotpassword").permitAll()

                // Main window
                .antMatchers("/mainwindow").hasAnyAuthority("ADMIN","OWNER","MANAGER","CASHIER")

                // User + employee
                .antMatchers("/user/**","/employee/**").hasAnyAuthority("ADMIN","OWNER","MANAGER","CASHIER")

                // Privilege
                .antMatchers("/privilage/**").hasAnyAuthority("ADMIN","OWNER","MANAGER","CASHIER")

                // =========================
                // Restaurant modules
                // =========================

                // Menu
                .antMatchers("/menucategory", "/menucategory/**")
                .hasAnyAuthority("ADMIN","CASHIER","STOCK MANAGER","MANAGER")

                .antMatchers("/menuitem/**", "/menuitemrecipe/**")
                .hasAnyAuthority("ADMIN","CASHIER","STOCK MANAGER","MANAGER")

                // Orders
                .antMatchers("/orders/**", "/orderitem/**")
                .hasAnyAuthority("ADMIN","CASHIER","STOCK MANAGER","MANAGER")

                // Customer + Loyalty
                .antMatchers("/customer/**")
                .hasAnyAuthority("ADMIN","CASHIER","MANAGER","OWNER")

                .antMatchers("/loyaltyaccount/**", "/loyaltytransaction/**")
                .hasAnyAuthority("ADMIN","CASHIER","MANAGER","OWNER")

                // Supplier + Purchase
                .antMatchers("/supplier/**")
                .hasAnyAuthority("ADMIN","STOCK MANAGER","MANAGER","OWNER")

                .antMatchers("/purchaseorder/**", "/purchaseorderitem/**")
                .hasAnyAuthority("ADMIN","STOCK MANAGER","MANAGER","OWNER")

                .antMatchers("/goodsreceipt/**")
                .hasAnyAuthority("ADMIN","STOCK MANAGER","MANAGER","OWNER")

                // Inventory + Stock
                .antMatchers("/inventoryitem/**", "/stockmovement/**")
                .hasAnyAuthority("ADMIN","STOCK MANAGER","MANAGER","OWNER")

                // Billing + Payment
                .antMatchers("/bill/**", "/payment/**")
                .hasAnyAuthority("ADMIN","CASHIER","MANAGER","OWNER")

                .antMatchers("/reports/**")
                .hasAnyAuthority("ADMIN","STOCK MANAGER","MANAGER","OWNER")


                // Any other request must be logged in
                .anyRequest().authenticated()

                // =========================
                // Login config
                // =========================
                .and().csrf().disable()
                .formLogin()
                .loginPage("/login")
                .failureHandler((request, response, exception) -> {

                    System.out.println(exception.getMessage());
                    System.out.println(response.getStatus());

                    String redirectUrl;
                    String msg = exception.getMessage();

                    if ("User is disabled".equals(msg)) {
                        redirectUrl = request.getContextPath() + "/login?error=notactive";
                    } else {
                        redirectUrl = request.getContextPath() + "/login?error=detailserr";
                    }
                    response.sendRedirect(redirectUrl);
                })
                .defaultSuccessUrl("/mainwindow", true)
                .usernameParameter("username")
                .passwordParameter("password")

                // Logout
                .and().logout()
                .logoutRequestMatcher(new AntPathRequestMatcher("/logout"))
                .logoutSuccessUrl("/login")

                // Access denied
                .and().exceptionHandling().accessDeniedPage("/access-denied")

                // Session
                .and().sessionManagement()
                .invalidSessionUrl("/login")
                .sessionFixation().changeSessionId()
                .maximumSessions(6)
                .expiredUrl("/login")
                .maxSessionsPreventsLogin(true);

        http.headers()
                .addHeaderWriter(new XFrameOptionsHeaderWriter(
                        XFrameOptionsHeaderWriter.XFrameOptionsMode.SAMEORIGIN
                ));
    }

    @Bean
    public BCryptPasswordEncoder passwordEncoder() {
        BCryptPasswordEncoder bCryptPasswordEncoder = new BCryptPasswordEncoder();
        return bCryptPasswordEncoder;
    }
/*    @Bean
    public ViewResolver internalResourceViewResolver() {
        InternalResourceViewResolver bean = new InternalResourceViewResolver();
        bean.setPrefix("/resources/**");
        bean.setSuffix(".html");
        return bean;
    }*/

}
