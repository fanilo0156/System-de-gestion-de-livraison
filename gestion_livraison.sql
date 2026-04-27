-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Hôte : 127.0.0.1:3306
-- Généré le : lun. 27 avr. 2026 à 05:46
-- Version du serveur : 9.1.0
-- Version de PHP : 8.3.14

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de données : `gestion_livraison`
--

-- --------------------------------------------------------

--
-- Structure de la table `ligne_livraison`
--

DROP TABLE IF EXISTS `ligne_livraison`;
CREATE TABLE IF NOT EXISTS `ligne_livraison` (
  `idLigne` int NOT NULL AUTO_INCREMENT,
  `idLivraison` int NOT NULL,
  `idProduit` int NOT NULL,
  `quantite` int NOT NULL DEFAULT '1',
  PRIMARY KEY (`idLigne`),
  KEY `idLivraison` (`idLivraison`),
  KEY `idProduit` (`idProduit`)
) ENGINE=MyISAM AUTO_INCREMENT=51 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Déchargement des données de la table `ligne_livraison`
--

INSERT INTO `ligne_livraison` (`idLigne`, `idLivraison`, `idProduit`, `quantite`) VALUES
(3, 39, 1, 2),
(4, 47, 1, 2),
(5, 39, 1, 2),
(6, 39, 2, 1),
(7, 48, 1, 2),
(8, 48, 2, 5),
(9, 49, 1, 2),
(10, 49, 2, 5),
(11, 50, 1, 2),
(12, 50, 2, 5),
(13, 51, 1, 2),
(14, 51, 2, 5),
(15, 52, 1, 2),
(16, 52, 2, 5),
(17, 53, 1, 2),
(18, 53, 2, 5),
(19, 54, 1, 2),
(20, 54, 2, 5),
(21, 55, 1, 2),
(22, 55, 2, 5),
(23, 56, 1, 2),
(24, 56, 2, 5),
(25, 57, 1, 2),
(26, 57, 2, 5),
(27, 58, 1, 5),
(28, 58, 2, 10),
(29, 59, 1, 2),
(30, 59, 2, 5),
(31, 60, 1, 2),
(32, 60, 3, 5),
(33, 61, 1, 2),
(34, 61, 3, 5),
(35, 62, 1, 2),
(36, 62, 3, 5),
(37, 63, 1, 2),
(38, 63, 3, 5),
(39, 64, 1, 2),
(40, 64, 3, 5),
(41, 65, 1, 2),
(42, 65, 3, 5),
(43, 66, 1, 2),
(44, 66, 3, 5),
(45, 67, 5, 1),
(46, 68, 5, 3),
(47, 69, 1, 2),
(48, 69, 2, 3),
(49, 70, 1, 2),
(50, 70, 2, 3);

-- --------------------------------------------------------

--
-- Structure de la table `livraison`
--

DROP TABLE IF EXISTS `livraison`;
CREATE TABLE IF NOT EXISTS `livraison` (
  `idlivraison` int NOT NULL AUTO_INCREMENT,
  `destination` varchar(255) NOT NULL,
  `poids` double DEFAULT NULL,
  `priorite` int DEFAULT NULL,
  `typeVehicule` varchar(50) DEFAULT NULL,
  `statut` enum('en_attente','en_cours','livre') DEFAULT NULL,
  `dateCreation` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `dateHeureLivraison` datetime NOT NULL,
  `idAdmin` int NOT NULL,
  `idLivreur` int NOT NULL,
  `score` int DEFAULT NULL,
  `datePrevueLivraison` datetime DEFAULT NULL,
  `nomLivraison` varchar(255) NOT NULL,
  `description` text,
  PRIMARY KEY (`idlivraison`),
  KEY `fk_admin` (`idAdmin`),
  KEY `fk_livreur` (`idLivreur`)
) ENGINE=MyISAM AUTO_INCREMENT=71 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Déchargement des données de la table `livraison`
--

INSERT INTO `livraison` (`idlivraison`, `destination`, `poids`, `priorite`, `typeVehicule`, `statut`, `dateCreation`, `dateHeureLivraison`, `idAdmin`, `idLivreur`, `score`, `datePrevueLivraison`, `nomLivraison`, `description`) VALUES
(54, 'Antananarivo', 0, 5, 'Moto', 'en_cours', '2026-04-18 16:23:20', '0000-00-00 00:00:00', 1, 8, 530, '2026-04-20 00:00:00', 'Commande 4', 'Livraison urgente'),
(55, 'Antananarivo', 0, 5, 'Moto', 'en_attente', '2026-04-18 16:25:25', '0000-00-00 00:00:00', 1, 0, 530, '2026-04-20 00:00:00', 'Commande 4', 'Livraison urgente'),
(56, 'Antananarivo', 0, 5, 'Moto', 'en_attente', '2026-04-18 16:33:27', '0000-00-00 00:00:00', 1, 0, 530, '2026-04-20 00:00:00', 'Commande 4', 'Livraison urgente'),
(57, 'Antananarivo', 0, 5, 'Moto', 'en_attente', '2026-04-18 19:29:49', '0000-00-00 00:00:00', 1, 0, 530, '2026-04-20 00:00:00', 'Commande 4', 'Livraison urgente'),
(58, 'Antananarivo', 0, 5, 'Moto', 'en_attente', '2026-04-18 19:31:36', '0000-00-00 00:00:00', 1, 0, 530, '2026-04-20 00:00:00', 'Commande 5', 'Livraison urgente'),
(59, 'Tana', 7.5, 5, 'Moto', 'en_attente', '2026-04-18 20:43:16', '0000-00-00 00:00:00', 1, 0, 530, '2026-04-20 00:00:00', 'Commande test', NULL),
(60, 'Tana', 55, 5, 'Voiture', 'en_attente', '2026-04-18 20:45:41', '0000-00-00 00:00:00', 1, 0, 530, '2026-04-20 00:00:00', 'Commande test', NULL),
(61, 'Tana', 55, 5, 'Voiture', 'en_attente', '2026-04-18 20:46:15', '0000-00-00 00:00:00', 1, 0, 530, '2026-04-20 00:00:00', 'Commande test', NULL),
(62, 'Tana', 55, 5, 'Voiture', 'en_attente', '2026-04-18 20:47:16', '0000-00-00 00:00:00', 1, 0, 530, '2026-04-20 00:00:00', 'Commande test', NULL),
(63, 'Tana', 55, 5, 'Voiture', 'en_attente', '2026-04-18 20:56:10', '0000-00-00 00:00:00', 1, 0, 530, '2026-04-20 00:00:00', 'Commande test', NULL),
(64, 'Tana', 55, 5, 'Voiture', 'en_attente', '2026-04-18 20:56:38', '0000-00-00 00:00:00', 1, 0, 530, '2026-04-20 00:00:00', 'Commande test', NULL),
(65, 'Tana', 55, 5, 'Voiture', 'livre', '2026-04-18 20:59:24', '2026-04-20 12:15:35', 1, 8, 530, '2026-04-20 00:00:00', 'Commande test', NULL),
(66, 'Tana', 55, 5, 'Voiture', 'livre', '2026-04-18 21:27:20', '2026-04-20 12:15:40', 1, 8, 530, '2026-04-20 00:00:00', 'Commande test', NULL),
(67, 'Tana', 1, 5, 'Moto', 'livre', '2026-04-18 21:28:30', '2026-04-20 12:15:44', 1, 8, 530, '2026-04-20 00:00:00', 'Commande test', NULL),
(68, 'Tana', 3, 5, 'Moto', 'livre', '2026-04-18 21:29:09', '2026-04-20 12:16:20', 1, 8, 530, '2026-04-20 00:00:00', 'Commande test', NULL),
(69, 'Tana', 6.5, 5, 'Moto', 'livre', '2026-04-19 20:24:02', '2026-04-20 12:16:26', 1, 8, 510, '2026-04-25 00:00:00', 'Commande A', NULL),
(70, 'Tana', 6.5, 5, 'Moto', 'livre', '2026-04-19 20:24:50', '2026-04-20 12:15:14', 1, 8, 510, '2026-04-25 00:00:00', 'Commande A', 'dsvjkq');

-- --------------------------------------------------------

--
-- Structure de la table `produit`
--

DROP TABLE IF EXISTS `produit`;
CREATE TABLE IF NOT EXISTS `produit` (
  `idProduit` int NOT NULL AUTO_INCREMENT,
  `nom` varchar(255) NOT NULL,
  `description` text,
  `poids` decimal(8,2) DEFAULT NULL,
  `createdAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`idProduit`)
) ENGINE=MyISAM AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Déchargement des données de la table `produit`
--

INSERT INTO `produit` (`idProduit`, `nom`, `description`, `poids`, `createdAt`) VALUES
(1, 'Ordinateur', 'Laptop HP', 2.50, '2026-04-18 09:58:55'),
(2, 'Téléphone', 'Samsung Galaxy', 0.50, '2026-04-18 09:58:55'),
(3, 'TV', 'Smart TV 55 pouces', 10.00, '2026-04-18 09:58:55'),
(4, 'TV', NULL, 10.00, '2026-04-18 11:03:26'),
(5, 'Téléphone', NULL, 1.00, '2026-04-18 11:03:26'),
(6, 'hjkk', NULL, 10.00, '2026-04-19 15:23:28'),
(7, 'hjkk', 'jlkdj', 10.00, '2026-04-19 15:30:29'),
(8, 'hjkk', 'jlkdj', 10.00, '2026-04-19 15:32:34'),
(9, 'Riz', NULL, 10.00, '2026-04-19 17:21:11'),
(10, 'Riz', 'hkh', 10.00, '2026-04-19 17:21:56'),
(11, 'Huile', NULL, 5.00, '2026-04-19 17:22:40');

-- --------------------------------------------------------

--
-- Structure de la table `utilisateur`
--

DROP TABLE IF EXISTS `utilisateur`;
CREATE TABLE IF NOT EXISTS `utilisateur` (
  `idutilisateur` int NOT NULL AUTO_INCREMENT,
  `nom` varchar(100) NOT NULL,
  `prenom` varchar(100) NOT NULL,
  `email` varchar(150) NOT NULL,
  `motdepasse` varchar(255) DEFAULT NULL,
  `role` enum('admin','livreur') NOT NULL,
  `disponible` tinyint(1) DEFAULT '1',
  PRIMARY KEY (`idutilisateur`),
  UNIQUE KEY `email` (`email`)
) ENGINE=MyISAM AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Déchargement des données de la table `utilisateur`
--

INSERT INTO `utilisateur` (`idutilisateur`, `nom`, `prenom`, `email`, `motdepasse`, `role`, `disponible`) VALUES
(1, 'Admin', 'fanilo', 'fanilo@gmail.com', '$2b$10$P.eQYbbYfiFhq3omv6P0uOgpOCby6roPQ/nFyVRCU4IF8B27InMvu', 'admin', 1),
(2, 'iiiiiii', 'ooooooooo', 'iiii@gmail.com', '$2b$10$oVeg08etK2sECE6cWPqms.eXnNRSlEb0jxbUSeRdCaKT5V1oQJ1rW', '', 1),
(3, 'bbbbb', 'aaaaaaa', 'ii@gmail.com', '$2b$10$mFJkSGi6IDKdhN5kkYyE8eEuEA4balJOAvNJWr45i9WCowHM1Ob3G', 'livreur', 0),
(4, 'sa', 'ro', 'sarobidy@gmail.com', '$2b$10$hxLfQU8bUtHMgpQ6KlWpS.g1IWuDKkE0Z0inPrJggBhwY7ZCGYN4C', 'admin', 1),
(5, 'nom', 'prenom', 'email@gmail.com', '$2b$10$rHEmgIPd4n6jj6uAyh62mu/.K06d/u.OoIjnSw6JuPP20RRMPzEIe', 'livreur', NULL),
(6, 'nom', 'prenom', 'nom@gmail.com', '$2b$10$XwjS/w1v2dG/bro.UXEQheAyibgI1q8wgFBZ9ycIlmK7/g7jn1aJ2', 'livreur', NULL),
(7, 'nom', 'prenom', 'prenom@gmail.com', '$2b$10$U8BJ9ouNf2TgLP0fX7yNyeAxBfMdX/ZPHe06NsJE6IT75mXdSADWm', 'livreur', NULL),
(8, 'nom', 'prenom', 'prenom1@gmail.com', '$2b$10$umqD/tqwLChlk7qnbttREuESBzz3ILPmQTqS0Fmv290AJ2gRHWVe6', 'livreur', 0),
(9, 'Rakoto', 'Malala', 'rakoto@gmail.com', '$2b$10$Ok7QP3aI6E3pdJw3h1vVa.pOza6gJqVd.Fp6SHsyRjB2HTfLf4kB6', 'livreur', 1),
(10, 'Rakoto', 'Malala', 'rakoto1@gmail.com', '$2b$10$xo6dTCmf/CqZDc9K0DwyG.yE9EAzt3.tVnmZsRmR2UUDTsgb4CDsm', 'livreur', 1),
(11, 'fanilo ', 'sarobidy', 'fanilo1@gmail.com', '$2b$10$7WWj5vmtBWLdzlhGaT0eduXjYgcurGXreQwH0.Uh01EPSu6ofXuIu', 'admin', 1);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
