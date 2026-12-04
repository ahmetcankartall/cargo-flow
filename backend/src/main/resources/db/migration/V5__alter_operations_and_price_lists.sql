ALTER TABLE operations
    ADD COLUMN invoice_status VARCHAR(30) NOT NULL DEFAULT 'NOT_INVOICED',
    ADD COLUMN invoice_amount NUMERIC(14,2),
    ADD COLUMN invoice_currency VARCHAR(3),
    ADD COLUMN applied_price_list_id UUID,
    ADD COLUMN subcontractor_vehicle_info VARCHAR(100);

ALTER TABLE operations
    ADD CONSTRAINT ck_operations_invoice_status
        CHECK (invoice_status IN ('NOT_INVOICED', 'INVOICED', 'PROFORMA')),
    ADD CONSTRAINT ck_operations_invoice_amount
        CHECK (invoice_amount IS NULL OR invoice_amount >= 0),
    ADD CONSTRAINT ck_operations_invoice_currency
        CHECK (invoice_currency IS NULL OR invoice_currency IN ('TRY', 'USD', 'EUR'));

ALTER TABLE operations
    DROP CONSTRAINT ck_operations_subcontractor_mode;

ALTER TABLE operations
    ADD CONSTRAINT ck_operations_subcontractor_mode
        CHECK (
            (mode = 'vehicle' AND subcontractor_id IS NULL)
            OR (mode = 'subcontractor' AND subcontractor_id IS NOT NULL)
        );

ALTER TABLE operations
    ADD CONSTRAINT fk_operations_applied_price_list
        FOREIGN KEY (applied_price_list_id)
        REFERENCES price_lists (id)
        ON DELETE SET NULL;

CREATE INDEX ix_operations_applied_price_list_id
    ON operations (applied_price_list_id)
    WHERE applied_price_list_id IS NOT NULL;
