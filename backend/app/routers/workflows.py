from __future__ import annotations

from typing import Dict, List
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.database import get_db
from app.models import Edge, Node, Workflow
from app.schemas import (
    EdgeResponse,
    NodeResponse,
    WorkflowCreate,
    WorkflowListResponse,
    WorkflowResponse,
    WorkflowUpdate,
)
from app.services.mermaid_parser import parse_mermaid

router = APIRouter(prefix="/api/workflows", tags=["workflows"])


async def _get_workflow(db: AsyncSession, workflow_id: UUID) -> Workflow:
    result = await db.execute(
        select(Workflow)
        .where(Workflow.id == workflow_id)
        .options(selectinload(Workflow.nodes), selectinload(Workflow.edges))
    )
    workflow = result.scalar_one_or_none()
    if not workflow:
        raise HTTPException(status_code=404, detail="Workflow not found")
    return workflow


async def _parse_and_store(db: AsyncSession, workflow: Workflow) -> None:
    """Parse mermaid code into nodes/edges and persist them."""
    existing_edges = list(workflow.edges) if workflow.edges else []
    existing_nodes = list(workflow.nodes) if workflow.nodes else []

    for edge in existing_edges:
        await db.delete(edge)
    for node in existing_nodes:
        await db.delete(node)
    await db.flush()

    parsed = parse_mermaid(workflow.mermaid_code)

    node_map: Dict[str, Node] = {}
    for pn in parsed.nodes:
        node = Node(
            workflow_id=workflow.id,
            node_id=pn.node_id,
            label=pn.label,
            shape=pn.shape,
        )
        db.add(node)
        node_map[pn.node_id] = node

    await db.flush()

    for pe in parsed.edges:
        source = node_map.get(pe.source)
        target = node_map.get(pe.target)
        if not source or not target:
            continue
        edge = Edge(
            workflow_id=workflow.id,
            source_node_id=source.id,
            target_node_id=target.id,
            label=pe.label,
            edge_type=pe.edge_type,
        )
        db.add(edge)


@router.post("", response_model=WorkflowResponse, status_code=201)
async def create_workflow(
    payload: WorkflowCreate, db: AsyncSession = Depends(get_db)
):
    workflow = Workflow(
        name=payload.name,
        description=payload.description,
        mermaid_code=payload.mermaid_code,
    )
    db.add(workflow)
    await db.flush()

    workflow = await _get_workflow(db, workflow.id)
    await _parse_and_store(db, workflow)
    await db.commit()

    db.expunge_all()
    return await _get_workflow(db, workflow.id)


@router.get("", response_model=List[WorkflowListResponse])
async def list_workflows(db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Workflow)
        .options(selectinload(Workflow.nodes), selectinload(Workflow.edges))
        .order_by(Workflow.updated_at.desc())
    )
    workflows = result.scalars().all()

    return [
        WorkflowListResponse(
            id=w.id,
            name=w.name,
            description=w.description,
            created_at=w.created_at,
            updated_at=w.updated_at,
            node_count=len(w.nodes),
            edge_count=len(w.edges),
        )
        for w in workflows
    ]


@router.get("/{workflow_id}", response_model=WorkflowResponse)
async def get_workflow(workflow_id: UUID, db: AsyncSession = Depends(get_db)):
    return await _get_workflow(db, workflow_id)


@router.put("/{workflow_id}", response_model=WorkflowResponse)
async def update_workflow(
    workflow_id: UUID,
    payload: WorkflowUpdate,
    db: AsyncSession = Depends(get_db),
):
    workflow = await _get_workflow(db, workflow_id)

    if payload.name is not None:
        workflow.name = payload.name
    if payload.description is not None:
        workflow.description = payload.description
    if payload.mermaid_code is not None:
        workflow.mermaid_code = payload.mermaid_code
        await _parse_and_store(db, workflow)

    await db.commit()
    db.expunge_all()
    return await _get_workflow(db, workflow.id)


@router.delete("/{workflow_id}", status_code=204)
async def delete_workflow(workflow_id: UUID, db: AsyncSession = Depends(get_db)):
    workflow = await _get_workflow(db, workflow_id)
    await db.delete(workflow)
    await db.commit()


@router.get("/{workflow_id}/nodes", response_model=List[NodeResponse])
async def get_workflow_nodes(
    workflow_id: UUID, db: AsyncSession = Depends(get_db)
):
    workflow = await _get_workflow(db, workflow_id)
    return workflow.nodes


@router.get("/{workflow_id}/edges", response_model=List[EdgeResponse])
async def get_workflow_edges(
    workflow_id: UUID, db: AsyncSession = Depends(get_db)
):
    workflow = await _get_workflow(db, workflow_id)
    return workflow.edges
