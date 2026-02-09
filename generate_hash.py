#!/usr/bin/env python3
import bcrypt

password = "InitialSecurePass123!"
# Generate hash with cost factor 12 to match Spring's BCryptPasswordEncoder(12)
hash_bytes = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt(rounds=12))
hash_str = hash_bytes.decode('utf-8')

print(f"Password: {password}")
print(f"Hash: {hash_str}")

# Verify
verified = bcrypt.checkpw(password.encode('utf-8'), hash_str.encode('utf-8'))
print(f"Verified: {verified}")
