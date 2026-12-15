---
title: Post-Quantum Cryptography and What Happens to HTTPS?
description: What quantum computers actually break in today's web stack, why AES and HMAC survive, and how to try the new ML-KEM and ML-DSA algorithms with OpenSSL.
date: 2026-12-15T12:00:00+03:00
tags:
  - security
  - cryptography
  - post-quantum
  - openssl
  - tls
  - hashing
author: Berk Akgün
---

Every few months the same headline shows up: **"Quantum computers will break encryption."**
Then people ask the obvious questions: What do we use today? Does everything break?
What about my hashes, HMAC, passwords, HTTPS?

Short answer: the sky is not falling evenly. Some algorithms die, some barely get a haircut,
and we already have replacements you can run in your terminal today.

## What we use today

Most of the secure web runs on TLS 1.3, and a typical HTTPS connection uses two different
kinds of cryptography:

| Job | Today's algorithm | Examples |
| --- | --- | --- |
| Key exchange | Elliptic-curve Diffie-Hellman (ECDHE) | X25519, P-256 |
| Authentication | Digital signatures | ECDSA, Ed25519, RSA-PSS |
| Bulk encryption | Symmetric cipher | AES-256-GCM, ChaCha20-Poly1305 |
| Hashing / MAC | Hash + keyed hash | SHA-256, HMAC-SHA256 |

That split matters because the quantum threat is **not the same** for each row.

## What quantum computers break: Shor's algorithm

A sufficiently large quantum computer running **Shor's algorithm** can solve the discrete
logarithm and integer factorization problems in polynomial time. Those are the hard problems
that RSA, Diffie-Hellman, ECDHE, ECDSA and Ed25519 rely on.

So this part breaks:

- RSA — key exchange and signatures
- Diffie-Hellman / ECDHE — the key exchange in every TLS handshake
- ECDSA / Ed25519 — the signatures on certificates and messages

In practice that means an attacker with a cryptographically relevant quantum computer could:

1. Record encrypted traffic today and decrypt it later once they have the machine —
   **"harvest now, decrypt later"**.
2. Forge certificate signatures or impersonate a server.

That is why migrations are starting now even though the machines do not exist yet.

## What survives (mostly): Grover's algorithm

**Grover's algorithm** speeds up brute-force search by a square root. For a symmetric key
of `n` bits, the effective quantum security drops to roughly `n / 2` bits:

| Algorithm | Classical security | Grover estimate | Verdict |
| --- | --- | --- | --- |
| AES-128 | 128-bit | ~64-bit | Too weak long-term |
| AES-256 | 256-bit | ~128-bit | Still safe |
| ChaCha20-Poly1305 | 256-bit key | ~128-bit | Still safe |
| SHA-256 (preimage) | 256-bit | ~128-bit | Still safe |
| HMAC-SHA256 | 256-bit | ~128-bit | Still safe |
| SHA-3 / SHA-512 | 256+/512-bit | 128+/256-bit | Still safe |

So the advice for symmetric crypto is boring: **use AES-256-GCM, ChaCha20-Poly1305,
SHA-256 and HMAC with 256-bit keys, and stop using 128-bit primitives where you have a choice.**

If you read [What is HMAC and why needed?](/posts/what-is-hmac-and-why-needed/),
the good news is that HMAC does not need to be replaced — its security depends on the
underlying hash and key size, not on RSA or elliptic curves. Just make sure you are not
using MD5 or SHA-1 in new code.

## The new algorithms: PQC

NIST standardized the first post-quantum algorithms:

| Standard | Algorithm | Purpose | Based on |
| --- | --- | --- | --- |
| FIPS 203 | ML-KEM (Kyber) | Key encapsulation / key exchange | Lattice LWE |
| FIPS 204 | ML-DSA (Dilithium) | Digital signatures | Lattice LWE |
| FIPS 205 | SLH-DSA (SPHINCS+) | Digital signatures | Hash-based |

These are **not** drop-in replacements with the same key sizes. They trade bigger keys and
signatures for security against Shor's algorithm. The web is handling that with **hybrids**:
combine a classical algorithm (X25519) with a post-quantum one (ML-KEM-768), so the
connection is safe if either one holds.

That hybrid is already deployed. Try it yourself:

```sh
openssl s_client -connect cloudflare.com:443 -tls1_3 -brief </dev/null
```

Output looks something like:

```text
CONNECTION ESTABLISHED
Protocol version: TLSv1.3
Ciphersuite: TLS_AES_256_GCM_SHA384
Peer certificate: CN=cloudflare.com
Hash used: SHA256
Signature type: ecdsa_secp256r1_sha256
Verification: OK
Negotiated TLS1.3 group: X25519MLKEM768
DONE
```

Notice the mismatch: the **key exchange is already post-quantum** (`X25519MLKEM768`),
while the certificate signature is still classical (`ecdsa_secp256r1_sha256`).
Key exchange gets upgraded first because of harvest-now-decrypt-later; signatures are
being migrated more slowly because server certificates with ML-DSA get much larger.

## Hands-on: ML-KEM with OpenSSL CLI

You need **OpenSSL 3.5 or newer** (these commands were tested on OpenSSL 4.1.1).
ML-KEM is a Key Encapsulation Mechanism: one side creates a public/private key pair,
the other side encapsulates a fresh shared secret with the public key, and the owner
decapsulates it with the private key.

```sh
# 1. Receiver generates an ML-KEM-768 key pair
openssl genpkey -algorithm ML-KEM-768 -out kem-priv.pem
openssl pkey -in kem-priv.pem -pubout -out kem-pub.pem

# 2. Sender encapsulates a random shared secret using the public key
openssl pkeyutl -encap -inkey kem-pub.pem -pubin \
  -secret secret.bin -out ciphertext.bin

# 3. Receiver decapsulates the ciphertext using the private key
openssl pkeyutl -decap -inkey kem-priv.pem \
  -in ciphertext.bin -secret secret2.bin

# 4. Both sides should now have the same 32-byte secret
cmp secret.bin secret2.bin && echo "shared secrets match"
```

For ML-KEM-768 you will see a **1088-byte ciphertext** and a **32-byte shared secret**.
That secret is then fed into a symmetric cipher like AES-256-GCM — which is why ML-KEM
solves key exchange but does not encrypt your message by itself.

## Hands-on: ML-DSA signatures with OpenSSL CLI

ML-DSA replaces ECDSA/Ed25519 for signatures, using the exact same workflow you already
know from `openssl dgst`:

```sh
# 1. Generate an ML-DSA-65 signing key and extract the public key
openssl genpkey -algorithm ML-DSA-65 -out dsa-priv.pem
openssl pkey -in dsa-priv.pem -pubout -out dsa-pub.pem

# 2. Sign a message
printf 'hello post-quantum world\n' > message.txt
openssl dgst -sign dsa-priv.pem -out signature.bin message.txt

# 3. Verify it
openssl dgst -verify dsa-pub.pem -signature signature.bin message.txt
# Verified OK
```

An ML-DSA-65 signature is around **3309 bytes**, compared to 64 bytes for Ed25519.
That overhead is the main reason certificates and protocols are adopting hybrids
and careful size budgets instead of flipping everything at once.

You can list everything your OpenSSL build supports:

```sh
openssl list -kem-algorithms
openssl list -signature-algorithms
```

## What should you do today?

1. **Keep AES-256-GCM / ChaCha20-Poly1305 and SHA-256/HMAC.** They are fine.
   Do not invent custom crypto or use XOR as encryption.
2. **Prefer TLS 1.3 and clients/servers that enable hybrid groups** like
   `X25519MLKEM768`. Modern OpenSSL, browsers and CDNs already negotiate it.
3. **Separate key exchange from signatures mentally.** Key exchange moves first because
   of harvest-now-decrypt-later; long-lived signing keys (certificates, code signing,
   firmware) need a migration plan too.
4. **Do not store secrets forever with RSA/ECC encryption.** If data must stay confidential
   for a decade, re-encrypt it with a symmetric key protected by a PQC-capable scheme.
5. **Watch the standards** — FIPS 203/204/205 and the hybrid TLS drafts. This is moving
   fast, but the direction is clear: hybrid key exchange now, PQC signatures next.

## Further material

- [NIST FIPS 203 — ML-KEM](https://csrc.nist.gov/pubs/fips/203/final)
- [NIST FIPS 204 — ML-DSA](https://csrc.nist.gov/pubs/fips/204/final)
- [NIST FIPS 205 — SLH-DSA](https://csrc.nist.gov/pubs/fips/205/final)
- [OpenSSL documentation](https://docs.openssl.org/)
- [What is HMAC and why needed?](/posts/what-is-hmac-and-why-needed/) — the symmetric side that survives quantum computers
