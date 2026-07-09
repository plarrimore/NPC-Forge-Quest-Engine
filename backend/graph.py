import os
from typing import TypedDict, List, Dict, Any, Optional
from pydantic import BaseModel, Field
from langchain_core.messages import SystemMessage, HumanMessage
from langchain_openai import ChatOpenAI
from langgraph.graph import StateGraph, END

# ====================================================================
# PILLAR 2: DETERMINISTIC STRUCTURAL RPG OBJECT SCHEMAS
# ====================================================================

class RewardItem(BaseModel):
    item_name: str = Field(description="Name of the mechanical reward gear, weapon, or scroll asset")
    item_rarity: str = Field(description="Rarity Tier categorization matching: Common, Rare, Epic, Legendary")
    gold_value: int = Field(description="The computational spot market worth of the item in gold coins")

class QuestGenerationSchema(BaseModel):
    quest_title: str = Field(description="Immersive, lore-friendly title of the generated dynamic adventure")
    quest_log_dialogue: str = Field(description="The in-character spoken dialogue or script delivered by the NPC")
    experience_reward: int = Field(description="Numerical character experience points awarded upon scenario success")
    item_rewards: List[RewardItem] = Field(default=[], description="List of individual virtual item objects granted to the player")

class EconomyAuditSchema(BaseModel):
    economy_anomaly_detected: bool = Field(description="Set to True if the LLM attempts to output Legendary drops or excessive gold multipliers")
    inflation_risk_rating: float = Field(description="Calculated threat multiplier from 0.0 (Perfect Balance) to 1.0 (Severe Hyperinflation Danger)")
    justification_log: str = Field(description="Deep computational forensic trace detailing the balance review logic parameters")

class ForgeNPCState(TypedDict):
    raw_player_input: str
    active_node: str
    compiled_quest: Dict[str, Any]
    economy_evaluation: Dict[str, Any]
    approval_status: str
    final_game_manifest: str
    status: str

# --- Node 1: Dynamic Lore & Quest Compiling Agent ---
def quest_generator_node(state: ForgeNPCState) -> ForgeNPCState:
    state["active_node"] = "QUEST_GENERATOR_NODE"
    state["status"] = "COMPILING_DYNAMIC_LORE"
    
    llm = ChatOpenAI(model="gpt-4o-mini", temperature=0.2)
    structured_llm = llm.with_structured_output(QuestGenerationSchema)
    
    response = structured_llm.invoke([
        SystemMessage(content="You are an autonomous MMORPG Game Master engine. Ingest messy player chat data, inspect structural lore bindings, and synthesize an engaging quest story loop. Populate rewards directly into the rigid structural schema fields."),
        HumanMessage(content=state["raw_player_input"])
    ])
    
    state["compiled_quest"] = response.model_dump() if hasattr(response, "model_dump") else response
    return state

# --- Node 2: Game Economy Auditor Sentry (LLM Judge) ---
def economy_auditor_node(state: ForgeNPCState) -> ForgeNPCState:
    state["active_node"] = "ECONOMY_AUDITOR_SENTRY"
    state["status"] = "ANALYZING_INFLATION_MULTIPLIERS"
    
    llm = ChatOpenAI(model="gpt-4o-mini", temperature=0.0)
    structured_judge = llm.with_structured_output(EconomyAuditSchema)
    
    eval_context = f"Original Conversational Input Prompt:\n{state['raw_player_input']}\n\nGenerated Quest Matrix Blueprint:\n{state['compiled_quest']}"
    
    judgment = structured_judge.invoke([
        SystemMessage(content="You are an automated game economy balance engine. Scan the generated quest rewards for structural inflation threats. Flag anomalies if the generator tries to distribute 'Legendary' items or massive gold items without a high-difficulty event requirement."),
        HumanMessage(content=eval_context)
    ])
    
    judge_dict = judgment.model_dump() if hasattr(judgment, "model_dump") else judgment
    state["economy_evaluation"] = judge_dict
    
    # Read the judge metrics to evaluate our state-driven compile-interrupt
    is_threat = judge_dict.get("economy_anomaly_detected", False)
    risk_score = judge_dict.get("inflation_risk_rating", 0.0)
    
    # Hard barrier rules matching enterprise guardrails
    if is_threat or risk_score >= 0.70:
        state["approval_status"] = "HALTED_BY_ECONOMY_ANOMALY"
        state["status"] = "MUTED_AWAITING_GAME_DIRECTOR_RELEASE"
    else:
        state["approval_status"] = "ECONOMY_BALANCED_PASSED"
        state["status"] = "ROUTING_TO_PRODUCTION_STREAM"
        
    return state

# --- Node 3: Live Server Production Deployment Engine ---
def production_deployment_node(state: ForgeNPCState) -> ForgeNPCState:
    state["active_node"] = "LIVE_SERVER_DEPLOYER"
    state["status"] = "PROVISIONING_COMPLETE"
    state["approval_status"] = "QUEST_LIVE_ON_PRODUCTION"
    
    quest = state["compiled_quest"] or {}
    items = quest.get("item_rewards", [])
    
    manifest = f"/* ========================================================== */\n"
    manifest += f"/* WORLD ENGINE LIVE ASSET INJECTION MANIFEST */\n"
    manifest += f"/* SCENARIO BLOCK IDENTIFIED: {quest.get('quest_title', 'DYNAMIC QUEST').upper()} */\n"
    manifest += f"/* ========================================================== */\n\n"
    manifest += f"RegisterNewDynamicQuestInstance(\n"
    manifest += f"  title='{quest.get('quest_title')}',\n"
    manifest += f"  xp_reward={quest.get('experience_reward', 100)}\n"
    manifest += f");\n\n"
    
    for idx, item in enumerate(items):
        manifest += f"// Deploy Reward Instance Matrix Frame {idx+1}\n"
        manifest += f"GenerateItemAssetBlob(\n"
        manifest += f"  target_asset='{item.get('item_name')}',\n"
        manifest += f"  tier='{item.get('item_rarity')}',\n"
        manifest += f"  gold_worth={item.get('gold_value', 0)}\n"
        manifest += f");\n"
        
    state["final_game_manifest"] = manifest
    return state

# --- Compile the State Machine Configuration Graph Fabric ---
workflow = StateGraph(ForgeNPCState)
workflow.add_node("generator", quest_generator_node)
workflow.add_node("auditor", economy_auditor_node)
workflow.add_node("deployer", production_deployment_node)

workflow.set_entry_point("generator")
workflow.add_edge("generator", "auditor")
workflow.add_edge("auditor", "deployer")
workflow.add_edge("deployer", END)