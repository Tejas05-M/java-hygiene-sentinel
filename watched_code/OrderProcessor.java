package watched_code;

public class OrderProcessor {
    public double calculateDiscount(double total, int discountPercent) {
        if (discountPercent < 0 || discountPercent > 100) {
            throw new IllegalArgumentException("Invalid discount percentage");
        }
        return total - (total * (discountPercent / 100.0));
    }

    public double calculateTax(double total, double taxRate) {
        if (taxRate < 0 || taxRate > 1) {
            throw new IllegalArgumentException("Invalid tax rate");
        }
        return total + (total * taxRate);
    }
}
