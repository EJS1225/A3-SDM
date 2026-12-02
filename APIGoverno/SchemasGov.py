from datetime import date
from typing import Optional
from pydantic import BaseModel, ConfigDict, Field, model_validator
from ModelosGov import Situacao2, TipoVacina


class AnimaisCreate(BaseModel):
    tutor_id: int
    nome_tutor: Optional[str] = None
    nome: str
    idade_estimada: int
    sexo: str
    cor: str
    peso_atual_kg: str
    especie: int | str
    raca: int | str
    situacao: str
    id_rfid: Optional[int] = None
    data_rfid_vinculo: Optional[date] = None
    vet_rfid_vinculo: Optional[int] = None
    nome_vet_rfid: Optional[str] = None

    @model_validator(mode="after")
    def validar_vinculo_rfid(self):
        if self.id_rfid is None:
            self.data_rfid_vinculo = None
            self.vet_rfid_vinculo = None
        elif self.data_rfid_vinculo is None or self.vet_rfid_vinculo is None:
            raise ValueError("Informe a data e o veterinário responsável pelo vínculo RFID.")
        return self


class AnimaisResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id_animais: int
    tutor_id: int
    nome_tutor: Optional[str] = None
    nome: str
    idade_estimada: int
    sexo: str
    cor: str
    peso_atual_kg: str
    especie: str
    raca: str
    situacao: str
    id_rfid: Optional[int] = None
    data_rfid_vinculo: Optional[date] = None
    vet_rfid_vinculo: Optional[int] = None
    nome_vet_rfid: Optional[str] = None


class VacinasCreate(BaseModel):
    animal_atendido: int
    vet_responsavel: int
    nome: str = Field(max_length=255)
    tipo: TipoVacina = TipoVacina.antirrabica
    dose: Optional[str] = Field(default=None, max_length=100)
    fabricante: str = Field(max_length=255)
    lote: Optional[str] = None
    data_vacina: Optional[date] = None
    via_aplicacao: Optional[str] = Field(default=None, max_length=100)
    data_prox_dose: Optional[date] = None
    validade_lote: Optional[date] = None
    observ: Optional[str] = None
    situacoo: Situacao2


class VacinasResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id_vacina: int
    animal_atendido: int
    vet_responsavel: int
    nome: str = Field(max_length=255)
    tipo: TipoVacina
    dose: Optional[str] = Field(default=None, max_length=100)
    fabricante: str = Field(max_length=255)
    lote: Optional[str] = None
    data_vacina: Optional[date] = None
    via_aplicacao: Optional[str] = Field(default=None, max_length=100)
    data_prox_dose: Optional[date] = None
    validade_lote: Optional[date] = None
    observ: Optional[str] = None
    situacoo: Situacao2