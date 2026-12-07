
# realtime-websocket-server

Studi kasus pengembangan aplikasi perangkat lunak desktop cross-platform real-time menggunakan websocket server dengan pendekatan **3-Tier Architecture Pattern** (client-tier, application-tier, data-tier) dan **Layered Architecture Pattern** (presentation layer, business logic layer, data access layer, data source layer).

### 3-Tier Architecture Pattern + WebSocket Server

1. **Realtime Client-Tier (Java Swing)**  
   https://github.com/zaashendiooo/realtime-client-tier-swing
   - **Presentation Layer** (MVC Pattern)
     - model
     - view
     - controller
     - worker (background thread)
     - api

2. **Realtime Application-Tier (PHP Native)**  
   https://github.com/zaashendiooo/realtime-application-tier
   - **Business Logic Layer** (Service Layer Pattern)
     - services
     - core/App
     - core/Controller
     - controllers
   - **Data Access Layer** (DAO Pattern)
     - core/Model
     - models
     - config

3. **Data-Tier (DBMS MySQL)**  
   https://github.com/zaashendiooo/data-tier-mysql
   - **Data Source Layer**
     - Database Engine

4. **Realtime WebSocket Server (Node.js + WS)**  
   https://github.com/zaashendiooo/realtime-websocket-server
