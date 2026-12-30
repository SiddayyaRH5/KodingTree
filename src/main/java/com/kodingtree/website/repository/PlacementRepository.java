package com.kodingtree.website.repository;

import com.kodingtree.website.model.Placement;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PlacementRepository extends JpaRepository<Placement, Long> {
    List<Placement> findByActiveTrueOrderBySortOrderAscIdAsc();
    List<Placement> findByActiveTrueAndFeaturedTrueOrderBySortOrderAscIdAsc();
    List<Placement> findAllByOrderBySortOrderAscIdAsc();
}
