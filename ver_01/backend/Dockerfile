FROM golang:1.22-alpine AS builder

RUN apk add --no-cache git ca-certificates

WORKDIR /app

# Copy only go.mod first — go.sum is generated fresh to avoid checksum mismatches
COPY go.mod ./

# Download deps and generate correct go.sum
RUN GONOSUMCHECK=* GONOSUMDB=* GOFLAGS=-mod=mod go mod download

COPY . .

RUN CGO_ENABLED=0 GOOS=linux GOARCH=amd64 \
    GONOSUMCHECK=* GONOSUMDB=* GOFLAGS=-mod=mod \
    go build -ldflags="-s -w" -o /lifeos-server ./cmd/server

FROM alpine:3.19
RUN apk add --no-cache ca-certificates tzdata

WORKDIR /app
COPY --from=builder /lifeos-server .

EXPOSE 8080
HEALTHCHECK --interval=10s --timeout=3s --start-period=15s --retries=3 \
    CMD wget -qO- http://localhost:8080/health || exit 1

CMD ["./lifeos-server"]
