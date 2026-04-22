const mysql = require("mysql2");

const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "", 
  database: "gestion_livraison",
  port: 3306,

  timezone: "+03:00"
});

db.connect((err) => {
  if (err) {
    console.error(" Erreur connexion DB:", err.message);
    return;
  }
  console.log(" Connecté à MySQL");
});

module.exports = db;