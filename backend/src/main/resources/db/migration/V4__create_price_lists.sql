CREATE TABLE price_lists (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    status VARCHAR(20) NOT NULL,
    list_type VARCHAR(20) NOT NULL,
    list_name VARCHAR(200) NOT NULL,
    customer_id UUID,
    subcontractor_id UUID,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    archived_at TIMESTAMPTZ,
    CONSTRAINT fk_price_lists_customer
        FOREIGN KEY (customer_id) REFERENCES customers (id) ON DELETE RESTRICT,
    CONSTRAINT fk_price_lists_subcontractor
        FOREIGN KEY (subcontractor_id) REFERENCES subcontractors (id) ON DELETE RESTRICT,
    CONSTRAINT ck_price_lists_status
        CHECK (status IN ('ACTIVE', 'PASSIVE')),
    CONSTRAINT ck_price_lists_type
        CHECK (list_type IN ('GENERAL', 'SUPPLIER', 'CUSTOMER', 'INTERNAL')),
    CONSTRAINT ck_price_lists_dates
        CHECK (end_date >= start_date),
    CONSTRAINT ck_price_lists_owner
        CHECK (
            (list_type = 'CUSTOMER' AND customer_id IS NOT NULL AND subcontractor_id IS NULL)
            OR (list_type = 'SUPPLIER' AND subcontractor_id IS NOT NULL AND customer_id IS NULL)
            OR (list_type IN ('GENERAL', 'INTERNAL')
                AND customer_id IS NULL AND subcontractor_id IS NULL)
        )
);

CREATE INDEX ix_price_lists_active_status_dates
    ON price_lists (status, start_date, end_date)
    WHERE archived_at IS NULL;
CREATE INDEX ix_price_lists_customer
    ON price_lists (customer_id)
    WHERE customer_id IS NOT NULL;
CREATE INDEX ix_price_lists_subcontractor
    ON price_lists (subcontractor_id)
    WHERE subcontractor_id IS NOT NULL;

CREATE TABLE price_list_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    price_list_id UUID NOT NULL,
    sort_order INTEGER NOT NULL,
    amount NUMERIC(14,2) NOT NULL,
    currency VARCHAR(3) NOT NULL DEFAULT 'TRY',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT fk_price_list_items_price_list
        FOREIGN KEY (price_list_id) REFERENCES price_lists (id) ON DELETE CASCADE,
    CONSTRAINT uq_price_list_items_order
        UNIQUE (price_list_id, sort_order),
    CONSTRAINT ck_price_list_items_amount
        CHECK (amount >= 0),
    CONSTRAINT ck_price_list_items_currency
        CHECK (currency IN ('TRY', 'USD', 'EUR'))
);
