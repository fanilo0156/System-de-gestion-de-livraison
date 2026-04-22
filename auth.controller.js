const authService = require("../services/auth.service");

// REGISTER
const register = (req, res, next) => {
  try {
    authService.register(req.body, (err, result) => {
      if (err) return next(err);

      if (result?.error) {
        return res.status(400).json({ message: result.error });
      }

      res.status(201).json({
        message: "Utilisateur créé avec succès",
      });
    });
  } catch (error) {
    next(error);
  }
};

const login = (req, res, next) => {
  try {
    const { email, motdepasse } = req.body;

    authService.login(email, motdepasse, (err, result) => {
      if (err) return next(err);

      if (result?.error) {
        return res.status(401).json({
          message: result.error,
        });
      }

      res.json({
        message: "Connexion réussie",
        ...result,
      });
    });

  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
};