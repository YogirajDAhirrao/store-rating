CREATE DATABASE store_rating;

\c store_rating;

CREATE TYPE user_role AS ENUM ('admin', 'user', 'store_owner');

CREATE TABLE users (
    id          SERIAL PRIMARY KEY,
    name        VARCHAR(60) NOT NULL,
    email       VARCHAR(255) NOT NULL UNIQUE,
    password    VARCHAR(255) NOT NULL,
    address     VARCHAR(400) NOT NULL,
    role        user_role NOT NULL DEFAULT 'user',
    created_at  TIMESTAMP DEFAULT NOW()
);

CREATE TABLE stores (
    id          SERIAL PRIMARY KEY,
    name        VARCHAR(60) NOT NULL,
    email       VARCHAR(255) NOT NULL UNIQUE,
    address     VARCHAR(400) NOT NULL,
    owner_id    INT REFERENCES users(id) ON DELETE SET NULL,
    created_at  TIMESTAMP DEFAULT NOW()
);

CREATE TABLE ratings (
    id          SERIAL PRIMARY KEY,
    user_id     INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    store_id    INT NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
    rating      SMALLINT NOT NULL CHECK (rating >= 1 AND rating <= 5),
    created_at  TIMESTAMP DEFAULT NOW(),
    updated_at  TIMESTAMP DEFAULT NOW(),
    UNIQUE(user_id, store_id)
);

CREATE INDEX idx_ratings_store_id ON ratings(store_id);
CREATE INDEX idx_ratings_user_id ON ratings(user_id);
CREATE INDEX idx_stores_owner_id ON stores(owner_id);
CREATE INDEX idx_users_role ON users(role);

INSERT INTO users (name, email, password, address, role)
VALUES ('System Administrator User', 'admin@storerating.com', '$2b$10$placeholder', '123 Admin Street, Admin City', 'admin');
