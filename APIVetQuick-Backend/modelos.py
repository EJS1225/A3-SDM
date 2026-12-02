from psycopg2._psycopg import IntegrityError
from sqlalchemy import Column, Integer, String, Date, DateTime, Boolean, ForeignKey, Enum as SqlEnum
from sqlalchemy.orm import relationship
from dbase import engine
from enum import Enum
from sqlalchemy.ext.declarative import declarative_base

Base = declarative_base()

# Define User model
class Veterinarios(Base):
    __tablename__ = "veterinarios"
    id_vets = Column(Integer, primary_key=True, index=True)
    nome = Column(String, index=True)
    telefone = Column(String(20), index=True)
    email = Column(String, unique=True, index=True)
    datacadastro = Column(DateTime, index=True)
    cpf_vet = Column(String, unique=True, index=True)
    datahora_ultacesso = Column(DateTime, index=True)
    cadastrado = Column(Boolean, index=True)
    senhaconfirmada = Column(Boolean, index=True)
    ativo = Column(Boolean, index=True)
    hash_senha = Column(String, unique=True, index=True)
    crmv_num = Column(String(20), index=True)
    uf_crmv = Column(String, index=True)

    consultas = relationship("RegistroConsultas", back_populates="vet_responsavel_obj")
    vacinas = relationship("RegistroVacinas", back_populates="vet_responsavel_obj")
    animais_rfid = relationship("Animais", back_populates="vet_rfid_obj")

class Enderecos(Base):
    __tablename__ = "enderecos"
    id_endereco = Column(Integer, primary_key=True)
    logradouro = Column(String, index=True)
    numero_telefone = Column(String(20), index=True)
    bairro = Column(String, index=True)
    cidade = Column(String, index=True)
    uf = Column(String, index=True)
    codibge = Column(String, index=True)

    tutores = relationship("Tutores", back_populates="endereco_obj")

class Tutores(Base):
    __tablename__ = "tutores"
    id_tutores = Column(Integer, primary_key=True, index=True)
    nome = Column(String, index=True)
    telefone = Column(String(20), index=True)
    email = Column(String, unique=True, index=True)
    datanascimento = Column(Date, index=True)
    datacadastro = Column(Date, index=True)
    cadastroconfirmado = Column(Boolean, index=True)
    cpf_tutor = Column(String, unique=True, index=True)
    cep = Column(String, index=True)
    endereco_id = Column(Integer, ForeignKey("enderecos.id_endereco"), nullable=True)

    animais = relationship("Animais", back_populates="tutor_obj")
    endereco_obj = relationship("Enderecos", back_populates="tutores")

class Especies(Base):
    __tablename__ = "especies"
    id_especies = Column(Integer, primary_key=True, index=True)
    nome = Column(String, unique=True, index=True)
    descricao = Column(String, index=True)
    situacao = Column(String, index=True)

class Racas(Base):
    __tablename__ = "racas"
    id_racas = Column(Integer, primary_key=True, index=True)
    nome = Column(String, unique=True, index=True)
    descricao = Column(String, index=True)
    especie_associada = Column(String, ForeignKey('especies.nome'))
    situacao = Column(String, index=True)

class Animais(Base):
    __tablename__ = "animais"
    id_animais = Column(Integer, primary_key=True, index=True)
    tutor = Column(Integer, ForeignKey('tutores.id_tutores'))
    nome = Column(String, unique=True, index=True)
    idade_estimada = Column(Integer, index=True)
    sexo = Column(String, index=True)
    cor = Column(String, index=True)
    peso_atual_kg = Column(String, index=True)
    especie = Column(String, ForeignKey('especies.nome'))
    raca = Column(String, ForeignKey('racas.nome'))
    situacao = Column(String, index=True)
    id_rfid = Column(Integer, index=True)
    data_rfid_vinculo = Column(DateTime, index=True)
    vet_rfid_vinculo = Column(Integer, ForeignKey('veterinarios.id_vets'))

    tutor_obj = relationship("Tutores", back_populates="animais")
    vet_rfid_obj = relationship("Veterinarios", back_populates="animais_rfid")
    consultas = relationship("RegistroConsultas", back_populates="animal_atendido_obj")
    vacinas = relationship("RegistroVacinas", back_populates="animal_atendido_obj")

    @property
    def nome_tutor(self):
        return self.tutor_obj.nome if self.tutor_obj else None

    @property
    def nome_veterinario_vinculo(self):
        return self.vet_rfid_obj.nome if self.vet_rfid_obj else None

class Situacao1(str, Enum):
    agendada = "agendada"
    realizada = "realizada"
    cancelada = "cancelada"
    nao_compareceu = "nao compareceu"

class RegistroConsultas(Base):
    __tablename__ = "registro_consultas"
    id_consulta = Column(Integer, primary_key=True, index=True)
    animal_atendido = Column(Integer, ForeignKey('animais.id_animais'))
    vet_responsavel = Column(Integer, ForeignKey('veterinarios.id_vets'))
    datahora_atendimento = Column(DateTime, index=True)
    motivo = Column(String, index=True)
    anamnese = Column(String, index=True)
    sintomas = Column(String, index=True)
    diagnostico = Column(String, index=True)
    tratamento = Column(String, index=True)
    prescr_medicam = Column(String, index=True)
    peso_kg = Column(String, index=True)
    temperatura = Column(String, index=True)
    obser = Column(String, index=True)
    situacao_atual = Column(SqlEnum(Situacao1), index=True)

    animal_atendido_obj = relationship("Animais", back_populates="consultas")
    vet_responsavel_obj = relationship("Veterinarios", back_populates="consultas")


class Situacao2(str, Enum):
    agendada = "Agendada"
    aplicada = "Aplicada"
    cancelada = "Cancelada"

class Tipo(str, Enum):
    unica = "Única"
    multipla = "Multipla"
    reforco = "Reforço"
    anual = "Anual"
    antirrabica = "Antirrabica"

class RegistroVacinas(Base):
    __tablename__ = "registro_vacinas"
    id_vacina = Column(Integer, primary_key=True, index=True)
    animal_atendido = Column(Integer, ForeignKey('animais.id_animais'))
    vet_responsavel = Column(Integer, ForeignKey('veterinarios.id_vets'))
    nome_vacina = Column("nome", String, index=True)
    tipo = Column(
        SqlEnum(Tipo, values_callable=lambda tipo_enum: [item.value for item in tipo_enum]),
        index=True,
    )
    fabricante = Column(String, index=True)
    lote = Column(String, index=True)
    data_vacina = Column(Date, index=True)
    dose_vacina = Column("dose", String, index=True)
    via_aplicacao = Column(String, index=True)
    data_prox_dose = Column(Date, index=True)
    validade_lote = Column(Date, index=True)
    observ = Column(String, index=True)
    situacao = Column("situacoo", SqlEnum(Situacao2), index=True)

    animal_atendido_obj = relationship("Animais", back_populates="vacinas")
    vet_responsavel_obj = relationship("Veterinarios", back_populates="vacinas")

    @property
    def nome_animal(self):
        return self.animal_atendido_obj.nome if self.animal_atendido_obj else None

    @property
    def nome_vet(self):
        return self.vet_responsavel_obj.nome if self.vet_responsavel_obj else None

Base.metadata.create_all(bind=engine)