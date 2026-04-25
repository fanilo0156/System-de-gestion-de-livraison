const utilisateurModel = require("../models/utilisateur.model");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const SECRET = "SECRET_KEY";

// REGISTER
const register = async (data, callback) => {
  try {
    // vérifier email unique
    utilisateurModel.findUserByEmail(data.email, async (err, user) => {
      if (err) return callback(err, null);

      if (user) {
        return callback(null, { error: "Email déjà utilisé" });
      }

      // hash password
      const hashedPassword = await bcrypt.hash(data.motdepasse, 10);

      const newUser = {
  nom: data.nom,
  prenom: data.prenom,
  email: data.email,
  motdepasse: hashedPassword,
  role: data.role || "livreur",
};

      utilisateurModel.createUser(newUser, callback);
    });

  } catch (error) {
    callback(error, null);
  }
};

// LOGIN
const login = (email, password, callback) => {
  utilisateurModel.findUserByEmail(email, async (err, user) => {
    if (err) return callback(err, null);

    if (!user) {
      return callback(null, { error: "Utilisateur introuvable" });
    }



    // comparer password
    const isMatch = await bcrypt.compare(password, user.motdepasse);

    if (!isMatch) {
      return callback(null, { error: "Mot de passe incorrect" });
    }

    // GENERER TOKEN
    const token = jwt.sign(
      {
        id: user.idutilisateur,
        role: user.role,
      },
      SECRET,
      { expiresIn: "1d" }
    );

    callback(null, {
      token: token,
      user: {
        id: user.idutilisateur,
        email: user.email,
        role: user.role,
      },
    });
  });
};

module.exports = {
  register,
  login,
};