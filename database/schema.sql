CREATE DATABASE IF NOT EXISTS cyberspot_db;
USE cyberspot_db;

CREATE TABLE IF NOT EXISTS members (
    member_id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE,
    hours_balance DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS stations (
    station_id INT AUTO_INCREMENT PRIMARY KEY,
    station_code VARCHAR(20) NOT NULL UNIQUE,
    station_type VARCHAR(50) NOT NULL,
    specs TEXT,
    hourly_rate DECIMAL(10, 2) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'Available'
);

CREATE TABLE IF NOT EXISTS installed_games (
    game_id INT AUTO_INCREMENT PRIMARY KEY,
    rawg_id INT NOT NULL UNIQUE,
    title VARCHAR(150) NOT NULL,
    genres VARCHAR(255),
    cover_image_url VARCHAR(500),
    released_date DATE,
    rating DECIMAL(3, 2) DEFAULT NULL,
    added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS sessions (
    session_id INT AUTO_INCREMENT PRIMARY KEY,
    member_id INT NOT NULL,
    station_id INT NOT NULL,
    start_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    end_time DATETIME DEFAULT NULL,
    hours_used DECIMAL(10, 2) DEFAULT 0.00,
    total_cost DECIMAL(10, 2) DEFAULT 0.00,
    status VARCHAR(20) NOT NULL DEFAULT 'Active',
    FOREIGN KEY (member_id) REFERENCES members(member_id) ON DELETE CASCADE,
    FOREIGN KEY (station_id) REFERENCES stations(station_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS topup_transactions (
    transaction_id INT AUTO_INCREMENT PRIMARY KEY,
    member_id INT NOT NULL,
    amount_php DECIMAL(10, 2) NOT NULL,
    hours_added DECIMAL(10, 2) NOT NULL,
    stripe_session_id VARCHAR(255) UNIQUE,
    status VARCHAR(20) NOT NULL DEFAULT 'Pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (member_id) REFERENCES members(member_id) ON DELETE CASCADE
);

-- Seed data
INSERT IGNORE INTO members (username, email, hours_balance) VALUES
('juan_gamer', 'juan@example.com', 5.00),
('maria_dev', 'maria@example.com', 2.50);

INSERT IGNORE INTO stations (station_code, station_type, specs, hourly_rate, status) VALUES
('PC-01', 'PC', 'Ryzen 7 5800X, RTX 4060, 32GB RAM, 165Hz', 35.00, 'Available'),
('PS5-01', 'PS5', 'PlayStation 5 Disc Ed., 4K 120Hz OLED, 2 DualSense', 80.00, 'Available'),
('DESK-01', 'Co-Working Desk', 'Ergonomic Chair, Dual 24" Monitors, Fiber Wi-Fi', 50.00, 'Available');


INSERT IGNORE INTO installed_games (rawg_id, title, genres, rating) VALUES  (3498, 'Grand Theft Auto V', 'Action, Adventure', 4.47),  (4291, 'Counter-Strike: Global Offensive', 'Shooter, Action', 3.57),  (393987, 'Valorant', 'Shooter, Tactical', 4.20),  (41494, 'Cyberpunk 2077', 'Action, RPG', 4.18),  (10213, 'Dota 2', 'Action, MOBA, Strategy', 3.06),  (23598, 'League of Legends', 'Action, MOBA, Strategy', 3.90),  (47137, 'Fortnite', 'Action, Shooter', 3.80),  (22509, 'Minecraft', 'Arcade, Simulation', 4.42),  (29028, 'Apex Legends', 'Action, Shooter', 3.67),  (3328, 'The Witcher 3: Wild Hunt', 'Action, RPG', 4.65),  (326243, 'Elden Ring', 'Action, RPG', 4.41),  (28, 'Red Dead Redemption 2', 'Action, Adventure', 4.59),  (1030, 'PUBG: Battlegrounds', 'Action, Shooter', 3.30),  (416145, 'Call of Duty: Warzone', 'Action, Shooter', 3.95);

INSERT IGNORE INTO members (username, email, password, hours_balance, role)
VALUES ('admin', 'admin@cyberspot.com', 'admin123', 0.00, 'admin');


