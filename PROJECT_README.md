# Clean Architecture - Catalogue de Produits

Implémentation complète d'un système de gestion de catalogue de produits suivant les principes de Clean Architecture, avec tests unitaires et d'intégration.

## 📁 Structure du Projet

```
exercice-5/
├── src/
│   ├── domain/                    # Couche Domain (Core)
│   │   ├── entities/
│   │   │   └── Product.ts        # Entité Product avec règles métier
│   │   ├── ports/
│   │   │   ├── ProductRepository.ts      # Port (interface) Repository
│   │   │   └── ProductOutputPort.ts      # Port (interface) Output
│   │   └── usecases/
│   │       ├── CreateProductUseCase.ts
│   │       ├── GetProductByIdUseCase.ts
│   │       ├── UpdateProductUseCase.ts
│   │       ├── DeleteProductUseCase.ts
│   │       └── GetAllProductsUseCase.ts
│   ├── infrastructure/            # Couche Infrastructure (Adapters)
│   │   └── adapters/
│   │       └── InMemoryProductRepository.ts
│   └── __tests__/                 # Tests
│       ├── entities/
│       │   └── Product.test.ts
│       ├── usecases/
│       │   ├── CreateProductUseCase.test.ts
│       │   ├── GetProductByIdUseCase.test.ts
│       │   ├── UpdateProductUseCase.test.ts
│       │   ├── DeleteProductUseCase.test.ts
│       │   └── GetAllProductsUseCase.test.ts
│       └── adapters/
│           └── InMemoryProductRepository.test.ts
├── DEPLOYMENT_STRATEGY.md         # Document sur les stratégies de déploiement
├── package.json
├── tsconfig.json
├── jest.config.js
└── README.md
```

## 🚀 Installation

```powershell
# Installer les dépendances
npm install
```

## 🧪 Exécution des Tests

### Tests Unitaires
```powershell
# Exécuter tous les tests
npm test

# Mode watch (re-exécute les tests à chaque modification)
npm run test:watch

# Générer le rapport de couverture
npm run test:coverage
```

### Résultats Attendus
- ✅ **Tests des Entités** : Validation des règles métier (Product)
- ✅ **Tests des Cas d'Utilisation** : Vérification de la logique métier avec mocks
- ✅ **Tests d'Intégration** : Validation de l'adaptateur InMemoryProductRepository

## 📊 Couverture de Code

Le projet vise une couverture de code élevée :
- **Entités** : 100%
- **Cas d'Utilisation** : 100%
- **Adaptateurs** : 100%

Consultez le rapport de couverture après exécution de `npm run test:coverage` dans le dossier `coverage/`.

## 🏗️ Architecture

Ce projet suit les principes de **Clean Architecture** (Robert C. Martin) :

### Couches

1. **Domain (Cœur)** :
   - **Entités** : `Product` avec règles métier invariantes
   - **Cas d'Utilisation** : Logique métier (CreateProduct, GetProduct, etc.)
   - **Ports** : Interfaces définissant les contrats (ProductRepository, ProductOutputPort)

2. **Infrastructure (Périphérie)** :
   - **Adaptateurs** : Implémentations concrètes (InMemoryProductRepository)
   - Communication avec le monde extérieur

### Principes Appliqués

- ✅ **Dependency Inversion** : Le domaine ne dépend pas de l'infrastructure
- ✅ **Single Responsibility** : Chaque classe a une seule raison de changer
- ✅ **Open/Closed** : Ouvert à l'extension, fermé à la modification
- ✅ **Interface Segregation** : Interfaces spécifiques et ciblées
- ✅ **Testabilité** : Tests isolés avec mocks/stubs

## 🔧 Entité Product

### Règles Métier

- **name** : Ne peut pas être vide
- **price** : Doit être strictement positif (> 0)
- **stock** : Doit être supérieur ou égal à zéro (≥ 0)

### Méthodes

- `updateName(newName: string)` : Met à jour le nom
- `updateDescription(newDescription: string)` : Met à jour la description
- `changePrice(newPrice: number)` : Change le prix
- `adjustStock(quantity: number)` : Ajuste le stock (+ ou -)

## 📝 Cas d'Utilisation

### CreateProductUseCase
Crée un nouveau produit en validant les règles métier.

### GetProductByIdUseCase
Récupère un produit par son identifiant.

### UpdateProductUseCase
Met à jour un produit existant (nom, description, prix, stock).

### DeleteProductUseCase
Supprime un produit du catalogue.

### GetAllProductsUseCase
Récupère tous les produits du catalogue.

## 🧩 Adaptateurs

### InMemoryProductRepository
Implémentation en mémoire du `ProductRepository` pour les tests et le développement.

**Caractéristiques** :
- Stockage Map<string, Product>
- Opérations CRUD complètes
- Méthode `clear()` pour réinitialiser les tests

## 📚 Documentation Supplémentaire

- **[DEPLOYMENT_STRATEGY.md](./DEPLOYMENT_STRATEGY.md)** : Analyse détaillée des stratégies de déploiement (Monolithe, Microservices, Serverless, CI/CD)

## 🎯 Objectifs Pédagogiques Atteints

- [x] Implémentation d'une Clean Architecture complète
- [x] Tests unitaires pour les entités
- [x] Tests unitaires pour les cas d'utilisation (avec mocks)
- [x] Tests d'intégration pour les adaptateurs
- [x] Couverture de code élevée
- [x] Principes SOLID appliqués
- [x] Documentation des stratégies de déploiement
- [x] Analyse CI/CD

## 🛠️ Technologies Utilisées

- **TypeScript** : Langage typé pour plus de sûreté
- **Jest** : Framework de test
- **Node.js** : Runtime JavaScript

## 📖 Références

- [Clean Architecture](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html) - Robert C. Martin
- [SOLID Principles](https://en.wikipedia.org/wiki/SOLID)
- [Dependency Inversion Principle](https://en.wikipedia.org/wiki/Dependency_inversion_principle)

## 👨‍💻 Auteur

Projet réalisé dans le cadre du TP sur les tests et stratégies de déploiement en Clean Architecture.

## 📄 Licence

Ce projet est à usage éducatif.
