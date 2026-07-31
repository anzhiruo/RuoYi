# CODEBUDDY.md This file provides guidance to CodeBuddy when working with code in this repository.

## Common Commands

### Frontend (`front-robby-data/`)

- **`npm run dev`** — Start dev server at `http://localhost:8000`. Env=dev, MOCK=none, proxies `/dev-api/*` to `localhost:80` (backend). Use this for daily development.
- **`npm run build`** — Production build via `max build`. Outputs hashed static files to `dist/`. Supports `exportStatic`, `manifest`, and `routePrefetch`.
- **`npm run lint`** — Run Biome linter + `tsc --noEmit` type-check. No auto-fix; use `npm run biome` for auto-fix.
- **`npm run test`** — Run Vitest tests once. Use `npm run test:watch` for watch mode, `npm run test:coverage` for coverage.
- **`npm run openapi`** — Generate service types from `config/oneapi.json` OpenAPI spec using `@umijs/max-plugin-openapi`.
- **`npm run analyze`** — Build with `ANALYZE=1` for bundle size analysis.
- Environment variants: `npm run start:test` (UMI_ENV=test), `npm run start:pre` (UMI_ENV=pre). Each uses different proxy targets from `config/proxy.ts`.

### Backend (Java / Maven root)

- **`mvn clean package -DskipTests`** — Build all modules. Main entry is `ruoyi-admin` (Spring Boot JAR).
- **`mvn spring-boot:run`** (in `ruoyi-admin/`) — Run the Spring Boot application directly. By default starts on port 80.
- **Requires JDK 17+**, Maven 3.6+, MySQL. Run `sql/ry_20260319.sql` to initialize the database before first start.
- Configuration: `ruoyi-admin/src/main/resources/application.yml` (main config), `application-druid.yml` (datasource, Druid pool), `application-local.yml` (local secrets, gitignored).
- Swagger UI available at `http://localhost/swagger-ui.html` when running. Druid monitor at `http://localhost/druid/`.

---

## Architecture Overview

This is **RuoYi v4.8.3** — a Java Spring Boot monolith backend paired with a separated React frontend (`front-robby-data`). The original Thymeleaf-rendered admin UI still exists within `ruoyi-admin` but the primary development target is the Umi Max + Ant Design Pro v6 frontend.

### Project Layout (Top-Level)

```
RuoYi/
├── front-robby-data/     # React frontend (Umi Max 4, Ant Design Pro v6)
├── ruoyi-admin/          # Spring Boot entry + Controllers (port 80)
├── ruoyi-framework/      # Shiro security, Druid DS, AOP, interceptors
├── ruoyi-system/         # Business logic: domain/mapper/service for sys_* tables
├── ruoyi-common/         # Shared: base entities, enums, annotations, utils
├── ruoyi-quartz/         # Optional: Quartz-based scheduled task management
├── ruoyi-generator/      # Optional: Velocity-based code generator
├── sql/                  # DB init scripts (ry_20260319.sql, quartz.sql)
└── pom.xml               # Maven parent POM (all modules)
```

### Backend Architecture

**Module dependency chain**: `ruoyi-admin` → `ruoyi-framework` → `ruoyi-system` → `ruoyi-common`.

`ruoyi-common` is the foundation: it defines shared domain entities (`SysUser`, `SysRole`, `SysMenu`, `SysDept`), base response wrappers (`AjaxResult` with `{code, msg, data}`, `TableDataInfo` adding `total, rows`), base controller/entity classes, custom annotations (`@Log`, `@DataScope`, `@DataSource`, `@RepeatSubmit`, `@Excel`), enums for business types/user status, and a rich exception hierarchy (`ServiceException`, user-blocked, captcha-error, etc.).

`ruoyi-framework` is the configuration and AOP layer. The central piece is `ShiroConfig.java` which configures Apache Shiro for authentication and authorization, session management, remember-me (AES-encrypted cookie, 30-day expiry), CSRF protection, concurrent login control, and captcha validation. A custom `UserRealm` loads user info and permissions from the database. Key AOP aspects: `DataScopeAspect` injects department-level SQL filtering (5 levels: all/custom/dept/dept-and-children/self), `DataSourceAspect` switches between master/slave Druid datasources, `LogAspect` records operation logs automatically. `DruidConfig` manages connection pools with slow-SQL monitoring and SQL firewall. `GlobalExceptionHandler` catches Shiro authorization failures, business exceptions, and validation errors, returning structured JSON.

`ruoyi-system` implements standard three-tier CRUD for all `sys_*` tables: `SysUser`, `SysRole`, `SysMenu` (tree), `SysDept` (tree), `SysPost`, `SysDictType`/`SysDictData`, `SysConfig`, `SysNotice`, `SysOperLog`, `SysLogininfor`, `SysUserOnline`. The module's `SysPermissionService` is the bridge — it queries `sys_role` + `sys_menu` to build the permission strings (e.g., `system:user:list`) and role sets that Shiro uses for authorization.

`ruoyi-admin` contains all Spring MVC controllers organized by domain: `web/controller/system/` (login, register, index, user/role/menu/dept/post/dict/config/notice management), `web/controller/monitor/` (online users, operation logs, login logs, server info, Druid, cache), `web/controller/common/` (file upload/download). This module also hosts the Thymeleaf templates for the legacy server-rendered UI. The `RuoYiApplication` startup class excludes `DataSourceAutoConfiguration` because Druid's `DynamicDataSource` is used instead.

**Security flow**: `POST /login` → captcha validation filter → `UserRealm.doGetAuthenticationInfo()` → password check (MD5(loginName + password + salt)) → retry-limit enforcement → session creation → async login log. Admin users (userId=1) get `*:*:*` wildcard permission. Regular users get permissions from `sys_menu.perms` column via their assigned roles. Controller methods use `@RequiresPermissions("system:user:view")` for declarative auth. Thymeleaf templates use `#permission.hasPermi('code')` to conditionally show/hide UI elements.

**Data permission**: The `@DataScope` annotation on mapper methods triggers `DataScopeAspect`, which alters the SQL Before execution by appending WHERE clauses based on the current user's department scope and role-dept associations. This provides row-level security without changing query code.

### Frontend Architecture

The frontend at `front-robby-data` is built on **Umi Max 4** (a React meta-framework) with **Ant Design Pro v6** components. The Umi Max plugin system provides routing, layout, request, access control, i18n, model, and React Query integration.

**Entry point and initialization** (`src/app.tsx`): `getInitialState()` fires on app load. If the user is not on the login page, it calls `GET /getInfo` (proxied to backend) which returns `{code, user, roles, permissions}`. This data is stored in Umi's `initialState` global store — consumed anywhere via `useModel('@@initialState')`. If the call fails (unauthenticated), the user is redirected to `/user/login?redirect=...`.

**Routing** (`config/routes.ts`): Static route config defining path-to-component mapping, menu hierarchy, and access guards. The `access` field on each route maps to functions exported from `src/access.ts`. Routes under `/system` require `canAdmin` (admin role or `*:*:*` permission). Individual child routes require specific permission codes like `hasPerm("system:user:list")`. The `routeAccess` map in `src/utils/routeAccess.ts` duplicates this mapping for runtime enforcement in `onPageChange` — when a user navigates directly via URL to a page they lack permission for, they are redirected to `/exception/403`.

**Permission system** (`src/access.ts`): Exports `hasPerm(permCode)` and `hasRole(roleName)` functions used in route configs. Super-admins (admin role or `*:*:*` permission) bypass all checks. For UI-level control, the `<Auth>` component (`src/components/Auth/`) wraps any element to conditionally render it: `<Auth perm="system:user:add"><Button>Add</Button></Auth>`. This gives three layers of protection: route-level (menu visibility + page redirect), component-level (button/region hiding), and the backend's `@RequiresPermissions` annotations as final enforcement.

**API request layer** (`src/requestErrorConfig.ts`): Uses Umi's `request` utility (axios-based). Critical adaptation for the RuoYi backend: the request interceptor **automatically converts POST JSON bodies to `URLSearchParams`**, because the backend controllers bind parameters via `@RequestParam` (form-encoded), not `@RequestBody` (JSON). It also sets `credentials: 'include'` to carry the Shiro session cookie. The response interceptor treats any `code !== 0` as a business error, with special handling for `code === "1"` (string, not number!) which means session expired — triggers a login redirect with a debounce lock to prevent concurrent redirects. HTTP 401/403 also redirect or show error messages.

**API service pattern** (`src/services/robbydata/`): Each backend domain has its own service module (e.g., `system/user.ts`, `system/role.ts`). Functions follow the pattern `export async function listUser(params) { return request<RobbyDataTable<SysUser>>('/system/user/list', { method: 'POST', requestType: 'form', data: params }); }`. Page components import these services, call them inside ProTable's `request` callback, and check `res.code === 0` before using the data.

**Page pattern**: CRUD pages (user, role, menu, dept, post, dict) all follow the same structure: `ProTable` with searchable columns, toolbar buttons wrapped in `<Auth>`, and `ModalForm` dialogs for add/edit. The ProTable's `actionRef` controls refresh after mutations. Tree pages (menu, dept) use `ProTable` in tree mode. Forms submit to `addXxx`/`updateXxx` services, then call `actionRef.current?.reload()`. Error handling is shared through the request error interceptor, so page code only needs to handle success paths.

**State management**: No Redux or Zustand. Global state lives in Umi's `initialState` (currentUser, roles, permissions). `@tanstack/react-query` is available via Umi's `reactQuery` plugin for server-state caching. Umi's `model` plugin supports lightweight hook-based models registered under `src/models/`.

**Styling**: Primary approach is `antd-style`'s `createStyles` (CSS-in-JS with dynamic theming). Tailwind CSS v4 is available as a utility layer. The global font is AlibabaSans loaded via CDN. The login page uses hand-written CSS with a glassmorphism effect and GSAP character animations.

**Build and deploy**: `max build` produces hashed static assets in `dist/`. The `exportStatic` config supports static file output. Nginx config (`nginx.conf`) and Dockerfile are provided for containerized deployment. A Cloudflare Worker deployment option exists in `cloudflare-worker/`.

### Frontend-Backend Integration

**Dev workflow**: The frontend dev server runs on port 8000. All requests to `/dev-api/*` are proxied (via `config/proxy.ts`) to `http://localhost:80` with the `/dev-api` prefix stripped. The backend runs on port 80 (configured in `application.yml`). The frontend's `request.baseURL` is set to `/dev-api` in dev and empty string in production (same-origin deployment).

**Auth integration**: The backend uses Shiro's session-based auth. After the user logs in via `POST /login` from the frontend, a session cookie is set. Subsequent requests include this cookie via `credentials: 'include'`. The `GET /getInfo` endpoint returns the current user, roles, and permissions — this data populates the frontend's RBAC system. Session expiry on the backend results in HTTP redirects to the login page or `code: "1"` responses, which the frontend intercepts to redirect the user.

**Data format contract**: All backend JSON responses follow `AjaxResult` structure: `{code: number, msg: string, data?: any}`. Paginated responses use `TableDataInfo`: `{code, msg, total: number, rows: any[]}`. The frontend service layer defines TypeScript interfaces matching these structures: `RobbyDataResult<T>` (data field is T), `RobbyDataTable<T>` (rows is T[]). Success is indicated by `code === 0`. Failure codes include `"1"` (string, not number) for unauthenticated, 403 for forbidden, and various error codes for business failures.

### Key Design Decisions

1. **POST bodies are URLSearchParams, not JSON**: The backend uses `@RequestParam` which binds to form-encoded data. The frontend's request interceptor automatically converts JSON to `URLSearchParams` to bridge this gap. When adding new API endpoints, ensure the backend controller uses `@RequestParam` or this conversion will break.

2. **Dual permission approach**: Permissions are checked at three layers — route config `access` (menu visibility), `onPageChange` via `routeAccess.ts` (URL-guard), and `<Auth>` component (UI elements). The `routeAccess.ts` map must be manually kept in sync with `routes.ts`.

3. **Session-based auth, not JWT**: The backend uses Shiro sessions with cookies. The frontend relies on `credentials: 'include'` and same-origin proxying (no CORS in dev). Token-based auth is not used.

4. **Frontend is separate but deployed together**: The React frontend is a separate build from the Java backend. In production, the built static files are served from the same origin as the backend (typically via Nginx or the backend's static resource serving), avoiding cross-origin issues.
