CREATE DATABASE gestion_materiel;
USE gestion_materiel;
-- Create Etablissements table
CREATE TABLE etablissements (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    nom VARCHAR(255) NOT NULL,
    adresse VARCHAR(255),
    telephone VARCHAR(255),
    email VARCHAR(255),
    logo VARCHAR(255),
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL
);

-- Create Fournisseurs table
CREATE TABLE fournisseurs (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    nom VARCHAR(255) NOT NULL,
    contact VARCHAR(255),
    email VARCHAR(255),
    telephone VARCHAR(255),
    adresse TEXT,
    ville VARCHAR(255),
    pays VARCHAR(255) DEFAULT 'Maroc',
    site_web VARCHAR(255),
    statut ENUM('actif', 'inactif') DEFAULT 'actif',
    notes TEXT,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL,
    deleted_at TIMESTAMP NULL
);

-- Create Categories table
CREATE TABLE categories (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    nom VARCHAR(255) NOT NULL,
    code VARCHAR(255) UNIQUE NOT NULL,
    icone VARCHAR(255),
    description TEXT,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL
);

-- Create Users table
CREATE TABLE users (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    email_verified_at TIMESTAMP NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('admin', 'technicien', 'utilisateur') DEFAULT 'utilisateur',
    telephone VARCHAR(255),
    avatar VARCHAR(255),
    etablissement_id BIGINT UNSIGNED,
    actif BOOLEAN DEFAULT TRUE,
    last_login_at TIMESTAMP NULL,
    remember_token VARCHAR(100),
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL,
    FOREIGN KEY (etablissement_id) REFERENCES etablissements(id) ON DELETE SET NULL
);

-- Create Salles table
CREATE TABLE salles (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    etablissement_id BIGINT UNSIGNED NOT NULL,
    nom VARCHAR(255) NOT NULL,
    code VARCHAR(255) UNIQUE NOT NULL,
    type VARCHAR(255) DEFAULT 'salle_de_classe',
    capacite INT DEFAULT 0,
    batiment VARCHAR(255),
    etage VARCHAR(255),
    statut ENUM('active', 'inactive', 'en_travaux') DEFAULT 'active',
    description TEXT,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL,
    deleted_at TIMESTAMP NULL,
    FOREIGN KEY (etablissement_id) REFERENCES etablissements(id) ON DELETE CASCADE
);

-- Create Materiels table
CREATE TABLE materiels (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    nom VARCHAR(255) NOT NULL,
    reference VARCHAR(255) UNIQUE NOT NULL,
    numero_serie VARCHAR(255),
    categorie_id BIGINT UNSIGNED NOT NULL,
    salle_id BIGINT UNSIGNED,
    fournisseur_id BIGINT UNSIGNED,
    etat ENUM('neuf', 'bon', 'moyen', 'mauvais', 'hors_service') DEFAULT 'bon',
    statut ENUM('disponible', 'affecte', 'en_reparation', 'retire') DEFAULT 'disponible',
    quantite INT DEFAULT 1,
    quantite_disponible INT DEFAULT 1,
    prix_achat DECIMAL(10, 2),
    date_achat DATE,
    date_garantie DATE,
    image VARCHAR(255),
    description TEXT,
    remarque TEXT,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL,
    deleted_at TIMESTAMP NULL,
    FOREIGN KEY (categorie_id) REFERENCES categories(id) ON DELETE RESTRICT,
    FOREIGN KEY (salle_id) REFERENCES salles(id) ON DELETE SET NULL,
    FOREIGN KEY (fournisseur_id) REFERENCES fournisseurs(id) ON DELETE SET NULL
);

-- Create Affectations table
CREATE TABLE affectations (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    materiel_id BIGINT UNSIGNED NOT NULL,
    salle_id BIGINT UNSIGNED,
    user_id BIGINT UNSIGNED NOT NULL,
    beneficiaire_id BIGINT UNSIGNED,
    quantite INT DEFAULT 1,
    date_affectation DATE NOT NULL,
    date_retour_prevue DATE,
    date_retour_effective DATE,
    statut ENUM('en_cours', 'retourne', 'en_retard') DEFAULT 'en_cours',
    motif TEXT,
    observations TEXT,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL,
    FOREIGN KEY (materiel_id) REFERENCES materiels(id) ON DELETE CASCADE,
    FOREIGN KEY (salle_id) REFERENCES salles(id) ON DELETE SET NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (beneficiaire_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Create Approvisionnements table
CREATE TABLE approvisionnements (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    reference VARCHAR(255) UNIQUE NOT NULL,
    fournisseur_id BIGINT UNSIGNED NOT NULL,
    user_id BIGINT UNSIGNED NOT NULL,
    date_commande DATE NOT NULL,
    date_livraison DATE,
    statut ENUM('en_attente', 'livre', 'partiel', 'annule') DEFAULT 'en_attente',
    montant_total DECIMAL(12, 2) DEFAULT 0,
    notes TEXT,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL,
    FOREIGN KEY (fournisseur_id) REFERENCES fournisseurs(id) ON DELETE RESTRICT,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Create Approvisionnement_Materiels table
CREATE TABLE approvisionnement_materiels (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    approvisionnement_id BIGINT UNSIGNED NOT NULL,
    materiel_id BIGINT UNSIGNED,
    designation VARCHAR(255) NOT NULL,
    quantite INT NOT NULL,
    prix_unitaire DECIMAL(10, 2) DEFAULT 0,
    total DECIMAL(10, 2) DEFAULT 0,
    FOREIGN KEY (approvisionnement_id) REFERENCES approvisionnements(id) ON DELETE CASCADE,
    FOREIGN KEY (materiel_id) REFERENCES materiels(id) ON DELETE SET NULL
);

-- Create Reservations table
CREATE TABLE reservations (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    materiel_id BIGINT UNSIGNED NOT NULL,
    user_id BIGINT UNSIGNED NOT NULL,
    salle_id BIGINT UNSIGNED,
    date_debut DATETIME NOT NULL,
    date_fin DATETIME NOT NULL,
    statut ENUM('en_attente', 'approuvee', 'refusee', 'annulee', 'terminee') DEFAULT 'en_attente',
    motif TEXT,
    commentaire_admin TEXT,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL,
    FOREIGN KEY (materiel_id) REFERENCES materiels(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (salle_id) REFERENCES salles(id) ON DELETE SET NULL
);

-- Create Historiques table
CREATE TABLE historiques (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT UNSIGNED,
    action VARCHAR(255) NOT NULL,
    entite_type VARCHAR(255) NOT NULL,
    entite_id BIGINT UNSIGNED NOT NULL,
    entite_nom VARCHAR(255) NOT NULL,
    anciennes_valeurs JSON,
    nouvelles_valeurs JSON,
    ip_address VARCHAR(255),
    description TEXT,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Create Notifications table
CREATE TABLE notifications (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT UNSIGNED NOT NULL,
    titre VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR(255) DEFAULT 'info',
    lien VARCHAR(255),
    lue BOOLEAN DEFAULT FALSE,
    lue_at TIMESTAMP NULL,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Create personal_access_tokens table
CREATE TABLE personal_access_tokens (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    tokenable_type VARCHAR(255) NOT NULL,
    tokenable_id BIGINT UNSIGNED NOT NULL,
    name VARCHAR(255) NOT NULL,
    token VARCHAR(64) UNIQUE NOT NULL,
    abilities TEXT,
    last_used_at TIMESTAMP NULL,
    expires_at TIMESTAMP NULL,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL,
    INDEX (tokenable_type, tokenable_id)
);