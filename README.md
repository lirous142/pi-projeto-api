# pi-projeto-api

# OC Creator API

## Sobre o projeto

É uma API para fazer personagens originais da sua própria vontade.
Fiz por que gosto bastante de RPG, e criações de personagens no geral, além de world-bulding e coisas do tipo, acho que é uma boa ideia fazer isso para que as pessoas
tenham de fato uma vontade de se manifestar criativamente, fazendo personagens interessantes, em mundos interessantes, é basicamente um "impulso criativo"

## Tecnologias

Node.js (módulo http nativo), MySQL, mysql2, dotenv.

## Como rodar

### Pré-requisitos

- Node.js LTS
- MySQL 8

### Passo a passo

1. Clone o repositório e instale as dependências:

   ```bash
   git clone [https://github.com/your-user/game-catalog-api.git](https://github.com/lirous142/pi-projeto-api.git)
   cd oc-creator
   npm install
   ```

2. Crie o banco rodando no MySQL Workbench, nesta ordem:
   `database/schema.sql`

3. Copie `.env.example` para `.env` e preencha com as suas credenciais.

4. Suba o servidor:

   ```bash
   npm run dev
   ```

## Banco de dados

### MER e DER
![MER](docs/der e mer.png)

Cada personagem tem seu nome, lore, idade, aparência, poder e etc.
Cada 1 usuario pode ter inúmeros personagens. (1:N)
Cada 1 usuario poder ter um único personagem destacado. (1:1)
Cada 1 usuario tem apenas 1 perfil. (Eu acho que ta errado na print mas eu tinha colocado 1:1)
Cada 1 personagem original pode ter vários personagens postados por usuario. (1:N)

o user é usado como FK em basicamente quase tudo, assim como o personagem_original é usado como FK para o perfil e o personagem postado.

## Arquitetura

Segui tudo o que a entrega indica a eu fazer e segui as recomendações, usei o CLAUDE pra me ajudar a dar uma organizada tbm!

## Endpoints

POST	/cadastro	body: login, senha, nick
POST	/login	body: login, senha → devolve id_user
GET	/perfil?id_user=1	URL
PUT	/perfil	body: id_user, foto
PUT	/perfil/destaque	body: id_user, id_post
GET	/personagens?id_user=1	URL
POST	/personagens	body: id_user, nome, lore, idade, aparencia, poder
DELETE	/personagens/delete?id=1	URL
GET	/posts?busca=mago	URL (busca é opcional)
POST	/posts	body: id_personagem, descricao, keywords, tags

  {
    "nome": "Manticore",
    "lore": "Uma de uma tribo de pessoas-mariposas...bla.bla",
    "idade": "30",
    "aparência": "Pelugem branca, olhos esbranquiçados e com brilho dourado, etc etc",
    "poder": "Consegue colocar os outros para dormir"
   }

tu precisa criar teu user pra isso ai mas é isso

## Collection

Importe `docs/collection/collection.json` no Postman.

## Referências

Apenas RPG no geral, TTRPG em especifico.
Todo o tipo de jogo de tabuleiro de Roleplay e coisas do tipo, foi o que veio em mente para criar as devidas coisas da API sobre a crição de personagem ETC.

## Declaração de uso de IA

CLAUDE / Celso de Souza Neto, para criar e ajudar na "collection", organizar as pastas e sintaxe das rotas e do CRUD.
