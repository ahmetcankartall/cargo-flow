CREATE TABLE operations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID NOT NULL,
    operation_type VARCHAR(100) NOT NULL,
    operation_name VARCHAR(200) NOT NULL,
    reference VARCHAR(100),
    operation_code VARCHAR(100),
    operation_group VARCHAR(100),
    start_date DATE NOT NULL,
    start_time TIME WITHOUT TIME ZONE NOT NULL,
    start_location_id UUID NOT NULL,
    stop TEXT,
    end_date DATE NOT NULL,
    end_time TIME WITHOUT TIME ZONE NOT NULL,
    end_location_id UUID NOT NULL,
    mode VARCHAR(20) NOT NULL,
    vehicle_id UUID,
    driver_id UUID,
    subcontractor_id UUID,
    subcontractor_price NUMERIC(14,2),
    subcontractor_currency VARCHAR(3),
    price NUMERIC(14,2),
    price_currency VARCHAR(3) NOT NULL DEFAULT 'TRY',
    payment_type VARCHAR(30),
    status VARCHAR(30) NOT NULL DEFAULT 'PLANNED',
    commission_price NUMERIC(14,2),
    commission_currency VARCHAR(3),
    commission_account_name VARCHAR(200),
    description TEXT,
    driver_note TEXT,
    meeting_point TEXT,
    flight_time TIME WITHOUT TIME ZONE,
    flight_code VARCHAR(30),
    flight_direction VARCHAR(20),
    flight_terminal VARCHAR(50),
    greeting_staff VARCHAR(200),
    guide_name VARCHAR(200),
    guide_phone VARCHAR(40),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ,

    CONSTRAINT fk_operations_customer
        FOREIGN KEY (customer_id) REFERENCES customers (id) ON DELETE RESTRICT,
    CONSTRAINT fk_operations_start_location
        FOREIGN KEY (start_location_id) REFERENCES locations (id) ON DELETE RESTRICT,
    CONSTRAINT fk_operations_end_location
        FOREIGN KEY (end_location_id) REFERENCES locations (id) ON DELETE RESTRICT,
    CONSTRAINT fk_operations_vehicle
        FOREIGN KEY (vehicle_id) REFERENCES vehicles (id) ON DELETE RESTRICT,
    CONSTRAINT fk_operations_driver
        FOREIGN KEY (driver_id) REFERENCES drivers (id) ON DELETE RESTRICT,
    CONSTRAINT fk_operations_subcontractor
        FOREIGN KEY (subcontractor_id) REFERENCES subcontractors (id) ON DELETE RESTRICT,
    CONSTRAINT ck_operations_mode
        CHECK (mode IN ('vehicle', 'subcontractor')),
    CONSTRAINT ck_operations_subcontractor_mode
        CHECK (
            (mode = 'subcontractor'
                AND vehicle_id IS NULL
                AND driver_id IS NULL
                AND subcontractor_id IS NOT NULL)
            OR
            (mode = 'vehicle' AND subcontractor_id IS NULL)
        ),
    CONSTRAINT ck_operations_schedule
        CHECK (
            start_date < end_date
            OR (start_date = end_date AND start_time <= end_time)
        ),
    CONSTRAINT ck_operations_subcontractor_price
        CHECK (subcontractor_price IS NULL OR subcontractor_price >= 0),
    CONSTRAINT ck_operations_subcontractor_currency
        CHECK (
            subcontractor_currency IS NULL
            OR subcontractor_currency IN ('TRY', 'USD', 'EUR')
        ),
    CONSTRAINT ck_operations_price
        CHECK (price IS NULL OR price >= 0),
    CONSTRAINT ck_operations_price_currency
        CHECK (price_currency IN ('TRY', 'USD', 'EUR')),
    CONSTRAINT ck_operations_payment_type
        CHECK (payment_type IS NULL OR payment_type IN ('CURRENT', 'CASH')),
    CONSTRAINT ck_operations_status
        CHECK (status IN (
            'REQUESTED', 'RESERVED', 'PLANNED', 'WAITING',
            'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'NO_SHOW'
        )),
    CONSTRAINT ck_operations_commission_price
        CHECK (commission_price IS NULL OR commission_price >= 0),
    CONSTRAINT ck_operations_commission_currency
        CHECK (
            commission_currency IS NULL
            OR commission_currency IN ('TRY', 'USD', 'EUR')
        ),
    CONSTRAINT ck_operations_flight_direction
        CHECK (flight_direction IS NULL OR flight_direction IN ('arrival', 'departure'))
);

CREATE INDEX ix_operations_customer_id ON operations (customer_id);
CREATE INDEX ix_operations_start_location_id ON operations (start_location_id);
CREATE INDEX ix_operations_end_location_id ON operations (end_location_id);
CREATE INDEX ix_operations_vehicle_id
    ON operations (vehicle_id)
    WHERE vehicle_id IS NOT NULL;
CREATE INDEX ix_operations_driver_id
    ON operations (driver_id)
    WHERE driver_id IS NOT NULL;
CREATE INDEX ix_operations_subcontractor_id
    ON operations (subcontractor_id)
    WHERE subcontractor_id IS NOT NULL;
CREATE INDEX ix_operations_active_status_start_date
    ON operations (status, start_date)
    WHERE deleted_at IS NULL;
CREATE INDEX ix_operations_active_customer_start_date
    ON operations (customer_id, start_date)
    WHERE deleted_at IS NULL;
