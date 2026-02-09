package com.placementos.domain.repository;

import com.placementos.domain.entity.Offer;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface OfferRepository extends JpaRepository<Offer, UUID> {

    Page<Offer> findByTenantIdAndStatusOrderByCreatedAtDesc(UUID tenantId,
            Offer.OfferStatus status,
            Pageable pageable);

    Page<Offer> findByStudentIdAndTenantIdOrderByCreatedAtDesc(UUID studentId,
            UUID tenantId,
            Pageable pageable);

    Page<Offer> findByJobIdAndTenantIdOrderByCreatedAtDesc(UUID jobId,
            UUID tenantId,
            Pageable pageable);

    List<Offer> findByStatusAndExpiryDateBeforeAndTenantId(Offer.OfferStatus status,
            LocalDateTime expiryDate,
            UUID tenantId);

    Optional<Offer> findByApplicationId(UUID applicationId);

    @Query("SELECT COUNT(o) FROM Offer o WHERE o.tenantId = ?1 AND o.status = 'ACCEPTED'")
    Long countAcceptedOffers(UUID tenantId);

    @Query("SELECT COUNT(DISTINCT o.student.id) FROM Offer o WHERE o.tenantId = ?1 AND o.status = 'ACCEPTED'")
    Long countUniquePlacedStudents(UUID tenantId);

    @Query("SELECT AVG(o.ctc) FROM Offer o WHERE o.tenantId = ?1 AND o.status = 'ACCEPTED'")
    Double getAverageCtc(UUID tenantId);

    @Query("SELECT MAX(o.ctc) FROM Offer o WHERE o.tenantId = ?1 AND o.status = 'ACCEPTED'")
    Double getHighestCtc(UUID tenantId);

    // Analytics count queries
    @Query("SELECT COUNT(o) FROM Offer o WHERE o.tenantId = :tenantId")
    Long countByTenantId(@Param("tenantId") UUID tenantId);

    @Query("SELECT COUNT(o) FROM Offer o WHERE o.tenantId = :tenantId AND o.status = :status")
    Long countByTenantIdAndStatus(@Param("tenantId") UUID tenantId, @Param("status") Offer.OfferStatus status);

    @Query("SELECT COUNT(o) FROM Offer o WHERE o.job.company.id = :companyId")
    Long countByCompanyId(@Param("companyId") UUID companyId);

    @Query("SELECT COUNT(o) FROM Offer o WHERE o.job.company.id = :companyId AND o.status = :status")
    Long countByCompanyIdAndStatus(@Param("companyId") UUID companyId, @Param("status") Offer.OfferStatus status);
}
