# Architecture du Projet - Diagrammes

## 🏗️ Clean Architecture - Vue d'Ensemble

```
┌──────────────────────────────────────────────────────────────────┐
│                     COUCHE PRÉSENTATION                          │
│                   (Non implémentée dans ce TP)                   │
│              API REST, GraphQL, CLI, Web UI, etc.                │
└──────────────────────────────────────────────────────────────────┘
                              ↓ ↑
┌──────────────────────────────────────────────────────────────────┐
│                   COUCHE INFRASTRUCTURE                          │
│                         (Adapters)                               │
│                                                                  │
│  ┌────────────────────────────────────────────────────────┐    │
│  │    InMemoryProductRepository                           │    │
│  │    - save()                                            │    │
│  │    - findById()                                        │    │
│  │    - update()                                          │    │
│  │    - delete()                                          │    │
│  │    - findAll()                                         │    │
│  └────────────────────────────────────────────────────────┘    │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘
                              ↓ ↑ implements
┌──────────────────────────────────────────────────────────────────┐
│                        COUCHE PORTS                              │
│                      (Interfaces)                                │
│                                                                  │
│  ┌────────────────────┐         ┌──────────────────────┐       │
│  │ ProductRepository  │         │ ProductOutputPort    │       │
│  │  (Interface)       │         │   (Interface)        │       │
│  └────────────────────┘         └──────────────────────┘       │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘
                              ↑ uses
┌──────────────────────────────────────────────────────────────────┐
│                      COUCHE DOMAINE                              │
│                    (Business Logic)                              │
│                         CORE / CŒUR                              │
│                                                                  │
│  ┌────────────────────────────────────────────────────────┐    │
│  │                    USE CASES                           │    │
│  │  - CreateProductUseCase                                │    │
│  │  - GetProductByIdUseCase                               │    │
│  │  - UpdateProductUseCase                                │    │
│  │  - DeleteProductUseCase                                │    │
│  │  - GetAllProductsUseCase                               │    │
│  └────────────────────────────────────────────────────────┘    │
│                              ↓ uses                              │
│  ┌────────────────────────────────────────────────────────┐    │
│  │                    ENTITIES                            │    │
│  │                                                        │    │
│  │  Product                                               │    │
│  │  - id: string                                          │    │
│  │  - name: string (non vide)                             │    │
│  │  - description: string                                 │    │
│  │  - price: number (> 0)                                 │    │
│  │  - stock: number (≥ 0)                                 │    │
│  │                                                        │    │
│  │  Méthodes:                                             │    │
│  │  - updateName(newName)                                 │    │
│  │  - updateDescription(newDescription)                   │    │
│  │  - changePrice(newPrice)                               │    │
│  │  - adjustStock(quantity)                               │    │
│  └────────────────────────────────────────────────────────┘    │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘
```

## 📊 Flux d'Exécution - Exemple CreateProduct

```
┌─────────────┐
│   Client    │
│  (Externe)  │
└──────┬──────┘
       │ 1. Request
       ↓
┌─────────────────────────────────┐
│   CreateProductUseCase          │
│   - execute(request)            │
└──────┬──────────────────────────┘
       │ 2. Create Product entity
       ↓
┌─────────────────────────────────┐
│   Product.create()              │
│   - Validate business rules     │
│     • name non vide             │
│     • price > 0                 │
│     • stock ≥ 0                 │
└──────┬──────────────────────────┘
       │ 3. Valid Product
       ↓
┌─────────────────────────────────┐
│   ProductRepository.save()      │
│   (via Port/Interface)          │
└──────┬──────────────────────────┘
       │ 4. Delegated to Adapter
       ↓
┌─────────────────────────────────┐
│   InMemoryProductRepository     │
│   - products.set(id, product)   │
└──────┬──────────────────────────┘
       │ 5. Saved Product
       ↓
┌─────────────────────────────────┐
│   ProductOutputPort             │
│   - presentProduct(product)     │
└──────┬──────────────────────────┘
       │ 6. Response
       ↓
┌─────────────┐
│   Client    │
│  (Externe)  │
└─────────────┘
```

## 🧪 Stratégie de Test

```
┌────────────────────────────────────────────────────────────┐
│                   PYRAMIDE DE TESTS                        │
│                                                            │
│                         /\                                 │
│                        /  \                                │
│                       /    \       E2E Tests               │
│                      /      \      (Non impl.)             │
│                     /────────\                             │
│                    /          \                            │
│                   /            \   Integration Tests       │
│                  /              \  (22 tests)              │
│                 /                \ InMemoryRepository      │
│                /──────────────────\                        │
│               /                    \                       │
│              /                      \ Unit Tests           │
│             /                        \ (59 tests)          │
│            /    Product Entity (24)   \ Use Cases (35)    │
│           /                            \                   │
│          /──────────────────────────────\                 │
│                                                            │
│  Base large = Tests rapides, nombreux, isolés             │
│  Sommet étroit = Tests lents, peu nombreux, complets      │
│                                                            │
└────────────────────────────────────────────────────────────┘
```

## 🔄 Principes de Dépendance

```
┌────────────────────────────────────────────────────────────┐
│                RÈGLE DE DÉPENDANCE                         │
│                                                            │
│  Les dépendances pointent TOUJOURS vers l'intérieur       │
│                                                            │
│  Infrastructure ──────┐                                    │
│       (Adapters)      │                                    │
│                       ↓                                    │
│                    Ports                                   │
│                  (Interfaces)                              │
│                       ↑                                    │
│                       │                                    │
│                    Domain                                  │
│              (Entities + Use Cases)                        │
│                                                            │
│  ❌ Le Domain NE DOIT JAMAIS dépendre de l'Infrastructure │
│  ✅ L'Infrastructure DOIT dépendre du Domain (via Ports)  │
│                                                            │
└────────────────────────────────────────────────────────────┘
```

## 📦 Structure des Fichiers

```
exercice-5/
├── src/
│   ├── domain/ .......................... COUCHE DOMAINE (CORE)
│   │   ├── entities/
│   │   │   └── Product.ts ............... Entité avec règles métier
│   │   ├── ports/
│   │   │   ├── ProductRepository.ts ..... Interface Repository
│   │   │   └── ProductOutputPort.ts ..... Interface Output
│   │   └── usecases/ .................... Logique métier
│   │       ├── CreateProductUseCase.ts
│   │       ├── GetProductByIdUseCase.ts
│   │       ├── UpdateProductUseCase.ts
│   │       ├── DeleteProductUseCase.ts
│   │       └── GetAllProductsUseCase.ts
│   │
│   ├── infrastructure/ .................. COUCHE INFRASTRUCTURE
│   │   └── adapters/
│   │       └── InMemoryProductRepository.ts
│   │
│   ├── __tests__/ ....................... TESTS
│   │   ├── entities/
│   │   │   └── Product.test.ts .......... 24 tests unitaires
│   │   ├── usecases/
│   │   │   ├── CreateProductUseCase.test.ts .. 7 tests
│   │   │   ├── GetProductByIdUseCase.test.ts . 5 tests
│   │   │   ├── UpdateProductUseCase.test.ts .. 12 tests
│   │   │   ├── DeleteProductUseCase.test.ts .. 6 tests
│   │   │   └── GetAllProductsUseCase.test.ts . 6 tests
│   │   └── adapters/
│   │       └── InMemoryProductRepository.test.ts .. 22 tests
│   │
│   └── example.ts ....................... Démonstration
│
├── DEPLOYMENT_STRATEGY.md ............... PARTIE 3 du TP (12+ pages)
├── PROJECT_README.md .................... Documentation technique
├── SUMMARY.md ........................... Résumé du projet
├── COMPLETION_REPORT.md ................. Rapport de complétion
├── QUICKSTART.md ........................ Guide de démarrage
│
├── Dockerfile ........................... Configuration Docker
├── docker-compose.yml ................... Orchestration
├── .github/
│   └── workflows/
│       └── ci-cd.yml .................... Pipeline CI/CD
│
├── package.json ......................... Configuration npm
├── tsconfig.json ........................ Configuration TypeScript
├── jest.config.js ....................... Configuration Jest
└── .gitignore

Total: 81 tests | Couverture: 100%
```

## 🎯 Avantages de cette Architecture

### 1. Testabilité 🧪
```
✅ Tests unitaires RAPIDES (sans I/O)
✅ Isolation complète avec mocks
✅ Pas de dépendances externes
```

### 2. Flexibilité 🔄
```
✅ Changement de BDD sans toucher au domaine
✅ Ajout de nouveaux adaptateurs facile
✅ Migration technologique simple
```

### 3. Maintenabilité 🛠️
```
✅ Séparation des responsabilités
✅ Code business isolé
✅ Évolution indépendante des couches
```

### 4. Scalabilité 📈
```
✅ Peut évoluer vers microservices
✅ Déploiement flexible
✅ Cache, queue, etc. ajoutables
```

---

**Note** : Cette architecture suit les principes de Robert C. Martin (Uncle Bob) et garantit un code propre, testable et maintenable.
