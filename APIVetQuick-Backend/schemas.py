from datetime import datetime, date
from pydantic import BaseModel, Field, field_validator, EmailStr, ConfigDict
from typing import Optional
from modelos import Situacao1, Situacao2, Tipo
from validacao import validar_e_limpar_cpf, validar_formato_cep

# Pydantic schema for data validation
class VeterinariosCreate(BaseModel):
    nome: str
    telefone: str = Field(min_length=1, max_length=20, pattern=r"^\d+$")
    email: EmailStr
    datacadastro: datetime
    cpf_vet: str
    datahora_ultacesso: datetime
    cadastrado: bool
    senhaconfirmada: bool
    ativo: bool = False
    hash_senha: str
    crmv_num: str = Field(min_length=1, max_length=20, pattern=r"^\d+$")
    uf_crmv: str

    @field_validator("cpf_vet")
    @classmethod
    def validar_cpf_vet(cls, v: str) -> str:
        return validar_e_limpar_cpf(v)


class VeterinariosResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id_vets: int
    nome: str
    telefone: str
    email: str
    datacadastro: datetime
    cpf_vet: str
    datahora_ultacesso: datetime
    cadastrado: bool
    senhaconfirmada: bool
    ativo: bool
    crmv_num: str
    uf_crmv: str


class VeterinarioOptionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id_vets: int
    nome: str


class VeterinarioListResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id_vets: int
    nome: str
    email: Optional[str] = None
    ativo: Optional[bool] = None


class MicrochipUpdate(BaseModel):
    id_rfid: Optional[int] = Field(gt=0, description="Código numérico positivo do RFID")
    data_rfid_vinculo: Optional[datetime] = None
    vet_rfid_vinculo: Optional[int] = Field(gt=0, description="ID do veterinário responsável")

    @field_validator("data_rfid_vinculo")
    @classmethod
    def validar_data_vinculo(cls, v: Optional[date]) -> Optional[date]:
        if v is not None and v > datetime.today():
            raise ValueError("A data de vínculo do microchip não pode ser futura.")
        return v


class MicrochipResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id_animais: int
    id_rfid: Optional[int]
    data_rfid_vinculo: Optional[datetime] = None
    vet_rfid_vinculo: Optional[int]
    nome_vet: Optional[str] = None


class TutoresCreate(BaseModel):
    nome: str
    telefone: str = Field(min_length=1, max_length=20, pattern=r"^\d+$")
    email: EmailStr
    datanascimento: date
    datacadastro: date
    cadastroconfirmado: bool
    cpf_tutor: str
    cep: Optional[str] = Field(default=None, description="CEP do tutor para preenchimento automático via ViaCEP")
    numero_telefone: Optional[str] = Field(
        default=None, min_length=1, max_length=20, pattern=r"^\d+$"
    )
    logradouro: Optional[str] = None
    bairro: Optional[str] = None
    cidade: Optional[str] = None
    uf: Optional[str] = None
    codibge: Optional[str] = None

    @field_validator("cpf_tutor")
    @classmethod
    def validar_cpf_tutor(cls, v: str) -> str:
        return validar_e_limpar_cpf(v)

    @field_validator("cep")
    @classmethod
    def validar_cep_tutor(cls, v: Optional[str]) -> Optional[str]:
        if v is None or v.strip() == "":
            return None
        return validar_formato_cep(v)

    @field_validator("logradouro", "bairro", "cidade", "uf", "codibge", mode="before")
    @classmethod
    def limpar_campo_endereco(cls, v: Optional[str]) -> Optional[str]:
        if v is None or not isinstance(v, str):
            return v
        valor = v.strip()
        return valor or None

    @field_validator("uf")
    @classmethod
    def normalizar_uf(cls, v: Optional[str]) -> Optional[str]:
        return v.strip().upper() if isinstance(v, str) else v

class EnderecosResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id_endereco: int
    logradouro: Optional[str] = None
    numero_telefone: Optional[str] = None
    bairro: Optional[str] = None
    cidade: Optional[str] = None
    uf: Optional[str] = None
    codibge: Optional[str] = None

class TutoresResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id_tutores: int
    nome: str
    telefone: str
    email: str
    datanascimento: date
    datacadastro: date
    cadastroconfirmado: bool
    cpf_tutor: str
    cep: Optional[str] = None
    endereco_id: Optional[int] = None
    endereco: Optional[EnderecosResponse] = Field(default=None, validation_alias="endereco_obj")


class AnimaisCreate(BaseModel):
    tutor: int
    nome: str
    idade_estimada: int
    sexo: str
    cor: str
    peso_atual_kg: str
    especie: str
    raca: str
    situacao: str
    id_rfid: Optional[int]
    data_rfid_vinculo: Optional[datetime] = None
    vet_rfid_vinculo: Optional[int]


class AnimaisResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id_animais: int
    tutor: Optional[int]
    nome_tutor: Optional[str] = None
    nome: str
    idade_estimada: int
    sexo: str
    cor: str
    peso_atual_kg: str
    especie: Optional[str] = None
    raca: Optional[str] = None
    situacao: Optional[str] = None
    id_rfid: Optional[int]
    data_rfid_vinculo: Optional[datetime] = None
    vet_rfid_vinculo: Optional[int]
    nome_veterinario_vinculo: Optional[str] = None


class ConsultasCreate(BaseModel):
    animal_atendido: int
    vet_responsavel: int
    datahora_atendimento: datetime
    motivo: Optional[str] = None
    anamnese: Optional[str] = None
    sintomas: Optional[str] = None
    diagnostico: Optional[str] = None
    tratamento: Optional[str] = None
    prescr_medicam: Optional[str] = None
    peso_kg: str
    temperatura: Optional[str] = None
    obser: Optional[str] = None
    situacao_atual: Situacao1


class ConsultasResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id_consulta: int
    animal_atendido: Optional[int]
    vet_responsavel: Optional[int]
    datahora_atendimento: datetime
    motivo: Optional[str] = None
    anamnese: Optional[str] = None
    sintomas: Optional[str] = None
    diagnostico: Optional[str] = None
    tratamento: Optional[str] = None
    prescr_medicam: Optional[str] = None
    peso_kg: str
    temperatura: Optional[str] = None
    obser: Optional[str] = None
    situacao_atual: Situacao1


class VacinasCreate(BaseModel):
    animal_atendido: int
    vet_responsavel: int
    nome_vacina: str
    tipo: Tipo
    fabricante: str
    lote: Optional[str] = None
    data_vacina: Optional[date] = None
    dose_vacina: Optional[str] = None
    via_aplicacao: Optional[str] = None
    data_prox_dose: Optional[date] = None
    validade_lote: Optional[date] = None
    observ: Optional[str] = None
    situacao: Situacao2


class VacinasResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id_vacina: int
    animal_atendido: Optional[int]
    nome_animal: Optional[str] = None
    vet_responsavel: Optional[int]
    nome_vet: Optional[str] = None
    nome_vacina: str
    tipo: Tipo
    fabricante: str
    lote: Optional[str] = None
    data_vacina: Optional[date] = None
    dose_vacina: Optional[str] = None
    via_aplicacao: Optional[str] = None
    data_prox_dose: Optional[date] = None
    validade_lote: Optional[date] = None
    observ: Optional[str] = None
    situacao: Situacao2


class VeterinarioRegistroRequest(BaseModel):
    nome: str
    telefone: str = Field(min_length=1, max_length=20, pattern=r"^\d+$")
    email: EmailStr
    cpf_vet: str
    crmv_num: str = Field(min_length=1, max_length=20, pattern=r"^\d+$")
    uf_crmv: str

    @field_validator("cpf_vet")
    @classmethod
    def validar_cpf_registro(cls, v: str) -> str:
        return validar_e_limpar_cpf(v)


class VeterinarioConfirmarSenhaRequest(BaseModel):
    email: EmailStr
    senha: str = Field(min_length=8, description="Senha do veterinário (mínimo 8 caracteres)")
    confirmar_senha: str = Field(min_length=8)


class VeterinarioRegistroResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id_vets: int
    nome: str
    email: str
    cadastrado: bool
    senhaconfirmada: bool
    ativo: bool
    mensagem: str