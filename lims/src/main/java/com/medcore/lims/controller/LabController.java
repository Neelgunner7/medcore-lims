package com.medcore.lims.controller;

import com.medcore.lims.entity.*;
import com.medcore.lims.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.HexFormat;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:5173")
public class LabController {

    @Autowired private UserRepository userRepo;
    @Autowired private LabTestRepository testRepo;
    @Autowired private BookingRepository bookingRepo;

    private String hashPassword(String raw) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            byte[] digest = md.digest(raw.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (Exception e) {
            throw new RuntimeException("Hashing error", e);
        }
    }

    // 1. New Patient Self-Registration
    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody User newUser) {
        if (newUser.getFullName() == null || newUser.getFullName().isBlank() ||
                newUser.getEmail() == null || newUser.getEmail().isBlank() ||
                newUser.getPassword() == null || newUser.getPassword().length() < 4) {
            return ResponseEntity.badRequest().body(Map.of("error", "Name, email, and a password (min 4 chars) are required."));
        }

        String cleanEmail = newUser.getEmail().trim().toLowerCase();
        if (userRepo.findByEmail(cleanEmail).isPresent()) {
            return ResponseEntity.badRequest().body(Map.of("error", "An account with this email already exists."));
        }

        newUser.setFullName(newUser.getFullName().trim());
        newUser.setEmail(cleanEmail);
        newUser.setPassword(hashPassword(newUser.getPassword()));
        newUser.setRole("PATIENT");

        return ResponseEntity.ok(userRepo.save(newUser));
    }

    // 2. Login Endpoint (Works for both demo accounts and newly registered patients)
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> creds) {
        String cleanEmail = creds.get("email").trim().toLowerCase();
        String hashed = hashPassword(creds.get("password"));

        return userRepo.findByEmailAndPassword(cleanEmail, hashed)
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElse(ResponseEntity.status(401).body(Map.of("error", "Invalid email or password.")));
    }

    // 3. Fetch Lab Tests
    @GetMapping("/tests")
    public List<LabTest> getAllTests() {
        return testRepo.findAll();
    }

    // 4. Add New Lab Test (Admin)
    @PostMapping("/tests")
    public LabTest addLabTest(@RequestBody LabTest newTest) {
        return testRepo.save(newTest);
    }

    // 5. Book a Test (Patient)
    @PostMapping("/bookings")
    public Booking createBooking(@RequestBody Map<String, Object> payload) {
        Long testId = Long.valueOf(payload.get("testId").toString());
        LabTest test = testRepo.findById(testId).orElseThrow();

        Booking booking = new Booking();
        booking.setPatientName(payload.get("patientName").toString());
        booking.setBookingDate(payload.get("bookingDate").toString());
        booking.setLabTest(test);
        booking.setStatus("PENDING");
        booking.setFlagStatus("PENDING");
        return bookingRepo.save(booking);
    }

    // 6. Fetch Bookings (Patients see only their own; Tech/Admin see all)
    @GetMapping("/bookings")
    public List<Booking> getAllBookings(@RequestParam(required = false) String patientName) {
        if (patientName != null && !patientName.isBlank()) {
            return bookingRepo.findByPatientName(patientName);
        }
        return bookingRepo.findAll();
    }

    // 7. Submit Result & Evaluate Range (Technician)
    @PutMapping("/bookings/{id}/result")
    public Booking submitResult(@PathVariable Long id, @RequestBody Map<String, Double> payload) {
        Booking booking = bookingRepo.findById(id).orElseThrow();
        Double val = payload.get("observedValue");
        LabTest test = booking.getLabTest();

        booking.setObservedValue(val);
        booking.setStatus("COMPLETED");

        if (val < test.getMinNormal() || val > test.getMaxNormal()) {
            booking.setFlagStatus("ABNORMAL");
        } else {
            booking.setFlagStatus("NORMAL");
        }

        return bookingRepo.save(booking);
    }
}