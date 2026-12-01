package com.dondesang.service;

import com.dondesang.dto.HealthRecordRequest;
import com.dondesang.dto.HealthRecordResponse;
import com.dondesang.model.Appointment;
import com.dondesang.model.BloodStock;
import com.dondesang.model.DonorProfile;
import com.dondesang.model.HealthRecord;
import com.dondesang.repository.AppointmentRepository;
import com.dondesang.repository.BloodStockRepository;
import com.dondesang.repository.DonorProfileRepository;
import com.dondesang.repository.HealthRecordRepository;
import com.dondesang.security.SecurityUtils;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class HealthRecordService {

    private final HealthRecordRepository healthRecordRepository;
    private final DonorProfileRepository donorProfileRepository;
    private final AppointmentRepository appointmentRepository;
    private final BloodStockRepository bloodStockRepository;
    private final SecurityUtils securityUtils;

    public HealthRecordService(HealthRecordRepository healthRecordRepository,
                               DonorProfileRepository donorProfileRepository,
                               AppointmentRepository appointmentRepository,
                               BloodStockRepository bloodStockRepository,
                               SecurityUtils securityUtils) {
        this.healthRecordRepository = healthRecordRepository;
        this.donorProfileRepository = donorProfileRepository;
        this.appointmentRepository = appointmentRepository;
        this.bloodStockRepository = bloodStockRepository;
        this.securityUtils = securityUtils;
    }

    @Transactional
    public HealthRecordResponse createRecord(HealthRecordRequest request) {
        DonorProfile donor = donorProfileRepository.findById(request.getDonorId())
                .orElseThrow(() -> new EntityNotFoundException("Donneur introuvable"));

        HealthRecord record = new HealthRecord();
        record.setDonor(donor);
        record.setDonationDate(request.getDonationDate());
        record.setSystolicBp(request.getSystolicBp());
        record.setDiastolicBp(request.getDiastolicBp());
        record.setHemoglobin(request.getHemoglobin());
        record.setHeartRate(request.getHeartRate());
        record.setWeightKg(request.getWeightKg() != null ? request.getWeightKg() : donor.getWeightKg());
        record.setHeightCm(request.getHeightCm() != null ? request.getHeightCm() : donor.getHeightCm());
        record.setVolumeMl(request.getVolumeMl() != null ? request.getVolumeMl() : 450);
        record.setStaffNotes(request.getStaffNotes());

        String screening = (request.getScreeningStatus() != null && !request.getScreeningStatus().isBlank())
                ? request.getScreeningStatus().trim()
                : "CONFORME_RAS";
        record.setScreeningStatus(screening);

        // Calcul automatique de l'IMC et détection intelligente d'anomalies
        record.calculateBmiAndAnomalies();

        if (request.getAppointmentId() != null) {
            Appointment app = appointmentRepository.findById(request.getAppointmentId())
                    .orElseThrow(() -> new EntityNotFoundException("Rendez-vous introuvable"));
            if (!app.getDonor().getId().equals(donor.getId())) {
                throw new IllegalArgumentException("Ce rendez-vous n'appartient pas au donneur sélectionné.");
            }
            app.setStatus("COMPLETED");
            appointmentRepository.save(app);
            record.setAppointment(app);
        }

        // Mettre à jour l'historique du donneur & date du prochain don autorisé (+56 jours)
        donor.recordNewDonation(request.getDonationDate());
        if (request.getWeightKg() != null) donor.setWeightKg(request.getWeightKg());
        if (request.getHeightCm() != null) donor.setHeightCm(request.getHeightCm());
        donorProfileRepository.save(donor);

        // Incrémenter automatiquement le stock sanguin si le bilan sérologique est conforme
        if ("CONFORME_RAS".equalsIgnoreCase(screening) && donor.getBloodGroup() != null && record.getVolumeMl() > 0) {
            bloodStockRepository.findByBloodGroup(donor.getBloodGroup()).ifPresent(stock -> {
                stock.setUnitsAvailable(stock.getUnitsAvailable() + 1);
                bloodStockRepository.save(stock);
            });
        }

        record = healthRecordRepository.save(record);
        return toResponse(record);
    }

    public List<HealthRecordResponse> getDonorRecords(Long donorId, Integer years) {
        DonorProfile donor = donorProfileRepository.findById(donorId)
                .orElseThrow(() -> new EntityNotFoundException("Donneur introuvable"));
        securityUtils.assertDonorAccessOrStaff(donor);

        List<HealthRecord> records;
        if (years != null && years > 0) {
            LocalDate sinceDate = LocalDate.now().minusYears(years);
            records = healthRecordRepository.findByDonorSince(donor, sinceDate);
        } else {
            records = healthRecordRepository.findByDonorOrderByDonationDateAsc(donor);
        }

        return records.stream().map(this::toResponse).collect(Collectors.toList());
    }

    public HealthRecordResponse getLatestRecord(Long donorId) {
        DonorProfile donor = donorProfileRepository.findById(donorId)
                .orElseThrow(() -> new EntityNotFoundException("Donneur introuvable"));
        securityUtils.assertDonorAccessOrStaff(donor);
        return healthRecordRepository.findFirstByDonorOrderByDonationDateDesc(donor)
                .map(this::toResponse)
                .orElse(null);
    }

    public HealthRecordResponse toResponse(HealthRecord record) {
        HealthRecordResponse res = new HealthRecordResponse();
        res.setId(record.getId());
        res.setDonorId(record.getDonor().getId());
        res.setDonorName(record.getDonor().getUser().getFirstName() + " " + record.getDonor().getUser().getLastName());
        res.setBloodGroup(record.getDonor().getBloodGroup() != null ? record.getDonor().getBloodGroup().getLabel() : "Non déterminé");
        res.setDonationDate(record.getDonationDate());
        res.setSystolicBp(record.getSystolicBp());
        res.setDiastolicBp(record.getDiastolicBp());
        res.setHemoglobin(record.getHemoglobin());
        res.setHeartRate(record.getHeartRate());
        res.setWeightKg(record.getWeightKg());
        res.setHeightCm(record.getHeightCm());
        res.setBmi(record.getBmi());
        res.setVolumeMl(record.getVolumeMl());
        res.setScreeningStatus(record.getScreeningStatus());
        res.setAnomalyDetected(record.getAnomalyDetected());
        res.setAnomalyMessage(record.getAnomalyMessage());
        res.setStaffNotes(record.getStaffNotes());

        // Status tags
        if (record.getSystolicBp() < 120 && record.getDiastolicBp() < 80) {
            res.setBpStatus("OPTIMAL");
        } else if (record.getSystolicBp() <= 129 && record.getDiastolicBp() < 85) {
            res.setBpStatus("NORMAL");
        } else if (record.getSystolicBp() <= 139 || record.getDiastolicBp() <= 89) {
            res.setBpStatus("PREHYPERTENSION");
        } else {
            res.setBpStatus("HIGH");
        }

        if (record.getHemoglobin() < 12.0) {
            res.setHemoglobinStatus("LOW");
        } else if (record.getHemoglobin() > 17.5) {
            res.setHemoglobinStatus("HIGH");
        } else {
            res.setHemoglobinStatus("NORMAL");
        }

        if (record.getHeartRate() != null) {
            if (record.getHeartRate() < 50) {
                res.setHeartRateStatus("LOW");
            } else if (record.getHeartRate() > 100) {
                res.setHeartRateStatus("HIGH");
            } else {
                res.setHeartRateStatus("NORMAL");
            }
        }

        if (record.getWeightKg() != null) {
            res.setWeightStatus(record.getWeightKg() < 50.0 ? "UNDERWEIGHT" : "NORMAL");
        }

        return res;
    }
}
