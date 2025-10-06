# Stratégies de Déploiement - Catalogue de Produits (Clean Architecture)

## 1. Impact de la Clean Architecture sur le Déploiement

### 1.1 Séparation des Préoccupations et Dépendance Inversée

La Clean Architecture facilite grandement les choix de déploiement grâce à plusieurs principes fondamentaux :

**Avantages de la séparation :**
- **Flexibilité technologique** : Le domaine métier est totalement indépendant des frameworks et des technologies d'infrastructure. Nous pouvons changer de base de données (de PostgreSQL à MongoDB), de framework web (de Express à NestJS), ou même de langage de programmation sans toucher au cœur métier.
- **Testabilité accrue** : Les tests unitaires du domaine ne nécessitent aucune dépendance externe, ce qui accélère les cycles de CI/CD.
- **Déploiement modulaire** : Chaque couche peut potentiellement être déployée séparément, permettant des stratégies de déploiement progressif.

**Contraintes potentielles :**
- **Complexité initiale** : La mise en place de l'architecture nécessite plus de fichiers et d'abstractions (ports, adaptateurs).
- **Overhead de communication** : Si on sépare physiquement les couches, cela peut introduire une latence réseau.

### 1.2 Indépendance du Domaine vis-à-vis de l'Infrastructure

Le fait que notre domaine (entités `Product`, cas d'utilisation) ne dépende pas de l'infrastructure est un avantage majeur :

**Pour le développement :**
- Les développeurs peuvent travailler sur la logique métier sans attendre que l'infrastructure soit prête.
- Les tests peuvent s'exécuter sans base de données réelle, conteneurs ou services externes.

**Pour le déploiement :**
- **Migration facilitée** : Passer d'une infrastructure on-premise à un cloud provider ne nécessite que de changer les adaptateurs.
- **Multi-environnement** : On peut utiliser `InMemoryProductRepository` en développement, une base SQL en staging, et une base NoSQL en production sans modifier le domaine.
- **Déploiement hybride** : Possibilité de déployer différentes parties de l'application sur différentes plateformes (edge computing, cloud, on-premise).

## 2. Options de Déploiement

### 2.1 Déploiement Monolithique

**Description :**
L'application complète (domaine, cas d'utilisation, adaptateurs, API) est packagée et déployée comme une seule unité.

**Comment déployer notre application :**
```
Application unique
├── API REST (Express/Fastify)
├── Use Cases (logique métier)
├── Domain (entités)
└── Adapters (PostgreSQL repository)
```

Déploiement sur un serveur (VM, PaaS comme Heroku, ou conteneur Docker unique).

**Avantages pour notre catalogue de produits :**
- **Simplicité** : Un seul processus à gérer, une seule base de code à déployer.
- **Performance** : Pas de latence réseau entre composants, appels de méthodes directs en mémoire.
- **Débogage facile** : Toute la stack trace est dans un seul processus.
- **Coûts réduits** : Un seul serveur nécessaire pour commencer.
- **Adapté au MVP** : Pour un catalogue de produits simple avec trafic modéré, c'est suffisant.

**Inconvénients :**
- **Scalabilité limitée** : On ne peut pas scaler indépendamment les parties de l'application qui ont plus de charge.
- **Déploiement risqué** : Une erreur dans une partie peut faire tomber toute l'application.
- **Temps de déploiement** : Nécessite un redémarrage complet même pour une petite modification.

### 2.2 Architecture Microservices

**Description :**
L'application est divisée en services indépendants, chacun responsable d'un domaine métier spécifique.

**Comment déployer notre application :**
```
Service Catalogue Produits
├── Product Service (CRUD produits)
│   ├── API REST
│   ├── Use Cases
│   └── Product Repository

Service Gestion Stock (futur)
├── Stock Management API
└── Stock Repository

Service Recherche (futur)
├── Search API
└── Elasticsearch Adapter
```

Chaque service est déployé indépendamment (conteneurs Docker, Kubernetes pods).

**Avantages pour notre catalogue :**
- **Scalabilité indépendante** : Si la recherche de produits est plus sollicitée que la création, on peut scaler uniquement le service de recherche.
- **Isolation des pannes** : Une erreur dans le service de recherche n'affecte pas les opérations CRUD.
- **Technologies diverses** : Possibilité d'utiliser PostgreSQL pour le CRUD et Elasticsearch pour la recherche.
- **Équipes autonomes** : Différentes équipes peuvent travailler sur différents services.
- **Déploiement continu** : Chaque service peut être déployé indépendamment.

**Inconvénients :**
- **Complexité opérationnelle** : Nécessite orchestration (Kubernetes), service discovery, gestion des logs distribués.
- **Latence réseau** : Communication entre services via HTTP/gRPC introduit de la latence.
- **Transactions distribuées** : Plus difficile de maintenir la cohérence des données.
- **Over-engineering** : Pour un simple catalogue de produits, c'est probablement excessif au départ.

### 2.3 Architecture Serverless

**Description :**
L'application est décomposée en fonctions individuelles déployées sur des plateformes FaaS (AWS Lambda, Azure Functions, Google Cloud Functions).

**Comment déployer notre application :**
```
Lambda Functions
├── createProduct (POST /products)
├── getProduct (GET /products/{id})
├── updateProduct (PUT /products/{id})
├── deleteProduct (DELETE /products/{id})
└── getAllProducts (GET /products)

Chaque fonction contient :
├── API Handler
├── Use Case spécifique
└── Repository Adapter (DynamoDB/RDS)
```

**Avantages pour notre catalogue :**
- **Coût optimisé** : Paiement à l'utilisation, pas de serveur idle.
- **Auto-scaling** : Scaling automatique selon le trafic.
- **Maintenance réduite** : Pas de gestion de serveurs.
- **Déploiement granulaire** : Chaque fonction peut être déployée indépendamment.
- **Résilience** : Une fonction défaillante n'affecte pas les autres.

**Inconvénients :**
- **Cold starts** : Latence au premier appel d'une fonction inactive.
- **Limites d'exécution** : Timeout (généralement 15 minutes max), mémoire limitée.
- **Vendor lock-in** : Architecture fortement liée au provider cloud.
- **Debugging complexe** : Logs distribués, difficile de tracer les requêtes.
- **Gestion des connexions** : Les connexions de base de données doivent être gérées soigneusement (pooling).

### 2.4 Recommandation pour notre Mini-Projet

Pour un catalogue de produits en phase initiale, je recommande :

**Phase 1 (MVP)** : Monolithe en conteneur Docker
- Simple à déployer et maintenir
- Suffisant pour valider le concept
- Peut gérer plusieurs milliers de requêtes/seconde

**Phase 2 (Croissance)** : Monolithe optimisé avec cache
- Ajouter Redis pour le caching
- Optimiser les requêtes base de données
- Load balancer avec plusieurs instances

**Phase 3 (Scale)** : Migration progressive vers microservices
- Extraire les services à forte charge (recherche, analytics)
- Garder le CRUD core en monolithe
- Approche "Strangler Pattern"

## 3. Rôle des Conteneurs et de l'Orchestration

### 3.1 Conteneurs Docker

**Avantages pour notre Clean Architecture :**

1. **Isolation des dépendances** : Chaque adaptateur peut avoir ses propres dépendances sans conflit.
   ```dockerfile
   FROM node:20-alpine
   WORKDIR /app
   COPY package*.json ./
   RUN npm ci --only=production
   COPY dist/ ./dist/
   CMD ["node", "dist/index.js"]
   ```

2. **Environnements cohérents** : Le conteneur s'exécute de manière identique en dev, staging, production.

3. **Portabilité** : Notre application peut tourner sur n'importe quelle infrastructure supportant Docker (AWS, Azure, GCP, on-premise).

4. **Composition multi-services** : Docker Compose permet de tester facilement l'application avec ses dépendances :
   ```yaml
   services:
     app:
       build: .
       ports:
         - "3000:3000"
       depends_on:
         - postgres
     postgres:
       image: postgres:15
       environment:
         POSTGRES_DB: products
   ```

5. **Versioning** : Chaque version de l'application est une image Docker taguée, facilitant les rollbacks.

### 3.2 Orchestration avec Kubernetes

**Bénéfices pour l'application :**

1. **Auto-scaling** :
   ```yaml
   apiVersion: autoscaling/v2
   kind: HorizontalPodAutoscaler
   metadata:
     name: product-catalog-hpa
   spec:
     scaleTargetRef:
       apiVersion: apps/v1
       kind: Deployment
       name: product-catalog
     minReplicas: 2
     maxReplicas: 10
     metrics:
     - type: Resource
       resource:
         name: cpu
         target:
           type: Utilization
           averageUtilization: 70
   ```

2. **Self-healing** : Si un pod crash, Kubernetes le redémarre automatiquement.

3. **Rolling updates** : Déploiement sans downtime avec rollback automatique en cas d'erreur.

4. **Service discovery** : Les différents composants peuvent se découvrir automatiquement.

5. **Gestion de la configuration** : ConfigMaps et Secrets pour gérer les variables d'environnement par environnement.

**Pour notre architecture, Kubernetes permet :**
- Déployer plusieurs instances de l'application derrière un load balancer
- Gérer les adaptateurs de base de données avec des StatefulSets
- Isoler les environnements (dev, staging, prod) via des namespaces
- Monitorer avec Prometheus/Grafana intégrés

**Quand utiliser Kubernetes :**
- ✅ Production avec trafic important et besoin de haute disponibilité
- ✅ Architecture microservices
- ❌ Petit projet ou MVP (over-engineering)
- ❌ Équipe sans compétences DevOps (courbe d'apprentissage)

## 4. Intégration Continue / Déploiement Continu (CI/CD)

### 4.1 Pipeline CI/CD pour notre Application

**Objectif :** Automatiser les tests, la construction et le déploiement pour garantir qualité et rapidité.

### 4.2 Étapes Clés du Pipeline

#### **1. Commit & Push**
Développeur pousse le code sur la branche feature/main.

#### **2. CI - Phase de Build**
```yaml
# Exemple GitHub Actions
name: CI/CD Pipeline

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '20'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Lint code
        run: npm run lint
      
      - name: Run unit tests
        run: npm run test
      
      - name: Run integration tests
        run: npm run test:integration
      
      - name: Generate coverage report
        run: npm run test:coverage
      
      - name: Upload coverage to Codecov
        uses: codecov/codecov-action@v3
```

**Tests exécutés :**
- ✅ **Tests unitaires** (Product entity, Use Cases avec mocks)
  - Rapides (< 2 secondes pour toute la suite)
  - Pas de dépendances externes
  
- ✅ **Tests d'intégration** (InMemoryProductRepository)
  - Validation du contrat des ports
  - Execution en mémoire (rapide)
  
- ✅ **Tests E2E** (optionnel, avec base de données test via Testcontainers)
  - Valide l'application complète
  - Plus lents mais plus fiables

#### **3. Build de l'Image Docker**
```yaml
  docker:
    needs: build
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    steps:
      - uses: actions/checkout@v3
      
      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v2
      
      - name: Login to DockerHub
        uses: docker/login-action@v2
        with:
          username: ${{ secrets.DOCKER_USERNAME }}
          password: ${{ secrets.DOCKER_PASSWORD }}
      
      - name: Build and push
        uses: docker/build-push-action@v4
        with:
          context: .
          push: true
          tags: |
            myorg/product-catalog:latest
            myorg/product-catalog:${{ github.sha }}
          cache-from: type=registry,ref=myorg/product-catalog:latest
          cache-to: type=inline
```

#### **4. CD - Déploiement Staging**
```yaml
  deploy-staging:
    needs: docker
    runs-on: ubuntu-latest
    environment: staging
    steps:
      - name: Deploy to Staging
        uses: azure/k8s-deploy@v4
        with:
          manifests: |
            k8s/deployment.yaml
            k8s/service.yaml
          images: myorg/product-catalog:${{ github.sha }}
          namespace: staging
      
      - name: Run smoke tests
        run: |
          npm run test:smoke -- --url=https://staging.example.com
```

**Tests en Staging :**
- Smoke tests : Vérifier que l'API répond
- Tests de régression : Valider les fonctionnalités critiques
- Tests de performance : Vérifier les temps de réponse

#### **5. CD - Déploiement Production**
```yaml
  deploy-production:
    needs: deploy-staging
    runs-on: ubuntu-latest
    environment: production
    if: github.ref == 'refs/heads/main'
    steps:
      - name: Deploy to Production (Blue-Green)
        run: |
          # Deploy to green environment
          kubectl apply -f k8s/production/green-deployment.yaml
          
          # Wait for health checks
          kubectl wait --for=condition=available --timeout=300s \
            deployment/product-catalog-green
          
          # Switch traffic to green
          kubectl patch service product-catalog \
            -p '{"spec":{"selector":{"version":"green"}}}'
          
          # Keep blue for rollback, clean up after 24h
```

**Stratégies de déploiement en production :**

1. **Blue-Green Deployment** :
   - Deux environnements identiques (blue = actuel, green = nouveau)
   - Déploiement sur green, puis switch instantané
   - Rollback immédiat si problème

2. **Canary Deployment** :
   ```yaml
   # 10% du trafic vers la nouvelle version
   apiVersion: networking.istio.io/v1beta1
   kind: VirtualService
   metadata:
     name: product-catalog
   spec:
     http:
     - match:
       - headers:
           canary:
             exact: "true"
       route:
       - destination:
           host: product-catalog-v2
     - route:
       - destination:
           host: product-catalog-v1
         weight: 90
       - destination:
           host: product-catalog-v2
         weight: 10
   ```
   - Déploiement progressif (10% → 50% → 100%)
   - Monitoring des métriques à chaque étape
   - Rollback si augmentation des erreurs

3. **Rolling Update** :
   - Remplacement progressif des pods
   - Kubernetes natif, simple à configurer
   - Downtime minimal

#### **6. Monitoring & Alerting Post-Déploiement**
```yaml
  monitoring:
    needs: deploy-production
    runs-on: ubuntu-latest
    steps:
      - name: Check error rates
        run: |
          # Query Prometheus for error rate
          error_rate=$(curl -s "http://prometheus/api/v1/query?query=rate(http_requests_total{status=~'5..'}[5m])")
          
          if [ $error_rate > 0.01 ]; then
            echo "High error rate detected, triggering rollback"
            exit 1
          fi
      
      - name: Send notification
        uses: 8398a7/action-slack@v3
        with:
          status: ${{ job.status }}
          text: 'Deployment to production completed successfully'
          webhook_url: ${{ secrets.SLACK_WEBHOOK }}
```

### 4.3 Avantages de ce Pipeline pour notre Clean Architecture

1. **Tests à tous les niveaux** :
   - Domaine : Tests unitaires rapides et isolés
   - Adaptateurs : Tests d'intégration
   - API : Tests E2E

2. **Feedback rapide** :
   - Les tests unitaires échouent en < 5 secondes
   - Pipeline complet en < 5 minutes

3. **Confiance dans les déploiements** :
   - Tous les tests passent avant déploiement
   - Rollback automatique si problème détecté

4. **Traçabilité** :
   - Chaque déploiement lié à un commit
   - Historique complet des versions

5. **Automatisation complète** :
   - Zero-touch deployment
   - Pas d'intervention manuelle nécessaire

### 4.4 Outils Recommandés

- **CI/CD** : GitHub Actions, GitLab CI, Jenkins
- **Container Registry** : Docker Hub, AWS ECR, Google GCR
- **Orchestration** : Kubernetes, AWS ECS, Google Cloud Run
- **Monitoring** : Prometheus + Grafana, Datadog, New Relic
- **Logs** : ELK Stack (Elasticsearch, Logstash, Kibana), Loki
- **Alerting** : PagerDuty, Slack, OpsGenie

## Conclusion

La Clean Architecture offre une flexibilité exceptionnelle pour le déploiement. Pour notre catalogue de produits :

- **Démarrer simple** : Monolithe conteneurisé avec CI/CD
- **Évoluer progressivement** : Ajouter cache, load balancing, puis microservices si nécessaire
- **Automatiser tôt** : Pipeline CI/CD dès le début pour garantir la qualité
- **Monitorer continuellement** : Observabilité pour anticiper les problèmes

L'indépendance du domaine vis-à-vis de l'infrastructure permet de changer de stratégie de déploiement sans réécrire la logique métier, ce qui est le principal avantage de cette architecture.
