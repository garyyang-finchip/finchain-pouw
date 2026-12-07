#!/usr/bin/env bash
# Build the signer out/pqsign from tools/pqsign/pqsign.c and the C reference implementation under
# third_party/ethfalcon/falcon/nistfalcon, with the upstream flags (-W -Wall -O2
# -DALGNAME=falcon512int) and ETHFALCON defined: the build of nist.c that signs with the Keccak
# hash-to-point. Needs a C compiler (cc); the result is out/pqsign, under the build directory this
# repository never commits.
set -euo pipefail
here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
src="$here/../../third_party/ethfalcon/falcon/nistfalcon/src"
CC="${CC:-cc}"
files=(codec.c common.c fft.c fpr.c keygen.c rng.c shake.c sign.c vrfy.c keccak_prng.c keccak256.c randombytes_os.c nist.c)
args=()
for f in "${files[@]}"; do args+=("$src/$f"); done
out="$here/../../out"
mkdir -p "$out"
"$CC" -W -Wall -O2 -DALGNAME=falcon512int -DETHFALCON -I "$src" -o "$out/pqsign" "$here/pqsign.c" "${args[@]}" -lm
echo "built $(cd "$out" && pwd)/pqsign"
