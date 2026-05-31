import { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

const SWAGGER_CUSTOM_CSS = `
  .swagger-ui .topbar { display: none; }
  .swagger-ui .info { margin: 24px 0 32px; }
  .swagger-ui .info .title {
    font-family: "Segoe UI", system-ui, sans-serif;
    font-size: 2rem;
    font-weight: 700;
    color: #0f172a;
  }
  .swagger-ui .info .description p {
    font-size: 0.95rem;
    line-height: 1.65;
    color: #475569;
  }
  .swagger-ui .info .description h3 {
    font-size: 1rem;
    color: #0f172a;
    margin-top: 1.25rem;
  }
  .swagger-ui .scheme-container {
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    border-radius: 12px;
    padding: 12px 16px;
    box-shadow: none;
  }
  .swagger-ui .opblock-tag {
    font-size: 1.1rem;
    font-weight: 600;
    color: #0f172a;
    border-bottom: 1px solid #e2e8f0;
    padding: 12px 0;
  }
  .swagger-ui .opblock.opblock-post { border-color: #0d9488; background: rgba(13, 148, 136, 0.04); }
  .swagger-ui .opblock.opblock-post .opblock-summary-method { background: #0d9488; }
  .swagger-ui .opblock.opblock-get { border-color: #2563eb; background: rgba(37, 99, 235, 0.04); }
  .swagger-ui .opblock.opblock-get .opblock-summary-method { background: #2563eb; }
  .swagger-ui .opblock.opblock-put { border-color: #d97706; background: rgba(217, 119, 6, 0.04); }
  .swagger-ui .opblock.opblock-put .opblock-summary-method { background: #d97706; }
  .swagger-ui .opblock.opblock-patch { border-color: #7c3aed; background: rgba(124, 58, 237, 0.04); }
  .swagger-ui .opblock.opblock-patch .opblock-summary-method { background: #7c3aed; }
  .swagger-ui .opblock.opblock-delete { border-color: #dc2626; background: rgba(220, 38, 38, 0.04); }
  .swagger-ui .opblock.opblock-delete .opblock-summary-method { background: #dc2626; }
  .swagger-ui .btn.authorize {
    border-color: #0d9488;
    color: #0d9488;
  }
  .swagger-ui .btn.authorize svg { fill: #0d9488; }
  .swagger-ui .btn.execute {
    background-color: #0d9488;
    border-color: #0d9488;
  }
  .swagger-ui section.models { border-radius: 12px; border-color: #e2e8f0; }
`;

const API_DESCRIPTION = `
### EMIL Claims Platform — REST API

Manage insurance **claims** and **funnel configurations** for the embeddable claim widget.

#### Authentication

| Audience | Endpoints | Credential |
|----------|-----------|------------|
| **Widget / public** | \`POST /claims\`, \`GET /funnel/configs/:slug\` | None |
| **Designer / admin** | Funnel writes, claim transitions | Header \`X-API-Key\` |

Click **Authorize** above and enter your \`FUNNEL_ADMIN_API_KEY\` (default in dev: \`dev-admin-key-change-in-production\`).

#### Claim lifecycle

\`open\` → \`in_review\` → \`closed\` (reopen: \`in_review\` → \`open\`)

Invalid transitions return **400 Bad Request**.

#### gRPC

Internal services use gRPC on port **50051**. See \`proto/claim.proto\` in the repository.
`;

export function setupSwagger(app: INestApplication): void {
  const config = new DocumentBuilder()
    .setTitle('EMIL Claim Service API')
    .setDescription(API_DESCRIPTION)
    .setVersion('1.0.0')
    .setContact('Kamil Nowak', '', 'kamil@example.com')
    .addServer('http://localhost:3000', 'Local development')
    .addTag(
      'claims',
      'Create and manage insurance claims. Lifecycle transitions require admin API key.',
    )
    .addTag(
      'funnel',
      'Runtime funnel JSON for the embeddable widget. Mutations versioned and require API key.',
    )
    .addTag('health', 'Service health checks for load balancers')
    .addApiKey(
      {
        type: 'apiKey',
        name: 'X-API-Key',
        in: 'header',
        description: 'Admin key for funnel publish/rollback and claim status transitions',
      },
      'api-key',
    )
    .build();

  const document = SwaggerModule.createDocument(app, config);

  SwaggerModule.setup('api/docs', app, document, {
    jsonDocumentUrl: 'api/docs/openapi.json',
    customSiteTitle: 'EMIL Claims API',
    customCss: SWAGGER_CUSTOM_CSS,
    swaggerOptions: {
      persistAuthorization: true,
      docExpansion: 'list',
      filter: true,
      displayRequestDuration: true,
      tryItOutEnabled: true,
      tagsSorter: 'alpha',
      operationsSorter: 'alpha',
      defaultModelsExpandDepth: 2,
      syntaxHighlight: {
        activate: true,
        theme: 'monokai',
      },
    },
  });
}
