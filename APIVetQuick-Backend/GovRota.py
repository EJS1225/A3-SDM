from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from CrudDef import get_db
from modelos import Veterinarios
from GovSync import (
    sincronizar_animal,
    sincronizar_lote_antirrabicas,
    sincronizar_vacina_antirrabica,
)
from auth import get_current_veterinario

router = APIRouter(prefix="/api/sync/governo", tags=["Sincronização Governo"])


@router.post("/animais/{id_animais}", status_code=status.HTTP_200_OK)
def sync_animal_endpoint(
    id_animais: int,
    db: Session = Depends(get_db),
    _: Veterinarios = Depends(get_current_veterinario),
):
    return sincronizar_animal(db, id_animais)

@router.post("/vacinas/{id_vacina}", status_code=status.HTTP_200_OK)
def sync_vacina_endpoint(
    id_vacina: int,
    db: Session = Depends(get_db),
    _: Veterinarios = Depends(get_current_veterinario),
):
    return sincronizar_vacina_antirrabica(db, id_vacina)


@router.post("/vacinas-antirrabicas/lote", status_code=status.HTTP_200_OK)
def sync_lote_antirrabicas_endpoint(
    db: Session = Depends(get_db),
    _: Veterinarios = Depends(get_current_veterinario),
):
    return sincronizar_lote_antirrabicas(db)