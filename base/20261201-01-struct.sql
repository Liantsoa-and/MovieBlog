
CREATE TABLE utilisateur (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    username VARCHAR(50) NOT NULL,
    email VARCHAR(150) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    photo_url TEXT,
    email_verifie BOOLEAN NOT NULL DEFAULT FALSE,
    notifications_activees BOOLEAN NOT NULL DEFAULT TRUE,
    date_creation TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE UNIQUE INDEX uq_utilisateur_username
ON utilisateur (LOWER(username));

CREATE UNIQUE INDEX uq_utilisateur_email
ON utilisateur (LOWER(email));


CREATE TABLE film (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    tmdb_id BIGINT UNIQUE,
    titre VARCHAR(255) NOT NULL,
    annee INTEGER,
    couverture_url TEXT,
    source VARCHAR(10) NOT NULL
        CHECK (source IN ('TMDB', 'MANUAL'))
);


CREATE TABLE experience (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    utilisateur_id BIGINT NOT NULL REFERENCES utilisateur(id),
    film_id BIGINT NOT NULL REFERENCES film(id),
    description TEXT NOT NULL,
    note SMALLINT NOT NULL CHECK (note BETWEEN 1 AND 5),
    image_url TEXT,
    date_publication TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    date_modification TIMESTAMP
);


CREATE TABLE abonnement (
    abonne_id BIGINT NOT NULL REFERENCES utilisateur(id),
    suivi_id BIGINT NOT NULL REFERENCES utilisateur(id),
    notifications_activees BOOLEAN NOT NULL DEFAULT TRUE,
    date_abonnement TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (abonne_id, suivi_id),
    CHECK (abonne_id <> suivi_id)
);


CREATE TABLE notification (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    destinataire_id BIGINT NOT NULL REFERENCES utilisateur(id),
    auteur_id BIGINT NOT NULL REFERENCES utilisateur(id),
    experience_id BIGINT NOT NULL REFERENCES experience(id),
    lue BOOLEAN NOT NULL DEFAULT FALSE,
    date_creation TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);


CREATE TABLE appareil (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    utilisateur_id BIGINT NOT NULL REFERENCES utilisateur(id),
    token_fcm TEXT NOT NULL UNIQUE,
    date_creation TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);


CREATE TABLE signalement (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    auteur_id BIGINT NOT NULL REFERENCES utilisateur(id),
    experience_id BIGINT REFERENCES experience(id),
    utilisateur_signale_id BIGINT REFERENCES utilisateur(id),
    motif TEXT NOT NULL,
    statut VARCHAR(20) NOT NULL DEFAULT 'EN_ATTENTE',
    date_creation TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CHECK (
        (experience_id IS NOT NULL AND utilisateur_signale_id IS NULL)
        OR
        (experience_id IS NULL AND utilisateur_signale_id IS NOT NULL)
    )
);
