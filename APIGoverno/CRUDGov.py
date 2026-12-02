from datetime import date
from fastapi import HTTPException, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from DataBase import SessionLocal
from ModelosGov import Animais, RegistroVacinas, Situacao2, TipoVacina
from SchemasGov import AnimaisCreate, VacinasCreate


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# CRUD - ANIMAIS

def criar_animal(db: Session, animal: AnimaisCreate) -> Animais:
    dados = animal.model_dump()
    if dados.get("especie") is not None:
        dados["especie"] = str(dados["especie"])
    if dados.get("raca") is not None:
        dados["raca"] = str(dados["raca"])

    db_animal = Animais(**dados)
    db.add(db_animal)
    try:
        db.commit()
        db.refresh(db_animal)
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Erro de integridade ao cadastrar animal (verifique se o nome ou id_rfid já existe).",
        )
    return db_animal


def obter_animal(db: Session, id_rfid: int) -> Animais:
    animal = db.query(Animais).filter(Animais.id_rfid == id_rfid).first()
    if not animal:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Animal com id_rfid {id_rfid} não encontrado.",
        )
    return animal


def listar_animais(
    db: Session,
    skip: int = 0,
    limit: int = 100,
    tutor_id: int | None = None,
    situacao: str | None = None,
) -> list[Animais]:
    query = db.query(Animais)
    if tutor_id is not None:
        query = query.filter(Animais.tutor_id == tutor_id)
    if situacao is not None:
        query = query.filter(Animais.situacao == situacao)
    return query.offset(skip).limit(limit).all()


def atualizar_animal(db: Session, id_rfid: int, dados_atualizacao: AnimaisCreate) -> Animais:
    animal = obter_animal(db, id_rfid)
    return _salvar_atualizacao_animal(db, animal, dados_atualizacao)


def atualizar_animal_por_id(db: Session, id_animais: int, dados_atualizacao: AnimaisCreate) -> Animais:
    animal = db.query(Animais).filter(Animais.id_animais == id_animais).first()
    if not animal:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Animal com id {id_animais} não encontrado.",
        )
    return _salvar_atualizacao_animal(db, animal, dados_atualizacao)


def _salvar_atualizacao_animal(
    db: Session,
    animal: Animais,
    dados_atualizacao: AnimaisCreate,
) -> Animais:
    dados = dados_atualizacao.model_dump()
    if dados.get("especie") is not None:
        dados["especie"] = str(dados["especie"])
    if dados.get("raca") is not None:
        dados["raca"] = str(dados["raca"])

    for campo, valor in dados.items():
        if hasattr(animal, campo):
            setattr(animal, campo, valor)
    try:
        db.commit()
        db.refresh(animal)
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Erro de integridade ao atualizar animal (verifique duplicidade de nome ou id_rfid).",
        )
    return animal


def deletar_animal(db: Session, id_rfid: int) -> dict:
    animal = obter_animal(db, id_rfid)
    try:
        db.delete(animal)
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Não é possível excluir o animal pois existem registros vinculados (como vacinas).",
        )
    return {"mensagem": f"Animal {id_rfid} removido com sucesso."}


# CRUD - REGISTRO DE VACINAS

def _validar_situacao_vacina(situacao: str) -> Situacao2:
    try:
        return Situacao2(situacao)
    except ValueError:
        for item in Situacao2:
            if item.value.lower() == str(situacao).lower():
                return item
        valores_validos = [item.value for item in Situacao2]
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"Situação inválida '{situacao}'. Valores permitidos: {valores_validos}.",
        )


def _normalizar_dados_vacina(dados: dict) -> dict:
    dados["situacoo"] = _validar_situacao_vacina(dados["situacoo"])
    return dados


def _filtro_antirrabica():
    return RegistroVacinas.tipo == TipoVacina.antirrabica


def criar_registro_vacina(db: Session, vacina: VacinasCreate) -> RegistroVacinas:
    dados = _normalizar_dados_vacina(vacina.model_dump())
    db_vacina = RegistroVacinas(**{k: v for k, v in dados.items() if hasattr(RegistroVacinas, k)})
    db.add(db_vacina)
    try:
        db.commit()
        db.refresh(db_vacina)
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Erro de integridade ao registrar vacina (verifique animal_atendido e vet_responsavel).",
        )
    return db_vacina


def obter_registro_vacina(db: Session, id_vacina: int) -> RegistroVacinas:
    vacina = db.query(RegistroVacinas).filter(RegistroVacinas.id_vacina == id_vacina).first()
    if not vacina:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Registro de vacina com id {id_vacina} não encontrado.",
        )
    return vacina


def listar_registros_vacinas(
    db: Session,
    skip: int = 0,
    limit: int = 100,
    animal_atendido: int | None = None,
    vet_responsavel: int | None = None,
    situacao: str | None = None,
) -> list[RegistroVacinas]:
    query = db.query(RegistroVacinas)
    if animal_atendido is not None:
        query = query.filter(RegistroVacinas.animal_atendido == animal_atendido)
    if vet_responsavel is not None:
        query = query.filter(RegistroVacinas.vet_responsavel == vet_responsavel)
    if situacao is not None:
        enum_situacao = _validar_situacao_vacina(situacao)
        query = query.filter(RegistroVacinas.situacoo == enum_situacao)
    return query.offset(skip).limit(limit).all()


def atualizar_registro_vacina(
    db: Session,
    id_vacina: int,
    dados_atualizacao: VacinasCreate,
) -> RegistroVacinas:
    vacina = obter_registro_vacina(db, id_vacina)
    dados = _normalizar_dados_vacina(dados_atualizacao.model_dump())

    for campo, valor in dados.items():
        if hasattr(vacina, campo):
            setattr(vacina, campo, valor)
    try:
        db.commit()
        db.refresh(vacina)
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Erro de integridade ao atualizar registro de vacina.",
        )
    return vacina


def deletar_registro_vacina(db: Session, id_vacina: int) -> dict:
    vacina = obter_registro_vacina(db, id_vacina)
    db.delete(vacina)
    db.commit()
    return {"mensagem": f"Registro de vacina {id_vacina} removido com sucesso."}


def listar_vacinacoes_antirrabicas(
    db: Session,
    skip: int = 0,
    limit: int = 100,
    animal_atendido: int | None = None,
    vet_responsavel: int | None = None,
    situacao: str | None = None,
    data_vacina: date | None = None,
) -> list[RegistroVacinas]:
    query = db.query(RegistroVacinas).filter(_filtro_antirrabica())
    if animal_atendido is not None:
        query = query.filter(RegistroVacinas.animal_atendido == animal_atendido)
    if vet_responsavel is not None:
        query = query.filter(RegistroVacinas.vet_responsavel == vet_responsavel)
    if situacao is not None:
        enum_situacao = _validar_situacao_vacina(situacao)
        query = query.filter(RegistroVacinas.situacoo == enum_situacao)
    if data_vacina is not None:
        query = query.filter(RegistroVacinas.data_vacina == data_vacina)
    return query.offset(skip).limit(limit).all()


def obter_vacinacao_antirrabica(db: Session, id_vacina: int) -> RegistroVacinas:
    vacina = (
        db.query(RegistroVacinas)
        .filter(
            RegistroVacinas.id_vacina == id_vacina,
            _filtro_antirrabica(),
        )
        .first()
    )
    if not vacina:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Vacinação antirrábica com id {id_vacina} não encontrada.",
        )
    return vacina