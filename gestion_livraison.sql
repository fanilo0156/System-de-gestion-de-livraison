-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Hôte : 127.0.0.1:3306
-- Généré le : dim. 10 mai 2026 à 21:08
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
) ENGINE=MyISAM AUTO_INCREMENT=88 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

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
(50, 70, 2, 3),
(51, 71, 6, 3),
(52, 71, 9, 1),
(53, 72, 1, 6),
(54, 72, 2, 1),
(55, 73, 9, 1),
(56, 74, 5, 1),
(57, 75, 7, 3),
(58, 75, 8, 1),
(59, 76, 8, 1),
(60, 77, 6, 1),
(61, 77, 5, 1),
(62, 78, 5, 1),
(63, 79, 5, 1),
(64, 80, 9, 1),
(65, 81, 9, 1),
(66, 82, 8, 1),
(67, 83, 4, 5),
(68, 83, 1, 1),
(69, 84, 9, 1),
(70, 85, 5, 1),
(71, 86, 3, 1),
(72, 87, 7, 1),
(73, 88, 8, 1),
(74, 89, 4, 5),
(75, 90, 3, 3),
(76, 91, 5, 1),
(77, 92, 10, 1),
(78, 92, 5, 1),
(79, 93, 2, 19),
(80, 93, 5, 38),
(81, 94, 2, 605),
(82, 95, 5, 1915),
(83, 96, 1, 3),
(84, 97, 6, 1),
(85, 97, 8, 1),
(86, 97, 6, 1),
(87, 98, 2, 1);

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
) ENGINE=MyISAM AUTO_INCREMENT=99 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Déchargement des données de la table `livraison`
--

INSERT INTO `livraison` (`idlivraison`, `destination`, `poids`, `priorite`, `typeVehicule`, `statut`, `dateCreation`, `dateHeureLivraison`, `idAdmin`, `idLivreur`, `score`, `datePrevueLivraison`, `nomLivraison`, `description`) VALUES
(90, 'Tamatave', 30, 5, 'Moto', 'livre', '2026-05-09 20:41:49', '2026-05-10 20:09:58', 19, 20, 540, '2026-05-10 20:41:00', 'Livraison A', 'ilaina maika'),
(91, 'Talatamaty', 1, 4, 'Moto', 'livre', '2026-05-09 20:42:38', '2026-05-10 20:10:20', 19, 21, 430, '2026-05-11 20:42:00', 'Livraison B', NULL),
(92, 'Ivato', 11, 1, 'Moto', 'livre', '2026-05-09 20:45:10', '2026-05-10 20:10:41', 19, 22, 110, '2026-05-23 20:44:00', 'Livraison C', NULL),
(93, 'c', 47.5, 3, 'Voiture', 'livre', '2026-05-09 21:14:16', '2026-05-10 20:10:57', 19, 23, 310, '2026-05-16 21:13:00', 'voiture', NULL),
(94, 'Camionnette', 302.5, 3, 'Camionnette', 'livre', '2026-05-09 21:18:27', '2026-05-10 20:11:29', 19, 25, 310, '2026-06-07 21:18:00', 'Camionnette', NULL),
(95, 'r', 1915, 3, 'Hors gabarit', 'livre', '2026-05-09 21:20:07', '2026-05-10 20:11:14', 19, 24, 310, '2026-05-24 21:19:00', 'hors', NULL),
(96, 'Atalatamaty', 7.5, 5, 'Moto', 'livre', '2026-05-10 20:13:18', '2026-05-10 20:18:13', 19, 21, 550, '2026-05-10 20:12:00', 'livraison 1', 'Mora vaky'),
(97, 'qdq', 30, 4, 'Moto', 'en_cours', '2026-05-10 20:14:03', '0000-00-00 00:00:00', 19, 21, 440, '2026-05-11 20:13:00', 'qsdq', NULL),
(98, 'ee', 0.5, 2, 'Moto', 'en_attente', '2026-05-10 20:15:16', '0000-00-00 00:00:00', 19, 21, 210, '2026-05-20 20:15:00', 'livraison 3', NULL);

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
) ENGINE=MyISAM AUTO_INCREMENT=26 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Déchargement des données de la table `utilisateur`
--

INSERT INTO `utilisateur` (`idutilisateur`, `nom`, `prenom`, `email`, `motdepasse`, `role`, `disponible`) VALUES
(19, 'fita', 'fi', 'fita@gmail.com', '$2b$10$8JKxG/wph1nFYYFn6AaXeePUhpYBwGgxy88iUKF/PXMMjXxU/Ocny', 'admin', 1),
(20, 'qq', 'q', 'qq@gmail.com', '$2b$10$nkgvXLTql7sFXER06xEbjufLxcOcZnF0zkc5mP15Tr/4Cx0WckEFy', 'livreur', 1),
(21, 'aqsjw', 'djka', '1@gmail.com', '$2b$10$v4azEXDdeF6aJjPK8S2xaukThBDbbl.hApGM3OIERl/ZoAvuLywzO', 'livreur', 1),
(22, 'fa', 'fa', 'fa@gmail.com', '$2b$10$1Bg4mg8vPpWefXOtplPLzuFbc2VxNT8LxOpcZ.rWpuc6dGuwK0qWC', 'livreur', 1),
(23, 'dd', 'dd', '2@gmail.com', '$2b$10$1UwfTFLklyhcIx.UEI8CA.5l39TjGHsi3VRXwSHnt4Lfnv28nmiym', 'livreur', 1),
(24, 's', 's', '3@gmail.com', '$2b$10$mUMovYULNi24LNCwvHV9e.gUs3ONzhemv8q.G7GmqPLrhnlatytYa', 'livreur', 1),
(25, 'esx', 'd', '4@gmail.com', '$2b$10$hNVVe9/06MZaqrln9NuWKOjVh4dIAjR86LZDvLnNM/QEJWD0jg1jK', 'livreur', 1);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
