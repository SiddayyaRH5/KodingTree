package com.kodingtree.website.repository;
import com.kodingtree.website.model.Course; import java.util.List; import java.util.Optional; import org.springframework.data.jpa.repository.JpaRepository;
public interface CourseRepository extends JpaRepository<Course,Long> {
 List<Course> findByActiveTrueOrderByIdAsc(); Optional<Course> findBySlugAndActiveTrue(String slug);
}
