CREATE TABLE IF NOT EXISTS speed_data (
    id SERIAL PRIMARY KEY,
    speed NUMERIC(6, 2) NOT NULL CHECK (speed >= 0 AND speed <= 240),
    timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_speed_data_timestamp ON speed_data (timestamp DESC);

CREATE OR REPLACE FUNCTION notify_speed_insert()
RETURNS TRIGGER AS $$
BEGIN
    PERFORM pg_notify(
        'speed_update',
        json_build_object(
            'id', NEW.id,
            'speed', NEW.speed,
            'timestamp', NEW.timestamp
        )::text
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER speed_insert_trigger
    AFTER INSERT ON speed_data
    FOR EACH ROW
    EXECUTE FUNCTION notify_speed_insert();
