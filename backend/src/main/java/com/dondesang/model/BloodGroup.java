package com.dondesang.model;

public enum BloodGroup {
    A_POS("A+"),
    A_NEG("A-"),
    B_POS("B+"),
    B_NEG("B-"),
    AB_POS("AB+"),
    AB_NEG("AB-"),
    O_POS("O+"),
    O_NEG("O-");

    private final String label;

    BloodGroup(String label) {
        this.label = label;
    }

    public String getLabel() {
        return label;
    }

    public static BloodGroup fromLabel(String label) {
        if (label == null) return null;
        for (BloodGroup bg : BloodGroup.values()) {
            if (bg.getLabel().equalsIgnoreCase(label.trim()) || bg.name().equalsIgnoreCase(label.trim())) {
                return bg;
            }
        }
        return null;
    }
}
