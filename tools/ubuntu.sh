#!/bin/sh
# From coding-kit v0.5.0 (23f3b2c5), without its Go, pnpm and zip cases, which no tool here needs.
# Installs the tools of tools.tsv on Ubuntu (amd64 or arm64), each at its pinned release and
# checked against its pinned sha256 before anything is installed.
#
#   sh tools/ubuntu.sh            installs into /usr/local (run as root)
#   PREFIX="$HOME/.local" sh tools/ubuntu.sh
#
# It needs curl, tar and sha256sum, and installs nothing else.
set -eu

prefix="${PREFIX:-/usr/local}"
list="$(dirname "$0")/tools.tsv"

for need in curl tar sha256sum; do
	if ! command -v "$need" >/dev/null 2>&1; then
		echo "ubuntu.sh: $need is missing: install it first (apt-get install -y curl tar coreutils)" >&2
		exit 2
	fi
done

case "$(uname -m)" in
x86_64) arch=amd64 ;;
aarch64 | arm64) arch=arm64 ;;
*)
	echo "ubuntu.sh: unsupported architecture $(uname -m)" >&2
	exit 2
	;;
esac

work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
mkdir -p "$prefix/bin"

stamp_file="$prefix/.tools-sha256"
want_stamp="$(printf '%s\n' "$arch" | cat - "$list" | sha256sum | cut -d' ' -f1)"
if [ -f "$stamp_file" ] && [ "$(cat "$stamp_file")" = "$want_stamp" ] && [ -x "$prefix/bin/betterleaks" ]; then
	echo "ubuntu.sh: tools cache hit ($arch)"
	exit 0
fi

tab="$(printf '\t')"
installed=0

while IFS="$tab" read -r name version for_arch url sum member; do
	case "$name" in '' | '#'*) continue ;; esac
	[ "$for_arch" = "$arch" ] || continue

	file="$work/$name"
	curl --fail --silent --show-error --location \
		--connect-timeout 15 --max-time 120 \
		--retry 4 --retry-delay 2 --retry-all-errors \
		--output "$file" "$url"

	if ! echo "$sum  $file" | sha256sum --check --status; then
		echo "ubuntu.sh: $name $version: the download does not match its pinned sha256" >&2
		exit 1
	fi

	bin="$(basename "${member:-$name}")"
	case "$url" in
	*.tar.gz) tar -xzf "$file" -C "$work" "$member" && mv "$work/$member" "$work/$bin.new" ;;
	*) mv "$file" "$work/$bin.new" ;;
	esac
	install -m 0755 "$work/$bin.new" "$prefix/bin/$bin"

	echo "$name $version"
	installed=$((installed + 1))
done <"$list"

if [ "$installed" -eq 0 ]; then
	echo "ubuntu.sh: nothing in $list is for $arch" >&2
	exit 1
fi
printf '%s\n' "$want_stamp" >"$stamp_file"
