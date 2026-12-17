package watched_code;

public class UserValidator {
    public boolean isValidEmail(String email) {
        return email != null && email.contains("@") && email.contains(".");
    }

    public boolean isValidUsername(String username) {
        return username != null && username.trim().length() >= 4;
    }
}
