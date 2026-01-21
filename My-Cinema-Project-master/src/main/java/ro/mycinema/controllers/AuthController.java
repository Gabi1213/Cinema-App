package ro.mycinema.controllers;

import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import ro.mycinema.dtos.LoginRequest;
import ro.mycinema.dtos.LoginResponse;
import ro.mycinema.dtos.RegisterRequest;
import ro.mycinema.dtos.RegisterResponse;
import ro.mycinema.entities.Person;
import ro.mycinema.entities.Role;
import ro.mycinema.entities.User;
import ro.mycinema.repositories.PersonRepository;
import ro.mycinema.repositories.RoleRepository;
import ro.mycinema.repositories.UserRepository;
import ro.mycinema.security.JwtUtil;

import javax.transaction.Transactional;
import java.util.Collections;

@RestController
@RequestMapping("/auth")
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final JwtUtil jwtUtil;
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PersonRepository personRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthController(AuthenticationManager authenticationManager,
                          JwtUtil jwtUtil,
                          UserRepository userRepository,
                          RoleRepository roleRepository, PersonRepository personRepository,
                          PasswordEncoder passwordEncoder) {
        this.authenticationManager = authenticationManager;
        this.jwtUtil = jwtUtil;
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.personRepository = personRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {
        try {
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(
                            request.getUsername(),
                            request.getPassword()
                    )
            );

            String token = jwtUtil.generateToken(
                    (org.springframework.security.core.userdetails.User) authentication.getPrincipal()
            );

            Long userId = userRepository.findByUsername(request.getUsername())
                    .map(User::getId)
                    .orElse(null);

            return ResponseEntity.ok(new LoginResponse(token, userId));
        } catch (BadCredentialsException ex) {
            return ResponseEntity.status(401).body("Invalid username or password");
        }
    }

    @PostMapping("/register")
    @Transactional
    public ResponseEntity<?> register(@RequestBody RegisterRequest request) {

        if (userRepository.existsByUsername(request.getUsername())) {
            return ResponseEntity.badRequest().body("Username already taken");
        }

        User user = new User();
        user.setUsername(request.getUsername());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setEmail(request.getEmail());

        Role defaultRole = roleRepository
                .findByName("ROLE_CUSTOMER")
                .orElseGet(() -> roleRepository.save(new Role("ROLE_CUSTOMER")));

        user.setRoles(Collections.singleton(defaultRole));

        User saved = userRepository.save(user);

        Person person = new Person();
        person.setEmail(request.getEmail());
        person.setUser(saved);
        person.setFullName("Guest User");

        personRepository.save(person);

        return ResponseEntity.ok(new RegisterResponse(saved.getId(), saved.getUsername(), saved.getEmail()));
    }
}
