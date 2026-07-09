# ⚔️ NPC-Forge: Generative MMORPG Quest Engine & Economy Balancer

An enterprise-ready, autonomous game-master orchestration graph engineered with **LangGraph**, **FastAPI**, and **React/Tailwind CSS** backed by durable **PostgreSQL state persistence**.

The platform provides a solution to a massive bottleneck in modern game development: deploying generative, interactive world environments safely. It isolates volatile, creative large language models inside a rigid software loop that automatically formats player chats into uniform quest configurations, audits items via an **LLM-as-a-Judge economy sentry guardrail**, and runs a hard **Human-in-the-Loop compile interrupt** directly inside a relational database layer if a game-breaking exploit or hyperinflation risk is detected.

---

## 💎 Core AI Systems Engineering Pillars

### 1. Relational Database Persistence & Stateful Compile-Interrupts
NPC-Forge completely moves past fragile in-memory mock caching engines. It embeds an asynchronous relational transaction pool using `AsyncPostgresSaver`. When a dynamic generator attempt triggers a financial balance or item-rarity violation threshold, the graph leverages an `interrupt_before` compiler barrier to drop execution anchors. The engine completely freezes the running workflow mid-flight and serializes its state dictionary straight into a PostgreSQL container row. The thread can sit suspended indefinitely—surviving page refreshes, cluster teardowns, and server infrastructure crashes—until a Game Director manually triggers a code override release.

### 2. Rigid Structural Extraction & Object Mapping
To prevent unstructured, messy player dialog from contaminating core game servers, the architecture implements strict **Pydantic validation schemas** (`QuestGenerationSchema`) via OpenAI's structured output protocol. This forces generative text outputs straight into validated JSON matrices, parsing natural language into explicit item titles, experience caps (XP), and uniform gold-worth integers.

### 3. Forensic Economy Balance Audits (LLM-as-a-Judge)
Automated infrastructure requires strict validation traces before any dynamic programmatic action executes. The system features an independent **Economy Auditor Sentry** (`EconomyAuditSchema`) that cross-references generated loot parameters against original player chat prompts. It evaluates inflation risk scoring factors and compiles a forecasting log trace, blocking downstream script deployment nodes until game loop requirements clear.

---

## 🗺️ Architectural Graph Topology & Flow

```text
                  [ Chaotic Raw Player Conversational Chat Input ]
                                         │
                                         ▼
                         [ Node 1: Quest Generator Agent ]
                      (Maps Lore Text into Rigid Pydantic JSON)
                                         │
                                         ▼
                         [ Node 2: Economy Auditor Sentry ]
                      (LLM-as-a-Judge Balance Risk Assertion)
                                         │
                                         ▼
                     [ Is Inflation Risk >= 70% OR Rarity Violated? ]
                             │                              │
              ┌──────────────┴──────────────┐               │
              ▼ (Yes: Economic Threat Alert) │ (No: Safe)   │
┌────────────────────────────────────────┐  │               │
│   PERSISTENT TRANSACTION INTERRUPT     │  │               │
│ State Serialized to PostgreSQL Disk    │  │               │
│ Awaiting Game Director Manual Release  │  │               │
└──────────────┬─────────────────────────┘  │               │
               │ (Manual Clear Signal)      │               │
               ▼                            ▼               ▼
               [ Node 3: Live Server Production Asset Deployer ]
                (Synthesizes Server-side Database Asset Injections)
                                         │
                                         ▼
                                      [ END ]
