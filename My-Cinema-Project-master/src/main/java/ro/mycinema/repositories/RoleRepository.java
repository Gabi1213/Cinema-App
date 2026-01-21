package ro.mycinema.repositories;


import org.springframework.data.jpa.repository.JpaRepository;
import ro.mycinema.entities.Role;

import java.util.Optional;

public interface RoleRepository extends JpaRepository<Role, Long> {

    Optional<Role> findByName(String name);
}
