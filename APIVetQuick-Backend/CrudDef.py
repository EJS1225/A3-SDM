from sqlalchemy.orm import Session
from fastapi import HTTPException, status
from dbase import SessionLocal
from datetime import date
from validacao import buscar_viacep_por_endereco, consultar_viacep, validar_formato_cep
from modelos import (
    Tutores,
    Animais,
    Veterinarios,
    RegistroConsultas,
    RegistroVacinas,
    Enderecos,
    Especies,
    Racas,
)
from schemas import (TutoresCreate, AnimaisCreate, MicrochipUpdate, ConsultasCreate, VacinasCreate, )


# Dependency to get DB session
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# CRUD - TUTORES

def get_tutor(db: Session, id_tutores: int):
    return db.query(Tutores).filter(Tutores.id_tutores == id_tutores).first()


def get_tutores(db: Session, skip: int = 0, limit: int = 10):
    return db.query(Tutores).offset(skip).limit(limit).all()


def _resolver_endereco_tutor(
    db: Session,
    cep: str | None,
    numero_telefone: str | None = None,
    endereco_atual_id: int | None = None,
    logradouro: str | None = None,
    bairro: str | None = None,
    cidade: str | None = None,
    uf: str | None = None,
    codibge: str | None = None,
) -> tuple[str | None, int | None]:
    """Consulta o ViaCEP e preenche automaticamente os campos de Enderecos."""
    try:
        if cep:
            dados_cep = consultar_viacep(cep)
        elif any((logradouro, bairro, cidade, uf, codibge)):
            if not (logradouro and cidade and uf):
                raise HTTPException(
                    status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                    detail="Informe logradouro, cidade e UF para buscar o CEP automaticamente.",
                )
            resultados = buscar_viacep_por_endereco(uf, cidade, logradouro)
            if not resultados:
                raise HTTPException(
                    status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                    detail="Nenhum CEP foi encontrado para o endereço informado.",
                )
            if len(resultados) > 1:
                ceps = ", ".join(resultado.get("cep", "") for resultado in resultados)
                raise HTTPException(
                    status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                    detail=f"O endereço corresponde a mais de um CEP ({ceps}). Selecione um CEP.",
                )
            dados_cep = resultados[0]
            dados_cep["cep_limpo"] = validar_formato_cep(dados_cep.get("cep", ""))
        else:
            return None, None
    except HTTPException:
        raise
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=str(exc),
        ) from exc

    cep_limpo = dados_cep["cep_limpo"]

    endereco = None
    if endereco_atual_id is not None:
        endereco = db.query(Enderecos).filter(Enderecos.id_endereco == endereco_atual_id).first()

    if endereco is None:
        endereco = Enderecos()
        db.add(endereco)

    # Preenchimento automático com os dados retornados pelo ViaCEP
    endereco.logradouro = (dados_cep.get("logradouro") or "").strip()
    endereco.bairro = (dados_cep.get("bairro") or "").strip()
    endereco.cidade = (dados_cep.get("localidade") or "").strip()
    endereco.uf = (dados_cep.get("uf") or "").strip().upper()
    endereco.codibge = (dados_cep.get("ibge") or "").strip()

    if numero_telefone is not None:
        endereco.numero_telefone = numero_telefone

    db.flush()
    return cep_limpo, endereco.id_endereco


def create_tutores(db: Session, tutor: TutoresCreate):
    cep_limpo, endereco_id = _resolver_endereco_tutor(
        db=db,
        cep=tutor.cep,
        numero_telefone=tutor.numero_telefone,
        logradouro=tutor.logradouro,
        bairro=tutor.bairro,
        cidade=tutor.cidade,
        uf=tutor.uf,
        codibge=tutor.codibge,
    )
    db_tutor = Tutores(
        nome=tutor.nome,
        telefone=tutor.telefone,
        email=tutor.email,
        datanascimento=tutor.datanascimento,
        datacadastro=tutor.datacadastro,
        cadastroconfirmado=tutor.cadastroconfirmado,
        cpf_tutor=tutor.cpf_tutor,
        cep=cep_limpo,
        endereco_id=endereco_id,
    )
    db.add(db_tutor)
    db.commit()
    db.refresh(db_tutor)
    if db_tutor.endereco_obj is not None:
        db.refresh(db_tutor.endereco_obj)
    return db_tutor


def update_tutor(db: Session, id_tutores: int, tutor: TutoresCreate):
    db_tutor = get_tutor(db, id_tutores)
    if db_tutor is None:
        return None

    cep_limpo, endereco_id = _resolver_endereco_tutor(
        db=db,
        cep=tutor.cep,
        numero_telefone=tutor.numero_telefone,
        endereco_atual_id=db_tutor.endereco_id,
        logradouro=tutor.logradouro,
        bairro=tutor.bairro,
        cidade=tutor.cidade,
        uf=tutor.uf,
        codibge=tutor.codibge,
    )
    db_tutor.nome = tutor.nome
    db_tutor.telefone = tutor.telefone
    db_tutor.email = tutor.email
    db_tutor.datanascimento = tutor.datanascimento
    db_tutor.datacadastro = tutor.datacadastro
    db_tutor.cadastroconfirmado = tutor.cadastroconfirmado
    db_tutor.cpf_tutor = tutor.cpf_tutor
    db_tutor.cep = cep_limpo
    db_tutor.endereco_id = endereco_id
    db.commit()
    db.refresh(db_tutor)
    if db_tutor.endereco_obj is not None:
        db.refresh(db_tutor.endereco_obj)
    return db_tutor

def delete_tutor(db: Session, id_tutores: int):
    db_tutor = get_tutor(db, id_tutores)
    if db_tutor is None:
        return None

    endereco = db_tutor.endereco_obj
    endereco_id = db_tutor.endereco_id

    db.delete(db_tutor)
    db.flush()

    if endereco is not None and endereco_id is not None:
        outro_tutor = (
            db.query(Tutores)
            .filter(Tutores.endereco_id == endereco_id)
            .first()
        )
        if outro_tutor is None:
            db.delete(endereco)

    db.commit()
    return db_tutor

# CRUD - ANIMAIS

def _ensure_especie_raca(db: Session, especie_nome: str, raca_nome: str) -> None:
    especie_nome = especie_nome.strip()
    raca_nome = raca_nome.strip()
    if not especie_nome or not raca_nome:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Espécie e raça são obrigatórias.",
        )

    especie = db.query(Especies).filter(Especies.nome == especie_nome).first()
    if especie is None:
        db.add(Especies(nome=especie_nome, situacao="Ativo"))
        db.flush()

    raca = db.query(Racas).filter(Racas.nome == raca_nome).first()
    if raca is None:
        db.add(Racas(nome=raca_nome, especie_associada=especie_nome, situacao="Ativo"))
        db.flush()
    elif raca.especie_associada != especie_nome:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"A raça '{raca_nome}' já está associada a outra espécie.",
        )


def get_animal(db: Session, id_animais: int):
    return db.query(Animais).filter(Animais.id_animais == id_animais).first()


def get_animais(db: Session, skip: int = 0, limit: int = 10):
    return db.query(Animais).offset(skip).limit(limit).all()


def create_animais(db: Session, animal: AnimaisCreate):
    _ensure_especie_raca(db, animal.especie, animal.raca)
    db_animal = Animais(
        tutor=animal.tutor,
        nome=animal.nome,
        idade_estimada=animal.idade_estimada,
        sexo=animal.sexo,
        cor=animal.cor,
        peso_atual_kg=animal.peso_atual_kg,
        especie=animal.especie,
        raca=animal.raca,
        situacao=animal.situacao,
        id_rfid=animal.id_rfid,
        data_rfid_vinculo=animal.data_rfid_vinculo,
        vet_rfid_vinculo=animal.vet_rfid_vinculo,
    )
    db.add(db_animal)
    db.commit()
    db.refresh(db_animal)
    return db_animal


def update_animal(db: Session, id_animais: int, animal: AnimaisCreate):
    db_animal = get_animal(db, id_animais)
    if db_animal is None:
        return None
    _ensure_especie_raca(db, animal.especie, animal.raca)
    db_animal.tutor = animal.tutor
    db_animal.nome = animal.nome
    db_animal.idade_estimada = animal.idade_estimada
    db_animal.sexo = animal.sexo
    db_animal.cor = animal.cor
    db_animal.peso_atual_kg = animal.peso_atual_kg
    db_animal.especie = animal.especie
    db_animal.raca = animal.raca
    db_animal.situacao = animal.situacao
    db_animal.id_rfid = animal.id_rfid
    db_animal.data_rfid_vinculo = animal.data_rfid_vinculo
    db_animal.vet_rfid_vinculo = animal.vet_rfid_vinculo
    db.commit()
    db.refresh(db_animal)
    return db_animal


def delete_animal(db: Session, id_animais: int):
    db_animal = get_animal(db, id_animais)
    if db_animal is None:
        return None
    db.delete(db_animal)
    db.commit()
    return db_animal


# CRUD - MICROCHIP (RFID do Animal)

def validar_veterinario_e_rfid(
    db: Session,
    id_animais: int,
    id_rfid: int | None,
    vet_rfid_vinculo: int | None,
):
    if vet_rfid_vinculo is not None:
        vet = db.query(Veterinarios).filter(Veterinarios.id_vets == vet_rfid_vinculo).first()
        if vet is None:
            raise HTTPException(
                status_code=400,
                detail=f"Veterinário com id {vet_rfid_vinculo} não encontrado.",
            )

    if id_rfid is not None:
        animal_duplicado = (
            db.query(Animais)
            .filter(Animais.id_rfid == id_rfid, Animais.id_animais != id_animais)
            .first()
        )
        if animal_duplicado is not None:
            raise HTTPException(
                status_code=409,
                detail=f"O RFID {id_rfid} já está vinculado ao animal de id {animal_duplicado.id_animais}.",
            )


def get_microchip_animal(db: Session, id_animais: int):
    return get_animal(db, id_animais)


def create_or_update_microchip_animal(db: Session, id_animais: int, microchip: MicrochipUpdate):
    db_animal = get_animal(db, id_animais)
    if db_animal is None:
        return None

    if microchip.id_rfid is None:
        raise HTTPException(
            status_code=422,
            detail="O campo 'id_rfid' é obrigatório para vincular um microchip.",
        )

    validar_veterinario_e_rfid(
        db=db,
        id_animais=id_animais,
        id_rfid=microchip.id_rfid,
        vet_rfid_vinculo=microchip.vet_rfid_vinculo,
    )

    db_animal.id_rfid = microchip.id_rfid
    db_animal.data_rfid_vinculo = microchip.data_rfid_vinculo or date.today()
    db_animal.vet_rfid_vinculo = microchip.vet_rfid_vinculo
    db.commit()
    db.refresh(db_animal)
    return db_animal


def patch_microchip_animal(db: Session, id_animais: int, microchip: MicrochipUpdate):
    db_animal = get_animal(db, id_animais)
    if db_animal is None:
        return None

    update_data = microchip.model_dump(exclude_unset=True)
    if not update_data:
        raise HTTPException(
            status_code=422,
            detail="Envie ao menos um campo para atualização parcial.",
        )

    novo_id_rfid = update_data.get("id_rfid", db_animal.id_rfid)
    novo_vet = update_data.get("vet_rfid_vinculo", db_animal.vet_rfid_vinculo)
    validar_veterinario_e_rfid(
        db=db,
        id_animais=id_animais,
        id_rfid=novo_id_rfid if "id_rfid" in update_data else None,
        vet_rfid_vinculo=novo_vet if "vet_rfid_vinculo" in update_data else None,
    )
    for campo, valor in update_data.items():
        setattr(db_animal, campo, valor)
    if "data_rfid_vinculo" not in update_data and "id_rfid" in update_data and update_data["id_rfid"] is not None:
        db_animal.data_rfid_vinculo = date.today()
    db.commit()
    db.refresh(db_animal)
    return db_animal


def delete_microchip_animal(db: Session, id_animais: int):
    db_animal = get_animal(db, id_animais)
    if db_animal is None:
        return None
    db_animal.id_rfid = None
    db_animal.data_rfid_vinculo = None
    db_animal.vet_rfid_vinculo = None
    db.commit()
    db.refresh(db_animal)
    return db_animal


# CRUD - CONSULTAS

def get_consultas_animal(db: Session, id_animais: int, skip: int = 0, limit: int = 10):
    return (
        db.query(RegistroConsultas)
        .filter(RegistroConsultas.animal_atendido == id_animais)
        .offset(skip)
        .limit(limit)
        .all()
    )


def get_consulta(db: Session, id_consulta: int):
    return db.query(RegistroConsultas).filter(RegistroConsultas.id_consulta == id_consulta).first()


def get_consultas(db: Session, skip: int = 0, limit: int = 10):
    return db.query(RegistroConsultas).offset(skip).limit(limit).all()


def create_consultas(db: Session, consulta: ConsultasCreate):
    db_consulta = RegistroConsultas(
        animal_atendido=consulta.animal_atendido,
        vet_responsavel=consulta.vet_responsavel,
        datahora_atendimento=consulta.datahora_atendimento,
        motivo=consulta.motivo,
        anamnese=consulta.anamnese,
        sintomas=consulta.sintomas,
        diagnostico=consulta.diagnostico,
        tratamento=consulta.tratamento,
        prescr_medicam=consulta.prescr_medicam,
        peso_kg=consulta.peso_kg,
        temperatura=consulta.temperatura,
        obser=consulta.obser,
        situacao_atual=consulta.situacao_atual,
    )
    db.add(db_consulta)
    db.commit()
    db.refresh(db_consulta)
    return db_consulta


def update_consulta(db: Session, id_consulta: int, consulta: ConsultasCreate):
    db_consulta = get_consulta(db, id_consulta)
    if db_consulta is None:
        return None
    db_consulta.animal_atendido = consulta.animal_atendido
    db_consulta.vet_responsavel = consulta.vet_responsavel
    db_consulta.datahora_atendimento = consulta.datahora_atendimento
    db_consulta.motivo = consulta.motivo
    db_consulta.anamnese = consulta.anamnese
    db_consulta.sintomas = consulta.sintomas
    db_consulta.diagnostico = consulta.diagnostico
    db_consulta.tratamento = consulta.tratamento
    db_consulta.prescr_medicam = consulta.prescr_medicam
    db_consulta.peso_kg = consulta.peso_kg
    db_consulta.temperatura = consulta.temperatura
    db_consulta.obser = consulta.obser
    db_consulta.situacao_atual = consulta.situacao_atual
    db.commit()
    db.refresh(db_consulta)
    return db_consulta


def delete_consulta(db: Session, id_consulta: int):
    db_consulta = get_consulta(db, id_consulta)
    if db_consulta is None:
        return None
    db.delete(db_consulta)
    db.commit()
    return db_consulta


# CRUD - VACINAS

def get_vacinas_animal(db: Session, id_animais: int, skip: int = 0, limit: int = 10):
    return (
        db.query(RegistroVacinas)
        .filter(RegistroVacinas.animal_atendido == id_animais)
        .offset(skip)
        .limit(limit)
        .all()
    )


def get_vacina(db: Session, id_vacina: int):
    return db.query(RegistroVacinas).filter(RegistroVacinas.id_vacina == id_vacina).first()


def get_vacinas(db: Session, skip: int = 0, limit: int = 10):
    return db.query(RegistroVacinas).offset(skip).limit(limit).all()


def create_vacinas(db: Session, vacina: VacinasCreate):
    db_vacina = RegistroVacinas(
        animal_atendido=vacina.animal_atendido,
        vet_responsavel=vacina.vet_responsavel,
        nome_vacina=vacina.nome_vacina,
        tipo=vacina.tipo,
        fabricante=vacina.fabricante,
        lote=vacina.lote,
        data_vacina=vacina.data_vacina,
        dose_vacina=vacina.dose_vacina,
        via_aplicacao=vacina.via_aplicacao,
        data_prox_dose=vacina.data_prox_dose,
        validade_lote=vacina.validade_lote,
        observ=vacina.observ,
        situacao=vacina.situacao,
    )
    db.add(db_vacina)
    db.commit()
    db.refresh(db_vacina)
    return db_vacina


def update_vacina(db: Session, id_vacina: int, vacina: VacinasCreate):
    db_vacina = get_vacina(db, id_vacina)
    if db_vacina is None:
        return None
    db_vacina.animal_atendido = vacina.animal_atendido
    db_vacina.vet_responsavel = vacina.vet_responsavel
    db_vacina.nome_vacina = vacina.nome_vacina
    db_vacina.tipo = vacina.tipo
    db_vacina.fabricante = vacina.fabricante
    db_vacina.lote = vacina.lote
    db_vacina.data_vacina = vacina.data_vacina
    db_vacina.dose_vacina = vacina.dose_vacina
    db_vacina.via_aplicacao = vacina.via_aplicacao
    db_vacina.data_prox_dose = vacina.data_prox_dose
    db_vacina.validade_lote = vacina.validade_lote
    db_vacina.observ = vacina.observ
    db_vacina.situacao = vacina.situacao
    db.commit()
    db.refresh(db_vacina)
    return db_vacina


def delete_vacina(db: Session, id_vacina: int):
    db_vacina = get_vacina(db, id_vacina)
    if db_vacina is None:
        return None
    db.delete(db_vacina)
    db.commit()
    return db_vacina


