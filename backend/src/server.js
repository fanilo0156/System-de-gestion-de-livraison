const app = require("./app");

const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Serveur lancé sur http://0.0.0.0:${PORT}`);
  console.log(`API locale: http://localhost:${PORT}/api`);
});