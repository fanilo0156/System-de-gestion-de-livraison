const jwt = require("jsonwebtoken");
const SECRET = "SECRET_KEY";

//  VERIFY TOKEN
const verifyToken = (req, res, next) => {
  const header = req.headers.authorization;

  if (!header) {
    return res.status(403).json({
      message: "Token requis",
    });
  }

  const token = header.split(" ")[1];

  try {
    const decoded = jwt.verify(token, SECRET);
    req.user = decoded; //  stock user
    next();
  } catch (error) {
    return res.status(401).json({
      message: "Token invalide",
    });
  }
};

//  CHECK ROLE (VERSION CORRECTE)
const checkRole = (role) => {
  return (req, res, next) => {
    const userRole = req.user.role; //  avy amin'ny token

    if (!userRole) {
      return res.status(403).json({
        message: "Accès refusé",
      });
    }

    //  ADMIN = accès rehetra
    if (userRole === "admin") {
      return next();
    }

    //  Vérification role
    if (userRole !== role) {
      return res.status(403).json({
        message: "Permission refusée",
      });
    }

    next();
  };
};

module.exports = {
  verifyToken,
  checkRole,
};