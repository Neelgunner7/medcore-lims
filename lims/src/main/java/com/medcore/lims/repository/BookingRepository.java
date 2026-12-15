package com.medcore.lims.repository;

import com.medcore.lims.entity.Booking;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface BookingRepository extends JpaRepository<Booking, Long> {
    List<Booking> findByPatientName(String patientName);
}