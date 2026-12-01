package com.dondesang.service;

import com.dondesang.dto.DashboardStatsDto;
import com.dondesang.model.BloodDrive;
import com.dondesang.model.BloodStock;
import com.dondesang.model.DonorProfile;
import com.dondesang.model.HealthRecord;
import com.dondesang.repository.*;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.YearMonth;
import java.time.format.TextStyle;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

@Service
public class StatsService {

    private final DonorProfileRepository donorProfileRepository;
    private final BloodDriveRepository bloodDriveRepository;
    private final AppointmentRepository appointmentRepository;
    private final HealthRecordRepository healthRecordRepository;
    private final BloodStockRepository bloodStockRepository;

    public StatsService(DonorProfileRepository donorProfileRepository,
                        BloodDriveRepository bloodDriveRepository,
                        AppointmentRepository appointmentRepository,
                        HealthRecordRepository healthRecordRepository,
                        BloodStockRepository bloodStockRepository) {
        this.donorProfileRepository = donorProfileRepository;
        this.bloodDriveRepository = bloodDriveRepository;
        this.appointmentRepository = appointmentRepository;
        this.healthRecordRepository = healthRecordRepository;
        this.bloodStockRepository = bloodStockRepository;
    }

    public DashboardStatsDto getDashboardStats() {
        DashboardStatsDto dto = new DashboardStatsDto();

        List<DonorProfile> donors = donorProfileRepository.findAll();
        List<BloodDrive> drives = bloodDriveRepository.findAll();
        List<HealthRecord> records = healthRecordRepository.findAll();
        List<BloodStock> stocks = bloodStockRepository.findAll();

        dto.setTotalDonors(donors.size());
        dto.setTotalDrives(drives.size());
        dto.setTotalDonationsCompleted(records.size());
        dto.setBloodStocks(stocks);

        long urgentCount = stocks.stream().filter(BloodStock::getUrgentCallActive).count();
        dto.setActiveUrgentCallsCount((int) urgentCount);

        // Taux d'occupation moyen des collectes à venir
        int totalCapacity = drives.stream().mapToInt(BloodDrive::getMaxCapacity).sum();
        int totalBookings = drives.stream().mapToInt(BloodDrive::getCurrentBookings).sum();
        double fillRate = totalCapacity > 0
                ? Math.round(((double) totalBookings / totalCapacity) * 1000.0) / 10.0
                : 0.0;
        dto.setUrgentCallsConversionRate(fillRate);

        // Taux d'engagement des donneurs (% de donneurs avec 2+ dons enregistrés)
        long repeatDonors = donors.stream().filter(d -> d.getTotalDonations() != null && d.getTotalDonations() >= 2).count();
        double engagementRate = !donors.isEmpty()
                ? Math.round(((double) repeatDonors / donors.size()) * 1000.0) / 10.0
                : 0.0;
        dto.setDonorEngagementRate(engagementRate);

        // Dons complétés sur les 6 derniers mois (calcul réel depuis health_records)
        Map<String, Long> monthly = new LinkedHashMap<>();
        YearMonth currentMonth = YearMonth.from(LocalDate.now());
        for (int i = 5; i >= 0; i--) {
            YearMonth ym = currentMonth.minusMonths(i);
            String label = ym.getMonth().getDisplayName(TextStyle.SHORT, Locale.FRENCH);
            String capitalized = label.substring(0, 1).toUpperCase(Locale.FRENCH) + label.substring(1);
            long count = records.stream()
                    .filter(r -> r.getDonationDate() != null && YearMonth.from(r.getDonationDate()).equals(ym))
                    .count();
            monthly.put(capitalized, count);
        }
        dto.setDonationsByMonth(monthly);

        return dto;
    }

    public List<BloodStock> getAllStocks() {
        return bloodStockRepository.findAll();
    }

    @Transactional
    public BloodStock updateStock(Long stockId, Integer unitsAvailable, Integer safetyThreshold) {
        BloodStock stock = bloodStockRepository.findById(stockId)
                .orElseThrow(() -> new EntityNotFoundException("Stock introuvable"));
        if (unitsAvailable != null) {
            if (unitsAvailable < 0) {
                throw new IllegalArgumentException("Le nombre d'unités ne peut pas être négatif.");
            }
            stock.setUnitsAvailable(unitsAvailable);
        }
        if (safetyThreshold != null) {
            if (safetyThreshold < 1) {
                throw new IllegalArgumentException("Le seuil de sécurité doit être supérieur à 0.");
            }
            stock.setSafetyThreshold(safetyThreshold);
        }
        return bloodStockRepository.save(stock);
    }
}
