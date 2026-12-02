CREATE TABLE IF NOT EXISTS animais(
    ID_ANIMAIS INT GENERATED ALWAYS AS IDENTITY,
	tutor INT NOT NULL,
	Nome VARCHAR(255) NOT NULL,
	idade_estimada INT NOT NULL,
	sexo VARCHAR(1) NOT NULL,
	cor VARCHAR(100) NOT NULL,
	peso_atual_kg VARCHAR(5) NOT NULL,
	especie VARCHAR(255) NOT NULL,
	raca VARCHAR(255),
    situacao TEXT,
	ID_RFID INT UNIQUE,
	data_RFID_vinculo TIMESTAMP NOT NULL,
	Vet_RFID_vinculo INT NOT NULL,
	PRIMARY KEY (id_animais)
);
CREATE TYPE situacao2 AS ENUM ('agendada', 'aplicada', 'cancelada');
CREATE TYPE tipo AS ENUM ('Única', 'Multipla', 'Reforço', 'Anual', 'Antirrabica');
-- Registro  de vacinas
CREATE TABLE IF NOT EXISTS registro_vacinas(
    ID_VACINA INT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
	Animal_atendido INT NOT NULL,
	Vet_responsavel INT NOT NULL,
	nome VARCHAR(255) NOT NULL,
	tipo tipo NOT NULL,
	dose VARCHAR(100),
	fabricante VARCHAR(255) NOT NULL,
	lote TEXT,
	data_vacina DATE,
	via_aplicacao VARCHAR(100),
	data_prox_dose DATE,
	validade_lote DATE,
	observ TEXT,
	situacoo situacao2 NOT NULL
);