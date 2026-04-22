# Application Gestion des Factures

## Demarrage

1. Installer les dependances:

```bash
npm install
```

2. Lancer JSON Server:

```bash
npm run server
```

3. Lancer React:

```bash
npm start
```

## Correction Erreur Firebase auth/configuration-not-found

Si vous voyez cette erreur a la connexion, il faut activer Email/Password dans Firebase.

1. Ouvrir Firebase Console
2. Aller dans Authentication
3. Cliquer Sign-in method
4. Activer Email/Password
5. Verifier que le projet Firebase correspond bien aux cles dans [src/services/firebaseService.js](src/services/firebaseService.js)

## Comptes de test

- Admin: email contenant le mot admin
- User: tout autre email

Le role est derive de l email dans l application.
