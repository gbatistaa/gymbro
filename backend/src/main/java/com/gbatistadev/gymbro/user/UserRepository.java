package com.gbatistadev.gymbro.user;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;
import java.util.UUID;

public interface UserRepository extends JpaRepository<User, UUID> {
	boolean existsByEmail(String email);

	boolean existsByEmailAndIdNot(String email, UUID id);

	Optional<User> findByEmail(String email);

	Optional<User> findByEmailIgnoreCase(String email);

	Optional<User> findByGoogleSubject(String googleSubject);

	boolean existsByUsernameIgnoreCase(String username);

	@Query("""
		SELECT u FROM User u
		WHERE lower(u.email) = lower(:identifier) OR lower(u.username) = lower(:identifier)
	""")
	Optional<User> findByIdentifier(@Param("identifier") String identifier);

	@Query("SELECT u.id AS id, u.name AS name, u.email AS email, u.username AS username, u.createdAt AS createdAt, u.timezone AS timezone FROM User u WHERE u.id = :id")
	Optional<UserSummaryProjection> findSummaryById(@Param("id") UUID id);
}
