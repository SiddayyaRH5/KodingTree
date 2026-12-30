package com.kodingtree.website.repository;

import com.kodingtree.website.model.Trainer;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TrainerRepository extends JpaRepository<Trainer, Long> {
    List<Trainer> findByActiveTrueAndCategoryOrderBySortOrderAscIdAsc(String category);
    List<Trainer> findAllByOrderBySortOrderAscIdAsc();
}
