CREATE TABLE operation_passengers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    operation_id UUID NOT NULL,
    sort_order INTEGER NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    phone VARCHAR(40),
    gender VARCHAR(20),
    nationality VARCHAR(100),
    identity_number VARCHAR(100),
    voucher_type VARCHAR(30),
    passenger_type VARCHAR(30),
    description TEXT,
    station_no VARCHAR(50),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT fk_operation_passengers_operation
        FOREIGN KEY (operation_id) REFERENCES operations (id) ON DELETE CASCADE,
    CONSTRAINT uq_operation_passengers_order
        UNIQUE (operation_id, sort_order)
);

CREATE TABLE operation_extra_services (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    operation_id UUID NOT NULL,
    sort_order INTEGER NOT NULL,
    service_name VARCHAR(200) NOT NULL,
    price NUMERIC(14,2),
    currency VARCHAR(3),
    supplier VARCHAR(200),
    cost_price NUMERIC(14,2),
    cost_currency VARCHAR(3),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT fk_operation_extra_services_operation
        FOREIGN KEY (operation_id) REFERENCES operations (id) ON DELETE CASCADE,
    CONSTRAINT uq_operation_extra_services_order
        UNIQUE (operation_id, sort_order),
    CONSTRAINT ck_operation_extra_services_price
        CHECK (price IS NULL OR price >= 0),
    CONSTRAINT ck_operation_extra_services_currency
        CHECK (currency IS NULL OR currency IN ('TRY', 'USD', 'EUR')),
    CONSTRAINT ck_operation_extra_services_cost_price
        CHECK (cost_price IS NULL OR cost_price >= 0),
    CONSTRAINT ck_operation_extra_services_cost_currency
        CHECK (cost_currency IS NULL OR cost_currency IN ('TRY', 'USD', 'EUR'))
);
