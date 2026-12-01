package com.dondesang.model;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "health_records")
public class HealthRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "donor_id", nullable = false)
    private DonorProfile donor;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "appointment_id")
    private Appointment appointment;

    @Column(nullable = false)
    private LocalDate donationDate;

    // Métriques & Constantes
    @Column(nullable = false)
    private Integer systolicBp; // Tension systolique (mmHg) ex: 120

    @Column(nullable = false)
    private Integer diastolicBp; // Tension diastolique (mmHg) ex: 80

    @Column(nullable = false)
    private Double hemoglobin; // Taux d'hémoglobine (g/dL) ex: 14.5

    @Column(nullable = false)
    private Integer heartRate; // Fréquence cardiaque (BPM) ex: 72

    private Double weightKg; // Poids (kg)

    private Double heightCm; // Taille (cm)

    private Double bmi; // Indice de Masse Corporelle calculé (kg/m²)

    private Integer volumeMl = 450; // Volume prélevé (ml)

    // Bilan biologique de base (Dépistages obligatoires: Hépatites B/C, VIH 1/2, Syphilis, HTLV)
    @Column(nullable = false)
    private String screeningStatus = "CONFORME_RAS"; // "CONFORME_RAS" (Conforme / R.A.S.)

    // Alertes anomalies & recommandations médicales
    @Column(nullable = false)
    private Boolean anomalyDetected = false;

    @Column(length = 1000)
    private String anomalyMessage;

    private String staffNotes;

    public HealthRecord() {}

    public HealthRecord(DonorProfile donor, LocalDate donationDate, Integer systolicBp, Integer diastolicBp, Double hemoglobin, Integer heartRate, Double weightKg, Double heightCm) {
        this.donor = donor;
        this.donationDate = donationDate;
        this.systolicBp = systolicBp;
        this.diastolicBp = diastolicBp;
        this.hemoglobin = hemoglobin;
        this.heartRate = heartRate;
        this.weightKg = weightKg;
        this.heightCm = heightCm;
        calculateBmiAndAnomalies();
    }

    // Analyse médicale des constantes
    public void calculateBmiAndAnomalies() {
        if (weightKg != null && heightCm != null && heightCm > 0) {
            double heightM = heightCm / 100.0;
            this.bmi = Math.round((weightKg / (heightM * heightM)) * 10.0) / 10.0;
        }

        StringBuilder anomalies = new StringBuilder();
        boolean hasAnomaly = false;

        // Normes Hémoglobine (g/dL) : Minimum 12.0 pour les femmes, 13.0 pour les hommes
        if (hemoglobin != null) {
            if (donor != null && "F".equalsIgnoreCase(donor.getGender()) && hemoglobin < 12.0) {
                hasAnomaly = true;
                anomalies.append("Taux d'hémoglobine bas (").append(hemoglobin).append(" g/dL). Suspicion d'anémie modérée : privilégiez une alimentation riche en fer et consultez votre médecin traitant si la fatigue persiste. ");
            } else if (donor != null && "M".equalsIgnoreCase(donor.getGender()) && hemoglobin < 13.0) {
                hasAnomaly = true;
                anomalies.append("Taux d'hémoglobine inférieur à la norme masculine (").append(hemoglobin).append(" g/dL). Un apport en fer et un bilan de contrôle avec votre médecin sont recommandés. ");
            } else if (hemoglobin < 11.5) {
                hasAnomaly = true;
                anomalies.append("Taux d'hémoglobine bas (").append(hemoglobin).append(" g/dL). Repos recommandé et avis médical conseillé. ");
            }
        }

        // Tension artérielle : Normale < 130/85, limite 140/90
        if (systolicBp != null && systolicBp >= 140) {
            hasAnomaly = true;
            anomalies.append("Tension systolique élevée (").append(systolicBp).append(" mmHg). Surveillez votre repos et évitez les efforts intenses dans les prochaines 48h. ");
        } else if (diastolicBp != null && diastolicBp >= 90) {
            hasAnomaly = true;
            anomalies.append("Tension diastolique au-dessus du seuil recommandé (").append(diastolicBp).append(" mmHg). ");
        } else if (systolicBp != null && systolicBp < 95) {
            hasAnomaly = true;
            anomalies.append("Légère hypotension constatée (").append(systolicBp).append(" mmHg). Pensez à bien vous hydrater (eau, jus de fruits) et à vous reposer. ");
        }

        // Fréquence cardiaque au repos : norme 50 - 100 BPM
        if (heartRate != null && (heartRate < 50 || heartRate > 100)) {
            hasAnomaly = true;
            anomalies.append("Fréquence cardiaque hors plage habituelle au repos (").append(heartRate).append(" BPM). Un contrôle médical est recommandé. ");
        }

        // Poids minimal légal pour le don : 50 kg
        if (weightKg != null && weightKg < 50.0) {
            hasAnomaly = true;
            anomalies.append("Poids inférieur au seuil minimal légal de 50 kg (").append(weightKg).append(" kg). ");
        }

        this.anomalyDetected = hasAnomaly;
        this.anomalyMessage = hasAnomaly ? anomalies.toString().trim() : "Toutes les constantes médicales sont parfaitement conformes aux normes de sécurité.";
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public DonorProfile getDonor() {
        return donor;
    }

    public void setDonor(DonorProfile donor) {
        this.donor = donor;
    }

    public Appointment getAppointment() {
        return appointment;
    }

    public void setAppointment(Appointment appointment) {
        this.appointment = appointment;
    }

    public LocalDate getDonationDate() {
        return donationDate;
    }

    public void setDonationDate(LocalDate donationDate) {
        this.donationDate = donationDate;
    }

    public Integer getSystolicBp() {
        return systolicBp;
    }

    public void setSystolicBp(Integer systolicBp) {
        this.systolicBp = systolicBp;
    }

    public Integer getDiastolicBp() {
        return diastolicBp;
    }

    public void setDiastolicBp(Integer diastolicBp) {
        this.diastolicBp = diastolicBp;
    }

    public Double getHemoglobin() {
        return hemoglobin;
    }

    public void setHemoglobin(Double hemoglobin) {
        this.hemoglobin = hemoglobin;
    }

    public Integer getHeartRate() {
        return heartRate;
    }

    public void setHeartRate(Integer heartRate) {
        this.heartRate = heartRate;
    }

    public Double getWeightKg() {
        return weightKg;
    }

    public void setWeightKg(Double weightKg) {
        this.weightKg = weightKg;
    }

    public Double getHeightCm() {
        return heightCm;
    }

    public void setHeightCm(Double heightCm) {
        this.heightCm = heightCm;
    }

    public Double getBmi() {
        return bmi;
    }

    public void setBmi(Double bmi) {
        this.bmi = bmi;
    }

    public Integer getVolumeMl() {
        return volumeMl;
    }

    public void setVolumeMl(Integer volumeMl) {
        this.volumeMl = volumeMl;
    }

    public String getScreeningStatus() {
        return screeningStatus;
    }

    public void setScreeningStatus(String screeningStatus) {
        this.screeningStatus = screeningStatus;
    }

    public Boolean getAnomalyDetected() {
        return anomalyDetected;
    }

    public void setAnomalyDetected(Boolean anomalyDetected) {
        this.anomalyDetected = anomalyDetected;
    }

    public String getAnomalyMessage() {
        return anomalyMessage;
    }

    public void setAnomalyMessage(String anomalyMessage) {
        this.anomalyMessage = anomalyMessage;
    }

    public String getStaffNotes() {
        return staffNotes;
    }

    public void setStaffNotes(String staffNotes) {
        this.staffNotes = staffNotes;
    }
}
