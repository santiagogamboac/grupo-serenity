-- Ficha del alojamiento para familias: habitaciones, camas, baños (0 = sin dato, no se muestra) y amenidades.
-- Amenidades: text[] con las claves de Catalogos.Amenidades (validadas en la aplicación, igual que los íconos);
-- son banderas sin atributos propios, así que una tabla hija solo añadiría joins.
ALTER TABLE alojamientos
    ADD COLUMN habitaciones INTEGER NOT NULL DEFAULT 0 CONSTRAINT ck_alojamientos_habitaciones CHECK (habitaciones >= 0),
    ADD COLUMN camas        INTEGER NOT NULL DEFAULT 0 CONSTRAINT ck_alojamientos_camas CHECK (camas >= 0),
    ADD COLUMN banos        INTEGER NOT NULL DEFAULT 0 CONSTRAINT ck_alojamientos_banos CHECK (banos >= 0),
    ADD COLUMN amenidades   TEXT[]  NOT NULL DEFAULT '{}';
