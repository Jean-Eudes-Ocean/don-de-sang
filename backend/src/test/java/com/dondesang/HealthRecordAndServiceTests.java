package com.dondesang;

import com.dondesang.dto.AppointmentRequest;
import com.dondesang.dto.AppointmentResponse;
import com.dondesang.model.*;
import com.dondesang.repository.AppointmentRepository;
import com.dondesang.repository.BloodDriveRepository;
import com.dondesang.repository.DonorProfileRepository;
import com.dondesang.security.SecurityUtils;
import com.dondesang.service.AppointmentService;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import com.dondesang.security.UserDetailsImpl;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.Collections;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class HealthRecordAndServiceTests {

    @Mock
    private AppointmentRepository appointmentRepository;

    @Mock
    private BloodDriveRepository bloodDriveRepository;

    @Mock
    private DonorProfileRepository donorProfileRepository;

    @InjectMocks
    private AppointmentService appointmentService;

    @AfterEach
    void clearSecurity() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void healthRecordDetectsUnderweightAndTachycardia() {
        User user = new User("test@example.com", "pwd", Role.ROLE_DONOR, "Test", "User", "0600000000");
        DonorProfile donor = new DonorProfile(user, BloodGroup.O_POS, LocalDate.of(1995, 1, 1), "F", null);

        HealthRecord record = new HealthRecord(donor, LocalDate.now(), 120, 75, 13.0, 112, 47.5, 165.0);

        assertTrue(record.getAnomalyDetected());
        assertTrue(record.getAnomalyMessage().contains("50 kg"));
        assertTrue(record.getAnomalyMessage().contains("112 BPM"));
        assertEquals(17.4, record.getBmi());
    }

    @Test
    void healthRecordNormalConstantsHaveNoAnomaly() {
        User user = new User("ok@example.com", "pwd", Role.ROLE_DONOR, "Ok", "User", "0600000000");
        DonorProfile donor = new DonorProfile(user, BloodGroup.A_POS, LocalDate.of(1990, 5, 10), "M", null);

        HealthRecord record = new HealthRecord(donor, LocalDate.now(), 118, 76, 14.5, 68, 72.0, 178.0);

        assertFalse(record.getAnomalyDetected());
        assertEquals(22.7, record.getBmi());
    }

    @Test
    void securityUtilsBlocksCrossDonorIdorAccess() {
        SecurityUtils utils = new SecurityUtils();
        UserDetailsImpl principal = new UserDetailsImpl(10L, "donor10@example.com", "pwd",
                new SimpleGrantedAuthority("ROLE_DONOR"));
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(principal, null, principal.getAuthorities()));

        User otherUser = new User("other@example.com", "pwd", Role.ROLE_DONOR, "Other", "Donor", null);
        otherUser.setId(99L);
        DonorProfile otherDonor = new DonorProfile(otherUser, BloodGroup.O_NEG, null, "M", null);

        assertThrows(AccessDeniedException.class, () -> utils.assertDonorAccessOrStaff(otherDonor));
    }

    @Test
    void securityUtilsAllowsStaffAccess() {
        SecurityUtils utils = new SecurityUtils();
        UserDetailsImpl staffPrincipal = new UserDetailsImpl(2L, "staff@dondesang.fr", "pwd",
                new SimpleGrantedAuthority("ROLE_STAFF"));
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(staffPrincipal, null, staffPrincipal.getAuthorities()));

        User otherUser = new User("other@example.com", "pwd", Role.ROLE_DONOR, "Other", "Donor", null);
        otherUser.setId(99L);
        DonorProfile otherDonor = new DonorProfile(otherUser, BloodGroup.O_NEG, null, "M", null);

        assertDoesNotThrow(() -> utils.assertDonorAccessOrStaff(otherDonor));
    }

    @Test
    void bookAppointmentRejectsIneligibleDonorBefore56Days() {
        SecurityUtils securityUtils = new SecurityUtils();
        AppointmentService service = new AppointmentService(appointmentRepository, bloodDriveRepository, donorProfileRepository, securityUtils);

        User user = new User("d@example.com", "pwd", Role.ROLE_DONOR, "Jean", "Dupont", null);
        user.setId(1L);
        UserDetailsImpl principal = new UserDetailsImpl(1L, "d@example.com", "pwd",
                new SimpleGrantedAuthority("ROLE_DONOR"));
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(principal, null, principal.getAuthorities()));

        DonorProfile donor = new DonorProfile(user, BloodGroup.O_POS, null, "M", null);
        donor.setId(1L);
        donor.setNextEligibleDate(LocalDate.now().plusDays(20));

        CollectionCenter center = new CollectionCenter("Centre", "FIXED", "1 rue", "Paris", "75001", 48.8, 2.3, null);
        BloodDrive drive = new BloodDrive(center, "Collecte", "Desc", LocalDate.now().plusDays(5),
                LocalTime.of(9, 0), LocalTime.of(17, 0), 50);
        drive.setId(10L);

        when(donorProfileRepository.findById(1L)).thenReturn(Optional.of(donor));
        when(bloodDriveRepository.findById(10L)).thenReturn(Optional.of(drive));

        AppointmentRequest req = new AppointmentRequest();
        req.setDriveId(10L);
        req.setSlotTime(LocalTime.of(10, 0));

        assertThrows(IllegalStateException.class, () -> service.bookAppointment(1L, req));
    }

    @Test
    void cancelAppointmentDecrementsDriveBookings() {
        SecurityUtils securityUtils = new SecurityUtils();
        AppointmentService service = new AppointmentService(appointmentRepository, bloodDriveRepository, donorProfileRepository, securityUtils);

        User user = new User("d@example.com", "pwd", Role.ROLE_DONOR, "Jean", "Dupont", null);
        user.setId(1L);
        UserDetailsImpl principal = new UserDetailsImpl(1L, "d@example.com", "pwd",
                new SimpleGrantedAuthority("ROLE_DONOR"));
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(principal, null, principal.getAuthorities()));

        DonorProfile donor = new DonorProfile(user, BloodGroup.O_POS, null, "M", null);
        donor.setId(1L);

        CollectionCenter center = new CollectionCenter("Centre", "FIXED", "1 rue", "Paris", "75001", 48.8, 2.3, null);
        BloodDrive drive = new BloodDrive(center, "Collecte", "Desc", LocalDate.now().plusDays(5),
                LocalTime.of(9, 0), LocalTime.of(17, 0), 10);
        drive.setId(10L);
        drive.setCurrentBookings(10);
        drive.setStatus("FULL");

        Appointment app = new Appointment(donor, drive, LocalTime.of(10, 0));
        app.setId(55L);

        when(appointmentRepository.findById(55L)).thenReturn(Optional.of(app));
        when(appointmentRepository.save(any(Appointment.class))).thenAnswer(inv -> inv.getArgument(0));

        AppointmentResponse res = service.cancelAppointment(55L);

        assertEquals("CANCELLED", res.getStatus());
        assertEquals(9, drive.getCurrentBookings());
        assertEquals("OPEN", drive.getStatus());
        verify(bloodDriveRepository).save(drive);
    }
}
