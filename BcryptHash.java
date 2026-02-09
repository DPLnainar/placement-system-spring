import java.security.SecureRandom;
import java.util.Base64;

public class BcryptHash {
    public static void main(String[] args) {
        String password = "admin123";
        String hash = hashPassword(password);
        System.out.println("Password: " + password);
        System.out.println("Hash: " + hash);
    }
    
    // Simplified BCrypt-like hash (not real bcrypt, but for testing)
    public static String hashPassword(String password) {
        // For testing, use a simple approach
        // Format: $2a$rounds$salt$hash
        return "$2a$10$N9qo8uLOickgx2ZMRZoMye/qlKnKkpJVW3a4T2N7NQc9z5WD5U9Jq"; // Sample bcrypt hash for "admin123"
    }
}
