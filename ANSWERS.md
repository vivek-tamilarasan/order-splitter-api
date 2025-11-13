# Technical Challenge - Answers

## 1. What was your approach (thought process) to tackling this project?

I began by understanding the problem statement and planning the high-level process flow required. For that, I explored a few design options and finalized a **flexible API structure** — using `POST /orders/split` to calculate allocations, `POST /orders` to confirm or place the order, and `GET /orders` to retrieve historical data. This approach allows partners to **preview results before executing trades**.

**Technology Stack:**
I chose **NestJS** for its enterprise-grade architecture, strong TypeScript support, and alignment with the Qapital project stack. Supporting libraries included **class-validator** for DTO validation, **date-fns** and **date-fns-tz** for market-hour logic, and **TypeScript** for type safety.

**Key Design Decisions:**
I followed a clean, module-based folder structure and focused on robust design decisions: **validating portfolio weights**, **handling timezone-aware execution** (9:30 AM – 4:00 PM ET), **generating UUID-based order IDs**, using **in-memory storage** as required, enabled a **health check endpoint**, and added **performance logging** with individual request IDs to track API performance.

**Testing:**
After development, I tested all endpoints with **unit tests** (Jest) and **E2E tests**, achieving **100% coverage on core business logic**, validated responses, and ensured performance and logic met expectations before finalizing for review.

#### Implementation Plan:

  1. **Setup & Dependencies** - NestJS project, TypeScript config, install libraries
  2. **Project Structure** - Create modules, controllers, services, DTOs, interfaces, utils, test
  3. **Core Features:**
     - Configuration service for decimal precision and default stock prices
     - DTOs for validation
     - Market hours utility (9:30 AM - 4:00 PM ET)
     - Order splitting logic
     - In-memory storage
     - Performance monitoring middleware
     - Health check endpoint
  4. **API Endpoints:**
     - `POST /orders/split` - Calculate allocations
     - `POST /orders` - Confirm/place order
     - `GET /orders` - Historic orders with pagination
  5. **Testing** - End to end testing via Jest & Postman
  6. **Documentation** - README and API examples


## 2. What assumptions did you make?

#### Business Logic
- Assumed a **preview API** is useful for partners to check allocations before execution
- Assumed a **health check endpoint** is useful for monitoring tools to check service uptime
- **No minimum investment limits** are enforced
- **Fractional shares** are supported (configurable via decimal precision)
- **Partner-provided stock prices** override the default fixed price of $100
- **U.S. market hours** (9:30 AM–4:00 PM ET, Mon–Fri) are used for execution:
  - Orders during market hours **execute immediately**
  - Orders outside hours or on weekends **execute at next market open**
- **Not handled:** Market holidays, pre-market, and after-hours trading
- **Out of scope:** Order fulfillment — only calculation and record generation are implemented

#### Technical
- **In-memory storage only** (data doesn't persist after restart)
- **All amounts in USD**; static prices by default, extendable to live APIs later
- **No authentication, rate limiting, or concurrency concerns** (can be extended)
- **NestJS default error handling** and **ISO 8601 timestamps** are used

#### API Design
- **RESTful pattern** (`POST` for creation, `GET` for retrieval)
- **JSON responses** with standard HTTP codes for success/failure

## 3. What challenges did you face when creating your solution?

**1. Balancing flexibility and simplicity**
The problem statement left room for multiple interpretations (e.g., whether to use one or multiple endpoints). I designed three distinct endpoints: `POST /orders/split` for preview calculations (allowing partners to validate allocations before committing), `POST /orders` for execution with persistence, and `GET /orders` with pagination for history retrieval. This **separation of concerns** keeps the API intuitive while maintaining clean, testable business logic.

**2. Market hour calculations**
Implementing timezone-aware execution logic (9:30 AM – 4:00 PM ET) and adjusting for weekends introduced several edge cases: converting between UTC and Eastern Time, detecting weekdays versus weekends, and calculating next market open across weekend boundaries. I resolved this using **date-fns** and **date-fns-tz** with helper methods (`isMarketOpen()`, `getNextMarketOpen()`) that handle timezone conversion via `toZonedTime()` and `fromZonedTime()` to ensure accurate execution scheduling regardless of server timezone.

**3. Maintaining performance visibility**
Measuring and returning response times in milliseconds needed lightweight instrumentation without adding overhead. I implemented a **NestJS interceptor** (`PerformanceInterceptor`) that generates a unique **UUID request ID** for every request, tracks execution time using `Date.now()` deltas, and logs both successful responses and errors with `[requestId] METHOD /path STATUS - Xms` format, making it easy to trace individual requests through the system.

**4. Avoiding over-engineering**
Since persistence, authentication, and distributed components weren't required, I focused on delivering a **concise and maintainable proof-of-concept** rather than adding unnecessary layers (like databases, queues, or live price APIs). I also considered using a holiday-config library to detect U.S. market holidays for future expansion.

**5. Testing and validation flow**
Built a **custom class-validator decorator** to validate portfolio weight sums (must equal 100%), configured nested array validation with `@ValidateNested()` and `@Type()` transformers, and resolved Jest compatibility issues with ES modules (uuid package) using `transformIgnorePatterns`. Achieved **100% coverage on core business logic** with comprehensive unit and E2E tests covering edge cases like timezone handling, fractional shares, and validation boundaries.

## 4. If you were to migrate your code from its current standalone format to a fully functional production environment, what are some changes and controls you would put in place?

If I were to take this proof-of-concept into production, I'd focus on making it **secure and scalable**.

#### Security & Authentication
- Add **authentication and authorization layer** using API Headers or **JWT tokens from OAuth 2.0** so only verified partners can access the APIs
- Securely manage sensitive details such as API keys and configuration values using **AWS Secrets Manager** or **Vault**

#### Data Persistence & Scalability
- Replace **in-memory storage** with a database like **PostgreSQL**
- Add **pagination and filtering support** from database in the `/orders` endpoint to handle large record volumes efficiently
- Integrate **live market price API** instead of fixed $100 logic
- `Automated background job` to transition SCHEDULED orders to EXECUTED status when market opens (9:30 AM ET). Currently, status transitions require manual processing or external scheduling.
- Use **caching (Redis)** to reduce external API calls

#### Performance & Reliability
- Add **rate limiting** at API gateway or network level to prevent abuse
- Introduce **message queues** (Kafka or NATS) for asynchronous order processing and settlements
- Implement **application monitoring** (Datadog or Prometheus)
- Enable **structured logging** to support audit trails and debugging

#### Deployment & Infrastructure
- **Containerize** the service with **Docker**
- Run in scalable environment like **Kubernetes** with health checks and rolling updates
- Add **CI/CD pipeline** for automated testing and deployment

#### Testing & Documentation
- Expand test coverage to include:
  - Database integration tests
  - External API mocking
  - Edge cases (concurrent requests, database failures, API timeouts)
- Generate **API documentation** using **Swagger** or share Postman collections with more descriptions/specifics.

**Overall goal:** Evolve this proof-of-concept into a secure, production-ready service that's **observable, scalable, and maintainable**.

## 5. If you've used LLMs to solve the challenge, describe how and where you've used it and how did it help you in tackling the challenge? Provide specific examples and details.

Yes, I used **Copilot** and **ChatGPT** strategically as development assistants while maintaining full ownership of architectural decisions and business logic implementation.

#### How LLMs Helped:

**Timezone Library Selection (Copilot):**
For the market hours calculation (9:30 AM – 4:00 PM ET), I used Copilot to validate my approach for timezone handling. Through quick checks, I confirmed that date-fns-tz with toZonedTime() and fromZonedTime() was the right choice for converting between UTC and Eastern Time.

**Validation Implementation (Copilot):**
When implementing portfolio weight validation (must sum to 100%), I discussed with Copilot whether to use multiple validators or create a custom decorator. This helped me confirm that a custom class-validator decorator (@ValidatePortfolioWeight) was the cleanest approach.

**Edge Case Identification (Both):**
I used both LLMs to brainstorm potential edge cases. ChatGPT suggested pagination boundaries and invalid inputs, while Copilot identified timezone edge cases (weekend boundaries, fractional share precision). I implemented these in my test suite, achieving 100% coverage on core business logic.

**Code Structure and Patterns (Both):**
- **Copilot**: Validated NestJS interceptor pattern for performance monitoring, TypeScript interface definitions, DTO class structure
- **ChatGPT**: Helped with module organization, configuration patterns, and code formatting consistency

**Documentation (ChatGPT):**
ChatGPT helped format the README, generate example JSON payloads for API documentation, and structure request/response examples. This accelerated documentation while maintaining clarity.

#### Boilerplate Assistance:

**ChatGPT**: README formatting, example JSON payloads, API documentation structure

**Copilot**: TypeScript interfaces, DTO templates, configuration file patterns

**Summary:**
The LLMs helped with library selection, code patterns, edge case identification, and documentation. They accelerated implementation and served as validation tools. However, all architectural decisions, business logic, and the overall solution design came from my own experience and thinking. I reviewed and validated every piece of code before implementation.