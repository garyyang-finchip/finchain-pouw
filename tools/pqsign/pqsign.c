/*
 * pqsign - keys and signatures of ETHFALCON-512 for the PQ-3 rehearsal (docs/pq3.md).
 *
 * ETHFALCON-512 is Falcon-512 with the hash-to-point of ZKNOX's ETHFALCON, a Keccak-256 counter
 * mode in place of SHAKE256; the verifier contract is third_party/ethfalcon's ZKNOX_ethfalcon.
 * This program is linked with the C reference implementation under
 * third_party/ethfalcon/falcon/nistfalcon/src, compiled with ETHFALCON defined: the build that
 * reproduces the upstream known-answer file test/ethfalcon512-KAT.rsp byte for byte. Keys and
 * signatures are in the NIST encodings:
 *
 *   public key   897 bytes: 0x09, then the 512 coefficients of h, 14 bits each
 *   signed msg   2 bytes of signature length (big-endian), the 40-byte salt, the message, then
 *                the signature: 0x29 and the compressed s2
 *
 *   pqsign keygen <secret-key-file>      make a key pair from the operating system's random source;
 *                                        write the secret key to the file (mode 0600; an existing
 *                                        file is refused) and the public key, in hex, to <file>.pub
 *   pqsign sign <secret-key-file> <hex>  sign the message given in hex; print the signed message in hex
 *   pqsign verify <public-key-hex> <signed-message-hex>
 *                                        exit 0 and print the message when the signature is valid
 *
 * The secret key never leaves its file: it is not printed, and it is read only by `sign`.
 */
#include <errno.h>
#include <fcntl.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <sys/stat.h>
#include <unistd.h>

#include "api.h"

static int die(const char *msg)
{
	fprintf(stderr, "pqsign: %s\n", msg);
	return 1;
}

static int hexval(int c)
{
	if (c >= '0' && c <= '9') return c - '0';
	if (c >= 'a' && c <= 'f') return c - 'a' + 10;
	if (c >= 'A' && c <= 'F') return c - 'A' + 10;
	return -1;
}

/* Decode hex, with or without 0x; returns the length, or -1. *out is malloc'ed. */
static long unhex(const char *s, unsigned char **out)
{
	size_t n, i;
	if (s[0] == '0' && (s[1] == 'x' || s[1] == 'X')) s += 2;
	n = strlen(s);
	if (n % 2 != 0) return -1;
	*out = malloc(n / 2 + 1);
	if (*out == NULL) return -1;
	for (i = 0; i < n / 2; i++) {
		int hi = hexval(s[2 * i]), lo = hexval(s[2 * i + 1]);
		if (hi < 0 || lo < 0) { free(*out); return -1; }
		(*out)[i] = (unsigned char)((hi << 4) | lo);
	}
	return (long)(n / 2);
}

static void puthex(FILE *f, const unsigned char *b, size_t n)
{
	size_t i;
	fputs("0x", f);
	for (i = 0; i < n; i++) fprintf(f, "%02x", b[i]);
	fputc('\n', f);
}

static int keygen(const char *path)
{
	unsigned char pk[CRYPTO_PUBLICKEYBYTES], sk[CRYPTO_SECRETKEYBYTES];
	char pubpath[4096];
	int fd;
	FILE *f;

	if (snprintf(pubpath, sizeof pubpath, "%s.pub", path) >= (int)sizeof pubpath) return die("path too long");
	if (crypto_sign_keypair(pk, sk) != 0) return die("key generation failed");
	fd = open(path, O_WRONLY | O_CREAT | O_EXCL, 0600);
	if (fd < 0) { memset(sk, 0, sizeof sk); return die(errno == EEXIST ? "the secret key file exists: nothing was written" : "cannot create the secret key file"); }
	if (write(fd, sk, sizeof sk) != (ssize_t)sizeof sk || close(fd) != 0) { memset(sk, 0, sizeof sk); return die("cannot write the secret key file"); }
	memset(sk, 0, sizeof sk);
	f = fopen(pubpath, "w");
	if (f == NULL) return die("cannot write the public key file");
	puthex(f, pk, sizeof pk);
	if (fclose(f) != 0) return die("cannot write the public key file");
	puthex(stdout, pk, sizeof pk);
	return 0;
}

static int sign(const char *path, const char *msghex)
{
	unsigned char sk[CRYPTO_SECRETKEYBYTES], *m, *sm;
	unsigned long long smlen;
	long mlen;
	int fd;
	struct stat st;

	mlen = unhex(msghex, &m);
	if (mlen < 0) return die("the message is not hex");
	fd = open(path, O_RDONLY);
	if (fd < 0) return die("cannot open the secret key file");
	if (fstat(fd, &st) != 0 || st.st_size != (off_t)sizeof sk || read(fd, sk, sizeof sk) != (ssize_t)sizeof sk) {
		close(fd);
		return die("the secret key file is not a Falcon-512 secret key");
	}
	close(fd);
	sm = malloc(2 + 40 + (size_t)mlen + CRYPTO_BYTES);
	if (sm == NULL) { memset(sk, 0, sizeof sk); return die("out of memory"); }
	if (crypto_sign(sm, &smlen, m, (unsigned long long)mlen, sk) != 0) { memset(sk, 0, sizeof sk); return die("signing failed"); }
	memset(sk, 0, sizeof sk);
	puthex(stdout, sm, (size_t)smlen);
	return 0;
}

static int verify(const char *pkhex, const char *smhex)
{
	unsigned char *pk, *sm, *m;
	unsigned long long mlen;
	long pklen, smlen;

	pklen = unhex(pkhex, &pk);
	smlen = unhex(smhex, &sm);
	if (pklen != CRYPTO_PUBLICKEYBYTES) return die("the public key is not 897 bytes of hex");
	if (smlen < 43) return die("the signed message is not hex");
	m = malloc((size_t)smlen);
	if (m == NULL) return die("out of memory");
	if (crypto_sign_open(m, &mlen, sm, (unsigned long long)smlen, pk) != 0) return die("invalid signature");
	puthex(stdout, m, (size_t)mlen);
	return 0;
}

int main(int argc, char **argv)
{
	if (argc == 3 && strcmp(argv[1], "keygen") == 0) return keygen(argv[2]);
	if (argc == 4 && strcmp(argv[1], "sign") == 0) return sign(argv[2], argv[3]);
	if (argc == 4 && strcmp(argv[1], "verify") == 0) return verify(argv[2], argv[3]);
	fprintf(stderr, "usage: pqsign keygen <secret-key-file>\n"
	                "       pqsign sign <secret-key-file> <message-hex>\n"
	                "       pqsign verify <public-key-hex> <signed-message-hex>\n");
	return 2;
}
