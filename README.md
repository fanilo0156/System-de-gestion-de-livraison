# System-de-gestion-de-livraison
transversal L2

Architecture de la code backend
backend-livraison/
│
├── node_modules/
├── package.json
├── package-lock.json
├── .env
├── .gitignore
│
├── src/
│   │
│   ├── app.js
│   ├── server.js
│   │
│   ├── config/
│   │   └── db.js
│   │
│   ├── controllers/
│   │   ├── livraison.controller.js
│   │   ├── auth.controller.js
│   │   └── user.controller.js
│   │
│   ├── routes/
│   │   ├── livraison.routes.js
│   │   ├── auth.routes.js
│   │   └── user.routes.js
│   │
│   ├── models/
│   │   ├── livraison.model.js
│   │   ├── utilisateur.model.js
│   │   ├── admin.model.js
│   │   └── livreur.model.js
│   │
│   ├── services/
│   │   ├── livraison.service.js
│   │   ├── priority.service.js
│   │   └── transport.service.js
│   │
│   ├── middlewares/
│   │   ├── error.middleware.js
│   │   ├── auth.middleware.js
│   │   └── validation.middleware.js
│   │
│   ├── utils/
│   │   ├── priorityQueue.js
│   │   └── helpers.js
│   │
│   ├── validators/
│   │   └── livraison.validator.js
│   │
│   └── tests/
│       └── livraison.test.js
