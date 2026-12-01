package com.dondesang.service;

import com.dondesang.dto.AppointmentRequest;
import com.dondesang.dto.AppointmentResponse;
import com.dondesang.dto.CheckInRequest;
import com.dondesang.model.Appointment;
import com.dondesang.model.BloodDrive;
import com.dondesang.model.DonorProfile;
import com.dondesang.repository.AppointmentRepository;
import com.dondesang.repository.BloodDriveRepository;
import com.dondesang.repository.DonorProfileRepository;
import com.dondesang.security.SecurityUtils;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class AppointmentService {

    private final AppointmentRepository appointmentRepository;
    private final BloodDriveRepository bloodDriveRepository;
    private final DonorProfileRepository donorProfileRepository;
    private final SecurityUtils securityUtils;

    public AppointmentService(AppointmentRepository appointmentRepository,
                              BloodDriveRepository bloodDriveRepository,
                              DonorProfileRepository donorProfileRepository,
                              SecurityUtils securityUtils) {
        this.appointmentRepository = appointmentRepository;
        this.bloodDriveRepository = bloodDriveRepository;
        this.donorProfileRepository = donorProfileRepository;
        this.securityUtils = securityUtils;
    }

    @Transactional
    public AppointmentResponse bookAppointment(Long donorId, AppointmentRequest request) {
        DonorProfile donor = donorProfileRepository.findById(donorId)
                .orElseThrow(() -> new EntityNotFoundException("Donneur introuvable"));
        securityUtils.assertDonorAccessOrStaff(donor);

        BloodDrive drive = bloodDriveRepository.findById(request.getDriveId())
                .orElseThrow(() -> new EntityNotFoundException("Collecte introuvable"));

        if (drive.getDate().isBefore(LocalDate.now())) {
            throw new IllegalStateException("Impossible de réserver sur une collecte déjà passée.");
        }

        if (!drive.canBook()) {
            throw new IllegalStateException("Cette collecte est complète ou n'accepte plus d'inscriptions.");
        }

        if (donor.getNextEligibleDate() != null && drive.getDate().isBefore(donor.getNextEligibleDate())) {
            throw new IllegalStateException("Vous n'êtes pas encore éligible à cette date (prochain don autorisé le " + donor.getNextEligibleDate() + ").");
        }

        if (request.getSlotTime().isBefore(drive.getStartTime()) || request.getSlotTime().isAfter(drive.getEndTime())) {
            throw new IllegalArgumentException("L'horaire choisi est en dehors des heures d'ouverture de la collecte (" + drive.getStartTime() + " - " + drive.getEndTime() + ").");
        }

        if (appointmentRepository.existsByDonorAndDriveAndStatusNot(donor, drive, "CANCELLED")) {
            throw new IllegalStateException("Vous avez déjà une réservation confirmée pour cette collecte.");
        }

        Appointment appointment = new Appointment(donor, drive, request.getSlotTime());
        appointment = appointmentRepository.save(appointment);

        drive.incrementBooking();
        bloodDriveRepository.save(drive);

        return toResponse(appointment);
    }

    public List<AppointmentResponse> getAppointmentsByDonor(Long donorId) {
        DonorProfile donor = donorProfileRepository.findById(donorId)
                .orElseThrow(() -> new EntityNotFoundException("Donneur introuvable"));
        securityUtils.assertDonorAccessOrStaff(donor);
        return appointmentRepository.findByDonorOrderByDriveDateDescSlotTimeDesc(donor)
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public List<AppointmentResponse> getAppointmentsByDrive(Long driveId) {
        BloodDrive drive = bloodDriveRepository.findById(driveId)
                .orElseThrow(() -> new EntityNotFoundException("Collecte introuvable"));
        return appointmentRepository.findByDriveOrderBySlotTimeAsc(drive)
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public AppointmentResponse cancelAppointment(Long appointmentId) {
        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new EntityNotFoundException("Rendez-vous introuvable"));
        securityUtils.assertDonorAccessOrStaff(appointment.getDonor());

        if (!"CONFIRMED".equalsIgnoreCase(appointment.getStatus())) {
            throw new IllegalStateException("Seul un rendez-vous confirmé peut être annulé.");
        }

        appointment.setStatus("CANCELLED");
        appointment = appointmentRepository.save(appointment);

        BloodDrive drive = appointment.getDrive();
        drive.decrementBooking();
        bloodDriveRepository.save(drive);

        return toResponse(appointment);
    }

    @Transactional
    public AppointmentResponse checkIn(CheckInRequest request) {
        Appointment appointment;
        if (request.getQrCode() != null && !request.getQrCode().isBlank()) {
            String code = request.getQrCode().trim();
            appointment = appointmentRepository.findByQrCode(code).orElse(null);

            if (appointment == null) {
                DonorProfile donor = donorProfileRepository.findByQrCodeToken(code)
                        .or(() -> donorProfileRepository.findByDonorCardNumber(code))
                        .orElseThrow(() -> new EntityNotFoundException("QR Code de rendez-vous ou carte donneur non reconnu : " + code));

                appointment = appointmentRepository.findFirstByDonorAndStatusOrderByDriveDateAscSlotTimeAsc(donor, "CONFIRMED")
                        .orElseThrow(() -> new IllegalStateException("Aucun rendez-vous confirmé trouvé pour le donneur " + donor.getDonorCardNumber()));
            }
        } else if (request.getAppointmentId() != null) {
            appointment = appointmentRepository.findById(request.getAppointmentId())
                    .orElseThrow(() -> new EntityNotFoundException("Rendez-vous introuvable"));
        } else {
            throw new IllegalArgumentException("Veuillez fournir un QR code ou un identifiant de rendez-vous.");
        }

        if ("CANCELLED".equalsIgnoreCase(appointment.getStatus())) {
            throw new IllegalStateException("Ce rendez-vous a été annulé.");
        }
        if ("COMPLETED".equalsIgnoreCase(appointment.getStatus())) {
            throw new IllegalStateException("Ce rendez-vous a déjà été clôturé.");
        }
        if ("CHECKED_IN".equalsIgnoreCase(appointment.getStatus())) {
            throw new IllegalStateException("Ce donneur est déjà enregistré pour ce rendez-vous.");
        }

        appointment.setStatus("CHECKED_IN");
        appointment.setCheckedInAt(LocalDateTime.now());
        if (request.getNotes() != null) {
            appointment.setNotes(request.getNotes());
        }

        appointment = appointmentRepository.save(appointment);
        return toResponse(appointment);
    }

    public AppointmentResponse toResponse(Appointment app) {
        AppointmentResponse res = new AppointmentResponse();
        res.setId(app.getId());
        res.setDonorId(app.getDonor().getId());
        res.setDonorName(app.getDonor().getUser().getFirstName() + " " + app.getDonor().getUser().getLastName());
        res.setDonorBloodGroup(app.getDonor().getBloodGroup() != null ? app.getDonor().getBloodGroup().getLabel() : "Non déterminé");
        res.setDriveId(app.getDrive().getId());
        res.setDriveTitle(app.getDrive().getTitle());
        res.setCenterName(app.getDrive().getCenter().getName());
        res.setCenterAddress(app.getDrive().getCenter().getAddress());
        res.setCenterCity(app.getDrive().getCenter().getCity());
        res.setDriveDate(app.getDrive().getDate());
        res.setSlotTime(app.getSlotTime());
        res.setQrCode(app.getQrCode());
        res.setStatus(app.getStatus());
        return res;
    }
}
