from enum import Enum
from sqlalchemy import Column, Date, Enum as SqlEnum, Integer, String, Text
from sqlalchemy.orm import declarative_base
from DataBase import engine

Base = declarative_base()


class Situacao2(str, Enum):
    agendada = "Agendada"
    aplicada = "Aplicada"
    cancelada = "Cancelada"


class TipoVacina(str, Enum):
    unica = "Única"
    multipla = "Multipla"
    reforco = "Reforço"
    anual = "Anual"
    antirrabica = "Antirrabica"


class Animais(Base):
    __tablename__ = "animais"
    id_animais = Column(Integer, primary_key=True, index=True)
    tutor_id = Column(Integer, index=True)
    nome_tutor = Column(String, index=True)
    nome = Column(String, unique=True, index=True)
    idade_estimada = Column(Integer, index=True)
    sexo = Column(String, index=True)
    cor = Column(String, index=True)
    peso_atual_kg = Column(String, index=True)
    especie = Column(String, index=True)
    raca = Column(String, index=True)
    situacao = Column(String, index=True)
    id_rfid = Column(Integer, unique=True, index=True)
    data_rfid_vinculo = Column(Date, index=True)
    vet_rfid_vinculo = Column(Integer, index=True)
    nome_vet_rfid = Column(String, index=True)


class RegistroVacinas(Base):
    __tablename__ = "registro_vacinas"
    id_vacina = Column(Integer, primary_key=True, index=True)
    animal_atendido = Column(Integer, index=True, nullable=False)
    vet_responsavel = Column(Integer, index=True, nullable=False)
    nome = Column(String(255), index=True, nullable=False)
    tipo = Column(
        SqlEnum(
            TipoVacina,
            name="tipo",
            values_callable=lambda enum_type: [item.value for item in enum_type],
        ),
        index=True,
        nullable=False,
    )
    dose = Column(String(100), index=True)
    fabricante = Column(String(255), index=True, nullable=False)
    lote = Column(Text, index=True)
    data_vacina = Column(Date, index=True)
    via_aplicacao = Column(String(100), index=True)
    data_prox_dose = Column(Date, index=True)
    validade_lote = Column(Date, index=True)
    observ = Column(Text, index=True)
    situacoo = Column(SqlEnum(Situacao2, name="situacao2"), index=True, nullable=False)


Base.metadata.create_all(bind=engine)