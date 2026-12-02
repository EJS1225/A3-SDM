from pathlib import Path

from fastapi import FastAPI, HTTPException, Depends, BackgroundTasks, Cookie
from rota_auth import router as rota_auth_router
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, RedirectResponse
from fastapi.staticfiles import StaticFiles
from sqlalchemy.orm import Session
from modelos import Especies, Racas, Veterinarios
from GovRota import router as gov_sync_router
from GovSync import agendar_sync_animal
from auth import (
    ACCESS_TOKEN_COOKIE,
    ACCESS_TOKEN_COOKIE_SECURE,
    get_current_veterinario,
    get_veterinario_from_token,
)
from validacao import buscar_viacep_por_endereco, consultar_viacep

from schemas import (
    TutoresCreate,
    TutoresResponse,
    VeterinarioListResponse,
    AnimaisCreate,
    AnimaisResponse,
    MicrochipUpdate,
    MicrochipResponse,
    ConsultasCreate,
    ConsultasResponse,
    VacinasCreate,
    VacinasResponse,
)

from CrudDef import (
    get_db,
    get_tutores,
    get_tutor,
    create_tutores,
    update_tutor,
    delete_tutor,
    get_animais,
    get_animal,
    create_animais,
    update_animal,
    delete_animal,
    get_microchip_animal,
    create_or_update_microchip_animal,
    patch_microchip_animal,
    delete_microchip_animal,
    get_consultas,
    get_consultas_animal,
    create_consultas,
    update_consulta,
    delete_consulta,
    get_vacinas,
    get_vacina,
    get_vacinas_animal,
    create_vacinas,
    update_vacina,
    delete_vacina,
    get_consulta,
)

# FASTAPI APP & ENDPOINTS

app = FastAPI(title="VetQuick", description="API VetQuick", version="1.0.0")
app.include_router(gov_sync_router)


app.include_router(rota_auth_router)

AUTH_REQUIRED = [Depends(get_current_veterinario)]


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Tutores ---
# --- Tutores ---
@app.get("/api/cep/busca", dependencies=AUTH_REQUIRED)
def buscar_cep_por_endereco_endpoint(uf: str, cidade: str, logradouro: str):
    try:
        resultados = buscar_viacep_por_endereco(uf, cidade, logradouro)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc

    return [
        {
            "cep": resultado.get("cep") or "",
            "logradouro": resultado.get("logradouro") or "",
            "bairro": resultado.get("bairro") or "",
            "cidade": resultado.get("localidade") or "",
            "uf": resultado.get("uf") or "",
            "codibge": resultado.get("ibge") or "",
        }
        for resultado in resultados
    ]


@app.get("/api/cep/{cep}", dependencies=AUTH_REQUIRED)
def get_endereco_cep_endpoint(cep: str):
    try:
        dados = consultar_viacep(cep)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc

    return {
        "cep": dados["cep_limpo"],
        "logradouro": dados.get("logradouro") or "",
        "bairro": dados.get("bairro") or "",
        "cidade": dados.get("localidade") or "",
        "uf": dados.get("uf") or "",
        "codibge": dados.get("ibge") or "",
    }


@app.get("/api/tutores/", response_model=list[TutoresResponse], dependencies=AUTH_REQUIRED)
def get_tutores_endpoint(skip: int = 0, limit: int = 10, db: Session = Depends(get_db)):
    return get_tutores(db, skip=skip, limit=limit)


@app.get("/api/tutores/{id_tutores}", response_model=TutoresResponse, dependencies=AUTH_REQUIRED)
def get_tutor_endpoint(id_tutores: int, db: Session = Depends(get_db)):
    db_tutor = get_tutor(db, id_tutores)
    if db_tutor is None:
        raise HTTPException(status_code=404, detail="Tutor not found")
    return db_tutor


@app.post("/api/tutores/", response_model=TutoresResponse, dependencies=AUTH_REQUIRED)
def create_tutores_endpoint(tutor: TutoresCreate, db: Session = Depends(get_db)):
    return create_tutores(db, tutor)


@app.put("/api/tutores/{id_tutores}", response_model=TutoresResponse, dependencies=AUTH_REQUIRED)
def update_tutor_endpoint(id_tutores: int, tutor: TutoresCreate, db: Session = Depends(get_db)):
    db_tutor = update_tutor(db, id_tutores, tutor)
    if db_tutor is None:
        raise HTTPException(status_code=404, detail="Tutor not found")
    return db_tutor


@app.delete("/api/tutores/{id_tutores}", response_model=TutoresResponse, dependencies=AUTH_REQUIRED)
def delete_tutor_endpoint(id_tutores: int, db: Session = Depends(get_db)):
    db_tutor = get_tutor(db, id_tutores)
    if db_tutor is None:
        raise HTTPException(status_code=404, detail="Tutor not found")

    resposta = TutoresResponse.model_validate(db_tutor)
    deletado = delete_tutor(db, id_tutores)
    if deletado is None:
        raise HTTPException(status_code=404, detail="Tutor not found")

    return resposta


@app.get("/api/especies/", dependencies=AUTH_REQUIRED)
def get_especies_endpoint(db: Session = Depends(get_db)):
    especies = (
        db.query(Especies.nome, Especies.situacao, Especies.descricao)
        .order_by(Especies.nome)
        .all()
    )
    return [
        {
            "nome": nome,
            "situacao": situacao,
            "descricao": descricao,
        }
        for nome, situacao, descricao in especies
    ]


@app.get(
    "/api/veterinarios/",
    response_model=list[VeterinarioListResponse],
    dependencies=AUTH_REQUIRED,
)
def get_veterinarios_options_endpoint(db: Session = Depends(get_db)):
    veterinarios = (
        db.query(
            Veterinarios.id_vets,
            Veterinarios.nome,
            Veterinarios.email,
            Veterinarios.ativo,
        )
        .order_by(Veterinarios.nome)
        .all()
    )
    return [
        {
            "id_vets": id_vets,
            "nome": nome,
            "email": email,
            "ativo": ativo,
        }
        for id_vets, nome, email, ativo in veterinarios
    ]


@app.get("/api/racas/", dependencies=AUTH_REQUIRED)
def get_racas_endpoint(especie: str, db: Session = Depends(get_db)):
    racas = (
        db.query(Racas.nome, Racas.situacao, Racas.descricao)
        .filter(Racas.especie_associada == especie)
        .order_by(Racas.nome)
        .all()
    )
    return [
        {
            "nome": nome,
            "situacao": situacao,
            "descricao": descricao,
        }
        for nome, situacao, descricao in racas
    ]


# --- Animais ---
@app.get("/api/animais/", response_model=list[AnimaisResponse], dependencies=AUTH_REQUIRED)
def get_animais_list_endpoint(skip: int = 0, limit: int = 10, db: Session = Depends(get_db)):
    return get_animais(db, skip=skip, limit=limit)


@app.get("/api/animais/{id_animais}", response_model=AnimaisResponse, dependencies=AUTH_REQUIRED)
def get_animais_endpoint(id_animais: int, db: Session = Depends(get_db)):
    db_animal = get_animal(db, id_animais)
    if db_animal is None:
        raise HTTPException(status_code=404, detail="Animal not found")
    return db_animal


@app.post("/api/animais/", response_model=AnimaisResponse, dependencies=AUTH_REQUIRED)
def create_animais_endpoint(
    animal: AnimaisCreate,
    db: Session = Depends(get_db),
):
    return create_animais(db, animal)


@app.put("/api/animais/{id_animais}", response_model=AnimaisResponse, dependencies=AUTH_REQUIRED)
def update_animal_endpoint(
    id_animais: int,
    animal: AnimaisCreate,
    db: Session = Depends(get_db),
):
    db_animal = update_animal(db, id_animais, animal)
    if db_animal is None:
        raise HTTPException(status_code=404, detail="Animal not found")
    return db_animal


@app.delete("/api/animais/{id_animais}", response_model=AnimaisResponse, dependencies=AUTH_REQUIRED)
def delete_animal_endpoint(id_animais: int, db: Session = Depends(get_db)):
    db_animal = delete_animal(db, id_animais)
    if db_animal is None:
        raise HTTPException(status_code=404, detail="Animal not found")
    return db_animal


# --- Microchip ---
@app.get("/api/animais/{id_animais}/microchip", response_model=MicrochipResponse, dependencies=AUTH_REQUIRED)
def get_microchip_animal_endpoint(id_animais: int, db: Session = Depends(get_db)):
    db_animal = get_microchip_animal(db, id_animais)
    if db_animal is None:
        raise HTTPException(status_code=404, detail="Animal not found")
    return db_animal


@app.post("/api/animais/{id_animais}/microchip", response_model=MicrochipResponse, status_code=201, dependencies=AUTH_REQUIRED)
def create_microchip_animal_endpoint(
    id_animais: int,
    microchip: MicrochipUpdate,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
):
    db_animal = create_or_update_microchip_animal(db, id_animais, microchip)
    if db_animal is None:
        raise HTTPException(status_code=404, detail="Animal not found")
    agendar_sync_animal(background_tasks, db_animal.id_animais, db_animal.id_rfid)
    return db_animal


@app.put("/api/animais/{id_animais}/microchip", response_model=MicrochipResponse, dependencies=AUTH_REQUIRED)
def update_microchip_animal_endpoint(
    id_animais: int,
    microchip: MicrochipUpdate,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
):
    db_animal = create_or_update_microchip_animal(db, id_animais, microchip)
    if db_animal is None:
        raise HTTPException(status_code=404, detail="Animal not found")
    agendar_sync_animal(background_tasks, db_animal.id_animais, db_animal.id_rfid)
    return db_animal


@app.patch("/api/animais/{id_animais}/microchip", response_model=MicrochipResponse, dependencies=AUTH_REQUIRED)
def patch_microchip_animal_endpoint(
    id_animais: int,
    microchip: MicrochipUpdate,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
):
    db_animal = patch_microchip_animal(db, id_animais, microchip)
    if db_animal is None:
        raise HTTPException(status_code=404, detail="Animal not found")
    agendar_sync_animal(background_tasks, db_animal.id_animais, db_animal.id_rfid)
    return db_animal


@app.delete("/api/animais/{id_animais}/microchip", response_model=MicrochipResponse, dependencies=AUTH_REQUIRED)
def delete_microchip_animal_endpoint(id_animais: int, db: Session = Depends(get_db)):
    db_animal = delete_microchip_animal(db, id_animais)
    if db_animal is None:
        raise HTTPException(status_code=404, detail="Animal not found")
    return db_animal


# --- Consultas ---
@app.get("/api/animais/{id_animais}/consultas", response_model=list[ConsultasResponse], dependencies=AUTH_REQUIRED)
def get_consultas_animal_endpoint(
    id_animais: int,
    skip: int = 0,
    limit: int = 10,
    db: Session = Depends(get_db),
):
    db_animal = get_animal(db, id_animais)
    if db_animal is None:
        raise HTTPException(status_code=404, detail="Animal not found")
    return get_consultas_animal(db, id_animais=id_animais, skip=skip, limit=limit)


@app.get("/api/consultas/", response_model=list[ConsultasResponse], dependencies=AUTH_REQUIRED)
def get_consultas_endpoint(skip: int = 0, limit: int = 10, db: Session = Depends(get_db)):
    return get_consultas(db, skip=skip, limit=limit)


@app.get("/api/consultas/{id_consulta}", response_model=ConsultasResponse, dependencies=AUTH_REQUIRED)
def get_consulta_endpoint(id_consulta: int, db: Session = Depends(get_db)):
    db_consulta = get_consulta(db, id_consulta)
    if db_consulta is None:
        raise HTTPException(status_code=404, detail="Consulta not found")
    return db_consulta


@app.post("/api/consultas/", response_model=ConsultasResponse, dependencies=AUTH_REQUIRED)
def create_consultas_endpoint(consulta: ConsultasCreate, db: Session = Depends(get_db)):
    return create_consultas(db, consulta)


@app.put("/api/consultas/{id_consulta}", response_model=ConsultasResponse, dependencies=AUTH_REQUIRED)
def update_consulta_endpoint(
    id_consulta: int,
    consulta: ConsultasCreate,
    db: Session = Depends(get_db),
):
    db_consulta = update_consulta(db, id_consulta, consulta)
    if db_consulta is None:
        raise HTTPException(status_code=404, detail="Consulta not found")
    return db_consulta


@app.delete("/api/consultas/{id_consulta}", response_model=ConsultasResponse, dependencies=AUTH_REQUIRED)
def delete_consulta_endpoint(id_consulta: int, db: Session = Depends(get_db)):
    db_consulta = delete_consulta(db, id_consulta)
    if db_consulta is None:
        raise HTTPException(status_code=404, detail="Consulta not found")
    return db_consulta


# --- Vacinas ---
@app.get("/api/animais/{id_animais}/vacinas", response_model=list[VacinasResponse], dependencies=AUTH_REQUIRED)
def get_vacinas_animal_endpoint(
    id_animais: int,
    skip: int = 0,
    limit: int = 10,
    db: Session = Depends(get_db),
):
    db_animal = get_animal(db, id_animais)
    if db_animal is None:
        raise HTTPException(status_code=404, detail="Animal not found")
    return get_vacinas_animal(db, id_animais=id_animais, skip=skip, limit=limit)


@app.get("/api/vacinas/", response_model=list[VacinasResponse], dependencies=AUTH_REQUIRED)
def get_vacinas_endpoint(skip: int = 0, limit: int = 10, db: Session = Depends(get_db)):
    return get_vacinas(db, skip=skip, limit=limit)


@app.get("/api/vacinas/{id_vacinas}", response_model=VacinasResponse, dependencies=AUTH_REQUIRED)
def get_vacina_endpoint(id_vacinas: int, db: Session = Depends(get_db)):
    db_vacina = get_vacina(db, id_vacinas)
    if db_vacina is None:
        raise HTTPException(status_code=404, detail="Vacina not found")
    return db_vacina


@app.post("/api/vacinas/", response_model=VacinasResponse, dependencies=AUTH_REQUIRED)
def create_vacinas_endpoint(
    vacina: VacinasCreate,
    db: Session = Depends(get_db),
):
    return create_vacinas(db, vacina)


@app.put("/api/vacinas/{id_vacina}", response_model=VacinasResponse, dependencies=AUTH_REQUIRED)
def update_vacina_endpoint(
    id_vacina: int,
    vacina: VacinasCreate,
    db: Session = Depends(get_db),
):
    db_vacina = update_vacina(db, id_vacina, vacina)
    if db_vacina is None:
        raise HTTPException(status_code=404, detail="Vacina not found")
    return db_vacina


@app.delete("/api/vacinas/{id_vacina}", response_model=VacinasResponse, dependencies=AUTH_REQUIRED)
def delete_vacina_endpoint(id_vacina: int, db: Session = Depends(get_db)):
    db_vacina = delete_vacina(db, id_vacina)
    if db_vacina is None:
        raise HTTPException(status_code=404, detail="Vacina not found")
    return db_vacina


frontend_directory = Path(__file__).resolve().parent.parent / "FronteEnd-VetQuick" / "src"


@app.get("/", include_in_schema=False)
def pagina_login_endpoint(
    access_token: str | None = Cookie(default=None, alias=ACCESS_TOKEN_COOKIE),
    db: Session = Depends(get_db),
):
    if access_token:
        try:
            get_veterinario_from_token(access_token, db)
        except HTTPException:
            response = FileResponse(
                frontend_directory / "index.html",
                headers={"Cache-Control": "no-store"},
            )
            response.delete_cookie(
                key=ACCESS_TOKEN_COOKIE,
                httponly=True,
                secure=ACCESS_TOKEN_COOKIE_SECURE,
                samesite="lax",
                path="/",
            )
            return response
        return RedirectResponse("/pagina_inicial", status_code=303)

    return FileResponse(
        frontend_directory / "index.html",
        headers={"Cache-Control": "no-store"},
    )


@app.get("/pagina_inicial", include_in_schema=False)
@app.get("/pagina_inicial.html", include_in_schema=False)
def pagina_inicial_endpoint(
    access_token: str | None = Cookie(default=None, alias=ACCESS_TOKEN_COOKIE),
    db: Session = Depends(get_db),
):
    if access_token:
        try:
            get_veterinario_from_token(access_token, db)
        except HTTPException:
            pass
        else:
            return FileResponse(
                frontend_directory / "pagina_inicial.html",
                headers={"Cache-Control": "no-store"},
            )

    response = RedirectResponse("/", status_code=303)
    response.delete_cookie(
        key=ACCESS_TOKEN_COOKIE,
        httponly=True,
        secure=ACCESS_TOKEN_COOKIE_SECURE,
        samesite="lax",
        path="/",
    )
    return response


app.mount("/", StaticFiles(directory=frontend_directory, html=True), name="frontend")