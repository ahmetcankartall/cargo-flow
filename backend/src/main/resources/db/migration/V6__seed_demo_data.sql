INSERT INTO customers (
    id, name, code, phone, email, address, created_at, updated_at, archived_at
)
SELECT gen_random_uuid(), 'Demo Travel A', 'DEMO-CUST-001', '+900000000101',
       'customer-a@example.invalid', 'Demo address 1',
       CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL
WHERE ${demo_seed_enabled};

INSERT INTO customers (
    id, name, code, phone, email, address, created_at, updated_at, archived_at
)
SELECT gen_random_uuid(), 'Demo Travel B', 'DEMO-CUST-002', '+900000000102',
       'customer-b@example.invalid', 'Demo address 2',
       CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL
WHERE ${demo_seed_enabled};

INSERT INTO locations (
    id, code, name, city, district, address, type, latitude, longitude,
    created_at, updated_at, archived_at
)
SELECT gen_random_uuid(), 'DEMO-LOC-001', 'Demo Airport', 'Istanbul', 'Arnavutkoy',
       'Demo terminal address 1', 'AIRPORT', 41.261900, 28.741900,
       CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL
WHERE ${demo_seed_enabled};

INSERT INTO locations (
    id, code, name, city, district, address, type, latitude, longitude,
    created_at, updated_at, archived_at
)
SELECT gen_random_uuid(), 'DEMO-LOC-002', 'Demo Hotel', 'Istanbul', 'Fatih',
       'Demo hotel address 2', 'HOTEL', 41.008200, 28.978400,
       CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL
WHERE ${demo_seed_enabled};

INSERT INTO vehicles (
    id, plate, vehicle_type, group_name, brand, model, year, seat_count,
    created_at, updated_at, archived_at
)
SELECT gen_random_uuid(), '34 DEMO 01', 'Minivan', 'Demo Fleet', 'Toyota', 'Proace',
       2024, 8, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL
WHERE ${demo_seed_enabled};

INSERT INTO vehicles (
    id, plate, vehicle_type, group_name, brand, model, year, seat_count,
    created_at, updated_at, archived_at
)
SELECT gen_random_uuid(), '34 DEMO 02', 'Sedan', 'Demo Fleet', 'Skoda', 'Superb',
       2023, 4, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL
WHERE ${demo_seed_enabled};

INSERT INTO drivers (
    id, first_name, last_name, created_at, updated_at, archived_at
)
SELECT gen_random_uuid(), 'Demo Driver', 'One',
       CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL
WHERE ${demo_seed_enabled};

INSERT INTO drivers (
    id, first_name, last_name, created_at, updated_at, archived_at
)
SELECT gen_random_uuid(), 'Demo Driver', 'Two',
       CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL
WHERE ${demo_seed_enabled};

INSERT INTO subcontractors (
    id, name, phone, email, address, created_at, updated_at, archived_at
)
SELECT gen_random_uuid(), 'Demo Transfer Partner', '+900000000103',
       'partner@example.invalid', 'Demo partner address',
       CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL
WHERE ${demo_seed_enabled};
