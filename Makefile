.PHONY: check build frontend package test-integration
CARGO ?= cargo
PYTHON ?= python3
ID = orderdesk
CARGO_HOME ?= $(HOME)/.cargo
export RUSTFLAGS := $(RUSTFLAGS) --remap-path-prefix=$(CARGO_HOME)=/cargo --remap-path-prefix=$(CURDIR)=/src
check:
	$(CARGO) fmt --check
	$(CARGO) clippy --locked --all-targets -- -D warnings
	$(CARGO) clippy --locked --target wasm32-wasip2 --lib -- -D warnings
	$(CARGO) test --locked
frontend:
	npm run build
	node --check static/app.js
build: frontend
	$(CARGO) build --locked --release --target wasm32-wasip2
	cp $(or $(CARGO_TARGET_DIR),target)/wasm32-wasip2/release/$(ID).wasm wasm/$(ID).wasm
package: build
	$(PYTHON) dev/package.py
test-integration: package
	$(PYTHON) dev/host.py
