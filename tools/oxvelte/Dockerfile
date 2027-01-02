# syntax=docker/dockerfile:1

# Oxvelte is on no package registry: this builds the release's commit into one static program.
FROM rust:1.100.1-alpine AS build
# Over the source's own toolchain file, which also downloads a formatter and a linter.
ENV RUSTUP_TOOLCHAIN=$RUST_VERSION
RUN apk add --no-cache git musl-dev
WORKDIR /src
# v0.3.0
ARG COMMIT=e58907eb81b93b013dddb2eeacb961a41926a70e
RUN git init --quiet \
  && git fetch --quiet --depth 1 https://github.com/tolgaouz/oxvelte.git "$COMMIT" \
  && git checkout --quiet FETCH_HEAD
RUN cargo build --release --locked

FROM scratch
COPY --from=build /src/target/release/oxvelte /oxvelte
