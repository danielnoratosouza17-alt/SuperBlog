# BlogRede Platform

Welcome to the **BlogRede** platform! This involves a full-stack blogging application powered by an Angular frontend, a Go fast API backend, and an Elasticsearch data persistence layer.

## Prerequisites

Since this environment has been optimized for `podman`, you will need to have **Podman** and **Podman Compose** installed on your machine.
- [Podman Installation Guide](https://podman.io/docs/installation)

## Getting Started

To spin up your entire stack (Frontend, Backend API, Elasticsearch, Kibana, and Logstash) seamlessly, use the following `podman compose` commands:

### Running the Application

To build and start all containers in detached mode:
```bash
podman compose up -d --build
```
*Note: Due to a massive `node_modules` dependency mapping from local development, the `docker-compose.yml` has been tailored. Local bindings that overwrite container internals were removed so the container builds correctly.*

### Checking the Status

You can verify that all 5 essential containers are up and running:
```bash
podman ps
```
You should see:
- `blog-frontend`
- `blog-api`
- `blog-es` (Elasticsearch)
- `blog-kibana`
- `blog-logstash`

## Stopping the Application

Whenever you wish to stop the application and power down the containers, run:
```bash
podman compose down
```

## Useful URLs & Services

Once the application containers are initialized, the following services will be available:

* **Frontend (Angular UI)**: [http://localhost:4200](http://localhost:4200)
* **Backend API (Go)**: [http://localhost:8080](http://localhost:8080)
    * **Healthcheck**: [http://localhost:8080/health](http://localhost:8080/health)
    * **Categories Data**: [http://localhost:8080/api/v1/categories](http://localhost:8080/api/v1/categories)
* **Elasticsearch Database**: [http://localhost:9200](http://localhost:9200)
    * Ensure indices are healthy via: [http://localhost:9200/_cat/indices?v](http://localhost:9200/_cat/indices?v)
* **Kibana (Analytics & Metrics Dashboards)**: [http://localhost:5601](http://localhost:5601)

## Data Persistence & Seeding

The backend REST API automatically connects to Elasticsearch on boot. It checks for the existence of `users`, `posts`, and `categories` indices. 

If it's a fresh database, the application will automatically seed the `categories` index with predefined defaults (`Technology`, `Lifestyle`, `Travel`, `Food`, `Science`, `Health`), saving you the hassle of manually sending configuration data.
