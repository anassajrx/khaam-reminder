#!/usr/bin/env bash
# Encrypt $OUT for the studio session only (RSA public key wraps a random AES key) and push it to its own branch.
set -eu
D=$1; OUT=$2; BR=desert-out-$GITHUB_RUN_ID; W=$(mktemp -d)
tar -C "$OUT" -cf - . | zstd -q -3 > $W/o.tar.zst
openssl rand -out $W/k 32
openssl enc -aes-256-cbc -pbkdf2 -salt -pass file:$W/k -in $W/o.tar.zst -out $W/out.bin
openssl pkeyutl -encrypt -pubin -inkey "$D/tools/out-key.pub.pem" -pkeyopt rsa_padding_mode:oaep -in $W/k -out $W/key.bin
rm -f $W/k $W/o.tar.zst; cd $W; split -b 90m -d out.bin out.bin.part; rm out.bin; ls -la
git init -q; git checkout -q -b $BR; git add .; git -c user.name=bot -c user.email=bot@users.noreply.github.com commit -qm out
git push -q "https://x-access-token:$GH_TOKEN@github.com/$GITHUB_REPOSITORY" $BR
echo "pushed $BR"
