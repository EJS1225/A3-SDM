from datetime import datetime
from fastapi import HTTPException, status
from sqlalchemy.orm import Session
from GovClient import GovApiClient
from modelos import Animais, RegistroVacinas, Tipo
import logging
from dbase import SessionLocal

logger = logging.getLogger("gov_sync")


def _eh_antirrabica(vacina: RegistroVacinas) -> bool:
    tipo_valor = vacina.tipo.value if hasattr(vacina.tipo, "value") else vacina.tipo
    return tipo_valor == Tipo.antirrabica.value


def _animal_to_gov_payload(animal: Animais) -> dict:
    if animal.id_rfid is None:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"O animal {animal.id_animais} ({animal.nome}) não possui id_rfid vinculado para sincronizar com o governo.",
        )
    if animal.data_rfid_vinculo is None:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"O animal {animal.id_animais} ({animal.nome}) não possui data de vínculo RFID.",
        )
    if animal.vet_rfid_vinculo is None:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"O animal {animal.id_animais} ({animal.nome}) não possui veterinário responsável pelo vínculo RFID.",
        )

    data_rfid_vinculo = animal.data_rfid_vinculo
    if isinstance(data_rfid_vinculo, datetime):
        data_rfid_vinculo = data_rfid_vinculo.date()

    return {
        "tutor_id": animal.tutor,
        "nome_tutor": animal.nome_tutor,
        "nome": animal.nome,
        "idade_estimada": animal.idade_estimada,
        "sexo": animal.sexo,
        "cor": animal.cor,
        "peso_atual_kg": animal.peso_atual_kg,
        "especie": animal.especie,
        "raca": animal.raca,
        "situacao": animal.situacao,
        "id_rfid": animal.id_rfid,
        "data_rfid_vinculo": data_rfid_vinculo.isoformat(),
        "vet_rfid_vinculo": animal.vet_rfid_vinculo,
        "nome_vet_rfid": animal.vet_rfid_obj.nome if animal.vet_rfid_obj else None,
    }


def _vacina_to_gov_payload(vacina: RegistroVacinas, id_animal_gov: int) -> dict:
    if not _eh_antirrabica(vacina):
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"A vacina {vacina.id_vacina} não é antirrábica (tipo={vacina.tipo}).",
        )
    tipo_valor = vacina.tipo.value if hasattr(vacina.tipo, "value") else str(vacina.tipo)
    situacao_valor = vacina.situacao.value if hasattr(vacina.situacao, "value") else str(vacina.situacao)
    return {
        "animal_atendido": id_animal_gov,
        "vet_responsavel": vacina.vet_responsavel,
        "nome": vacina.nome_vacina,
        "tipo": tipo_valor,
        "fabricante": vacina.fabricante,
        "lote": vacina.lote,
        "data_vacina": vacina.data_vacina.isoformat() if vacina.data_vacina else None,
        "dose": vacina.dose_vacina,
        "via_aplicacao": vacina.via_aplicacao,
        "data_prox_dose": vacina.data_prox_dose.isoformat() if vacina.data_prox_dose else None,
        "validade_lote": vacina.validade_lote.isoformat() if vacina.validade_lote else None,
        "observ": vacina.observ,
        "situacoo": situacao_valor,
    }


def sincronizar_animal(db: Session, id_animais: int, client: GovApiClient | None = None) -> dict:
    client = client or GovApiClient()
    animal = db.query(Animais).filter(Animais.id_animais == id_animais).first()
    if not animal:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Animal não encontrado no VetQuick.")

    payload = _animal_to_gov_payload(animal)
    existente = client.buscar_animal_por_rfid(animal.id_rfid)

    if existente is None:
        resultado = client.criar_animal(payload)
        acao = "criado"
    else:
        id_gov = existente.get("id_rfid", animal.id_rfid)
        resultado = client.atualizar_animal(id_gov, payload)
        acao = "atualizado"

    return {
        "acao": acao,
        "id_animais": animal.id_animais,
        "id_rfid": animal.id_rfid,
        "dados_gov": resultado,
    }


def sincronizar_vacina_antirrabica(db: Session, id_vacina: int, client: GovApiClient | None = None) -> dict:
    client = client or GovApiClient()
    vacina = db.query(RegistroVacinas).filter(RegistroVacinas.id_vacina == id_vacina).first()
    if not vacina:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Registro de vacina não encontrado no VetQuick.")

    animal_sincronizado = sincronizar_animal(db, vacina.animal_atendido, client=client)
    id_animal_gov = animal_sincronizado["dados_gov"].get("id_animais")
    if id_animal_gov is None:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="A API Governamental não retornou o ID do animal sincronizado.",
        )

    payload = _vacina_to_gov_payload(vacina, id_animal_gov)
    candidatas = client.listar_vacinas_antirrabicas(
        animal_atendido=id_animal_gov,
        data_vacina=vacina.data_vacina.isoformat() if vacina.data_vacina else None,
    )
    correspondente = next(
        (
            item
            for item in candidatas
            if item.get("lote") == payload["lote"]
            and item.get("nome") == payload["nome"]
            and item.get("tipo") == payload["tipo"]
        ),
        None,
    )

    if correspondente is None:
        resultado = client.criar_vacina_antirrabica(payload)
        acao = "criado"
    else:
        resultado = client.atualizar_vacina_antirrabica(correspondente["id_vacina"], payload)
        acao = "atualizado"

    return {"acao": acao, "id_vacina": vacina.id_vacina, "dados_gov": resultado}


def sincronizar_lote_antirrabicas(db: Session, client: GovApiClient | None = None) -> dict:
    client = client or GovApiClient()
    vacinas = (
        db.query(RegistroVacinas)
        .filter(RegistroVacinas.tipo == Tipo.antirrabica)
        .all()
    )
    sucessos = []
    falhas = []

    for vacina in vacinas:
        try:
            sucessos.append(sincronizar_vacina_antirrabica(db, vacina.id_vacina, client=client))
        except HTTPException as exc:
            falhas.append({"id_vacina": vacina.id_vacina, "erro": exc.detail})

    return {
        "total_encontradas": len(vacinas),
        "sincronizadas": len(sucessos),
        "falhas": len(falhas),
        "detalhes_sucesso": sucessos,
        "detalhes_falha": falhas,
    }


def _rodar_sync_animal_bg(id_animais: int) -> None:
    db = SessionLocal()
    try:
        sincronizar_animal(db, id_animais)
        logger.info("Animal %s sincronizado com a API Gov.", id_animais)
    except Exception as exc:
        logger.warning("Falha ao sincronizar animal %s com a API Gov: %s", id_animais, exc)
    finally:
        db.close()


def _rodar_sync_vacina_bg(id_vacina: int) -> None:
    db = SessionLocal()
    try:
        sincronizar_vacina_antirrabica(db, id_vacina)
        logger.info("Vacina %s sincronizada com a API Gov.", id_vacina)
    except Exception as exc:
        logger.warning("Falha ao sincronizar vacina %s com a API Gov: %s", id_vacina, exc)
    finally:
        db.close()


def agendar_sync_animal(background_tasks, id_animais: int, id_rfid: int | None) -> None:
    if id_rfid is not None:
        background_tasks.add_task(_rodar_sync_animal_bg, id_animais)


def agendar_sync_vacina(background_tasks, id_vacina: int, tipo: Tipo | str | None) -> None:
    tipo_valor = tipo.value if hasattr(tipo, "value") else tipo
    if tipo_valor == Tipo.antirrabica.value:
        background_tasks.add_task(_rodar_sync_vacina_bg, id_vacina)