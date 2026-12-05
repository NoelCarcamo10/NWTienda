BEGIN;

ALTER TABLE public.carritos
    ALTER COLUMN id_cliente DROP NOT NULL,
    ALTER COLUMN fecha_creacion SET DEFAULT NOW(),
    ALTER COLUMN estado SET DEFAULT 'active',
    ADD COLUMN IF NOT EXISTS user_id INTEGER;

ALTER TABLE public.carritos
    DROP CONSTRAINT IF EXISTS fk_carritos_user;

ALTER TABLE public.carritos
    ADD CONSTRAINT fk_carritos_user
    FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;

CREATE INDEX IF NOT EXISTS idx_carritos_user_estado
    ON public.carritos(user_id, estado);

ALTER TABLE public.detalle_carrito
    DROP CONSTRAINT IF EXISTS detalle_carrito_id_carrito_fkey;

ALTER TABLE public.detalle_carrito
    ADD CONSTRAINT detalle_carrito_id_carrito_fkey
    FOREIGN KEY (id_carrito) REFERENCES public.carritos(id_carrito) ON DELETE CASCADE;

CREATE UNIQUE INDEX IF NOT EXISTS uq_detalle_carrito_carrito_producto
    ON public.detalle_carrito(id_carrito, id_producto);

COMMIT;
