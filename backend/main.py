from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from graph import workflow
from langgraph.checkpoint.postgres.aio import AsyncPostgresSaver
import os
import traceback

app = FastAPI(title="NPC-Forge Quest Engine Core API Server")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class QuestPayload(BaseModel):
    thread_id: str
    raw_chat_prompt: str

class DirectorApprovalPayload(BaseModel):
    thread_id: str

DB_URI = os.environ.get("DATABASE_URL", "postgresql://postgres:postgres@db:5432/npc_forge_db?sslmode=disable")

def parse_graph_context(state_snapshot) -> dict:
    if not state_snapshot or not state_snapshot.values:
        return {}
    d = state_snapshot.values
    return {
        "raw_player_input": d.get("raw_player_input") or "",
        "active_node": d.get("active_node") or "OFFLINE",
        "compiled_quest": d.get("compiled_quest") or {},
        "economy_evaluation": d.get("economy_evaluation") or {},
        "approval_status": d.get("approval_status") or "UNINITIALIZED",
        "final_game_manifest": d.get("final_game_manifest") or "",
        "status": d.get("status") or "IDLE"
    }

@app.get("/api/quest/snapshot/{thread_id}")
async def get_thread_snapshot(thread_id: str):
    config = {"configurable": {"thread_id": thread_id}}
    try:
        async with AsyncPostgresSaver.from_conn_string(DB_URI) as checkpointer:
            await checkpointer.setup()
            mesh = workflow.compile(checkpointer=checkpointer, interrupt_before=["deployer"])
            current_snapshot = await mesh.aget_state(config)
            return parse_graph_context(current_snapshot)
    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/quest/ingest")
async def ingest_player_dialogue(payload: QuestPayload):
    config = {"configurable": {"thread_id": payload.thread_id}}
    try:
        initial_inputs = {
            "raw_player_input": payload.raw_chat_prompt,
            "active_node": "DIALOGUE_TRIAGE_BOOT",
            "compiled_quest": {}, "economy_evaluation": {},
            "approval_status": "ANALYZING_BALANCE", "final_game_manifest": "",
            "status": "COMPILING"
        }
        
        async with AsyncPostgresSaver.from_conn_string(DB_URI) as checkpointer:
            await checkpointer.setup()
            mesh = workflow.compile(checkpointer=checkpointer, interrupt_before=["deployer"])
            await mesh.ainvoke(initial_inputs, config=config)
            current_snapshot = await mesh.aget_state(config)
            return parse_graph_context(current_snapshot)
            
    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/quest/approve")
async def manual_director_override(payload: DirectorApprovalPayload):
    config = {"configurable": {"thread_id": payload.thread_id}}
    try:
        async with AsyncPostgresSaver.from_conn_string(DB_URI) as checkpointer:
            await checkpointer.setup()
            mesh = workflow.compile(checkpointer=checkpointer, interrupt_before=["deployer"])
            
            current_snapshot = await mesh.aget_state(config)
            if not current_snapshot.values:
                raise HTTPException(status_code=404, detail="No active session memory found matching this game thread.")
                
            updated_values = current_snapshot.values
            updated_values["status"] = "GAME_DIRECTOR_OVERRIDE_GRANTED"
            
            await mesh.aupdate_state(config, updated_values)
            await mesh.ainvoke(None, config=config)
            
            final_snapshot = await mesh.aget_state(config)
            return parse_graph_context(final_snapshot)
            
    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))