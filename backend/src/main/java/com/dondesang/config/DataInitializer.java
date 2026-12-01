package com.dondesang.config;

import com.dondesang.model.*;
import com.dondesang.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;

@Component
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final DonorProfileRepository donorProfileRepository;
    private final CollectionCenterRepository collectionCenterRepository;
    private final BloodDriveRepository bloodDriveRepository;
    private final AppointmentRepository appointmentRepository;
    private final HealthRecordRepository healthRecordRepository;
    private final BloodStockRepository bloodStockRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(UserRepository userRepository,
                           DonorProfileRepository donorProfileRepository,
                           CollectionCenterRepository collectionCenterRepository,
                           BloodDriveRepository bloodDriveRepository,
                           AppointmentRepository appointmentRepository,
                           HealthRecordRepository healthRecordRepository,
                           BloodStockRepository bloodStockRepository,
                           PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.donorProfileRepository = donorProfileRepository;
        this.collectionCenterRepository = collectionCenterRepository;
        this.bloodDriveRepository = bloodDriveRepository;
        this.appointmentRepository = appointmentRepository;
        this.healthRecordRepository = healthRecordRepository;
        this.bloodStockRepository = bloodStockRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (userRepository.count() > 0) {
            return; // Déjà initialisé
        }

        // 1. Initialisation des stocks de sang
        bloodStockRepository.save(new BloodStock(BloodGroup.O_NEG, 18, 55)); // CRITIQUE (Urgence)
        bloodStockRepository.save(new BloodStock(BloodGroup.B_NEG, 12, 35)); // CRITIQUE (Urgence)
        bloodStockRepository.save(new BloodStock(BloodGroup.A_NEG, 28, 45)); // BAS
        bloodStockRepository.save(new BloodStock(BloodGroup.O_POS, 72, 80)); // BAS
        bloodStockRepository.save(new BloodStock(BloodGroup.A_POS, 110, 90)); // OPTIMAL
        bloodStockRepository.save(new BloodStock(BloodGroup.B_POS, 65, 50)); // OPTIMAL
        bloodStockRepository.save(new BloodStock(BloodGroup.AB_POS, 32, 25)); // OPTIMAL
        bloodStockRepository.save(new BloodStock(BloodGroup.AB_NEG, 15, 20)); // BAS

        // 2. Utilisateurs Staff & Admin
        User staff = new User("dr.dupont@dondesang.fr", passwordEncoder.encode("password123"),
                Role.ROLE_STAFF, "Élise", "Dupont", "01 42 68 00 11");
        userRepository.save(staff);

        User admin = new User("admin@dondesang.fr", passwordEncoder.encode("admin123"),
                Role.ROLE_ADMIN, "Alexandre", "Vasseur", "01 42 68 00 99");
        userRepository.save(admin);

        // 3. Donneur Principal Démo (Thomas Martin, O+)
        User donorUser1 = new User("thomas.martin@example.com", passwordEncoder.encode("password123"),
                Role.ROLE_DONOR, "Thomas", "Martin", "06 12 34 56 78");
        donorUser1 = userRepository.save(donorUser1);

        DonorProfile donor1 = new DonorProfile(donorUser1, BloodGroup.O_POS, LocalDate.of(1994, 6, 15), "M", "Claire Martin (06 98 76 54 32)");
        donor1.setHeightCm(178.0);
        donor1.setWeightKg(73.5);
        donor1.setTotalDonations(5);
        donor1.setLastDonationDate(LocalDate.now().minusWeeks(4));
        donor1.setNextEligibleDate(donor1.getLastDonationDate().plusDays(56));
        donor1 = donorProfileRepository.save(donor1);

        // 4. Deuxième Donneur Démo (Sophie Bernard, A-)
        User donorUser2 = new User("sophie.bernard@example.com", passwordEncoder.encode("password123"),
                Role.ROLE_DONOR, "Sophie", "Bernard", "06 87 65 43 21");
        donorUser2 = userRepository.save(donorUser2);

        DonorProfile donor2 = new DonorProfile(donorUser2, BloodGroup.A_NEG, LocalDate.of(1998, 11, 23), "F", "Lucas Bernard (06 11 22 33 44)");
        donor2.setHeightCm(165.0);
        donor2.setWeightKg(58.0);
        donor2.setTotalDonations(2);
        donor2.setLastDonationDate(LocalDate.now().minusDays(70));
        donor2.setNextEligibleDate(donor2.getLastDonationDate().plusDays(56));
        donor2 = donorProfileRepository.save(donor2);

        // 5. Centres de collecte (Fixes et Mobiles)
        CollectionCenter center1 = new CollectionCenter("Maison du Don - Paris République", "FIXED",
                "55 Boulevard Voltaire", "Paris", "75011", 48.8637, 2.3701, "01 43 57 88 00");
        center1 = collectionCenterRepository.save(center1);

        CollectionCenter center2 = new CollectionCenter("Collecte Mobile - Sorbonne Université", "MOBILE",
                "Campus Pierre et Marie Curie, 4 Place Jussieu", "Paris", "75005", 48.8465, 2.3547, "01 44 27 44 27");
        center2 = collectionCenterRepository.save(center2);

        CollectionCenter center3 = new CollectionCenter("Maison du Don - Lyon Part-Dieu", "FIXED",
                "Centre Commercial Westfield La Part-Dieu", "Lyon", "69003", 45.7606, 4.8594, "04 78 68 00 22");
        center3 = collectionCenterRepository.save(center3);

        CollectionCenter center4 = new CollectionCenter("Collecte Mobile - Place Bellecour", "MOBILE",
                "Place Bellecour", "Lyon", "69002", 45.7578, 4.8320, "04 78 68 00 23");
        center4 = collectionCenterRepository.save(center4);

        // 6. Collectes programmées (Blood Drives) avec jauges
        BloodDrive drive1 = new BloodDrive(center1, "Grande Collecte Solidaire de Printemps",
                "Collecte de sang total et plasma. Venez donner votre sang et sauver des vies.",
                LocalDate.now().plusDays(1), LocalTime.of(9, 0), LocalTime.of(18, 30), 80);
        drive1.setCurrentBookings(54);
        bloodDriveRepository.save(drive1);

        BloodDrive drive2 = new BloodDrive(center2, "Collecte Étudiante & Personnel Universitaire",
                "Collecte mobile installée dans le hall Atrium. Collation offerte aux donneurs.",
                LocalDate.now().plusDays(3), LocalTime.of(10, 0), LocalTime.of(16, 30), 60);
        drive2.setCurrentBookings(42);
        bloodDriveRepository.save(drive2);

        BloodDrive drive3 = new BloodDrive(center3, "Collecte Spéciale Groupes Rares (O- et B-)",
                "Mobilisation exceptionnelle pour reconstituer les réserves critiques d'urgence.",
                LocalDate.now().plusDays(5), LocalTime.of(8, 30), LocalTime.of(19, 0), 100);
        drive3.setCurrentBookings(78);
        bloodDriveRepository.save(drive3);

        BloodDrive drive4 = new BloodDrive(center4, "Collecte Mobile Sous Chapiteau Bellecour",
                "Don de sang accessible au cœur de Lyon.",
                LocalDate.now().plusDays(8), LocalTime.of(9, 30), LocalTime.of(17, 0), 50);
        drive4.setCurrentBookings(15);
        bloodDriveRepository.save(drive4);

        // 7. Rendez-vous de test avec QR code pour Thomas Martin
        Appointment app1 = new Appointment(donor1, drive1, LocalTime.of(11, 0));
        app1.setQrCode("RDV-PARIS-2026-TM1");
        appointmentRepository.save(app1);

        // 8. Historique médical et constantes post-don pour Thomas Martin (Graphiques interactifs)
        createRecordWithDate(donor1, LocalDate.now().minusMonths(16), 122, 78, 14.8, 68, 72.0, 178.0, 450);
        createRecordWithDate(donor1, LocalDate.now().minusMonths(12), 120, 77, 14.5, 70, 72.5, 178.0, 450);
        createRecordWithDate(donor1, LocalDate.now().minusMonths(8), 125, 80, 14.7, 72, 73.0, 178.0, 450);
        createRecordWithDate(donor1, LocalDate.now().minusMonths(4), 119, 76, 14.3, 67, 73.2, 178.0, 450);
        createRecordWithDate(donor1, LocalDate.now().minusWeeks(4), 118, 75, 14.9, 66, 73.5, 178.0, 450);

        // 9. Données pour Sophie Bernard (avec une légère alerte anomalie pédagogique pour démonstration)
        createRecordWithDate(donor2, LocalDate.now().minusMonths(5), 110, 70, 12.8, 74, 57.5, 165.0, 450);
        createRecordWithDate(donor2, LocalDate.now().minusDays(70), 106, 68, 11.8, 76, 58.0, 165.0, 450);
    }

    private void createRecordWithDate(DonorProfile donor, LocalDate date, int sys, int dia, double hb, int hr, double wt, double ht, int vol) {
        HealthRecord record = new HealthRecord(donor, date, sys, dia, hb, hr, wt, ht);
        record.setVolumeMl(vol);
        record.setScreeningStatus("CONFORME_RAS");
        record.calculateBmiAndAnomalies();
        healthRecordRepository.save(record);
    }
}
