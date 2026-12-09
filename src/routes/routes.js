import { create_connection } from "../config/db.js";

const content = { "content-type": "application/json; charset=utf-8" };


function responder(response, status, dados) {
    response.writeHead(status, content);
    response.end(JSON.stringify(dados));
}


function erro(status, mensagem) {
    const e = new Error(mensagem);
    e.status = status;
    return e;
}


async function lerBody(request) {
    let texto = "";
    for await (const pedaco of request) {
        texto += pedaco;
    }
    try {
        return texto ? JSON.parse(texto) : {};
    } catch {
        throw erro(400, "JSON inválido");
    }
}

export async function route(request, response) {
    console.log(request.method, request.url);

    const url = new URL(request.url, "http://localhost:3000");
    const caminho = url.pathname;
    const metodo = request.method;

    try {

        if (caminho === "/") {
            responder(response, 200, { mensagem: "API oc_creator funfando" });
        }


        else if (caminho === "/cadastro") {
            if (metodo !== "POST") throw erro(405, "método não permitido");

            const { login, senha, nick } = await lerBody(request);
            if (!login || !senha || !nick) throw erro(400, "login, senha e nick são obrigatórios");

            const [user] = await create_connection.execute(
                "insert into user (login, senha, nick) values (?, ?, ?)",
                [login, senha, nick]
            );


            await create_connection.execute("insert into perfil (id_user) values (?)", [user.insertId]);

            responder(response, 201, { id_user: user.insertId, nick });
        }


        else if (caminho === "/login") {
            if (metodo !== "POST") throw erro(405, "método não permitido");

            const { login, senha } = await lerBody(request);
            if (!login || !senha) throw erro(400, "login e senha são obrigatórios");

            const [rows] = await create_connection.execute(
                "select id_user, nick from user where login = ? and senha = ?",
                [login, senha]
            );
            if (rows.length === 0) throw erro(401, "login ou senha incorretos");

            responder(response, 200, rows[0]);
        }


        else if (caminho === "/perfil") {
            if (metodo === "GET") {
                const idUser = url.searchParams.get("id_user");
                if (!idUser) throw erro(400, "id_user é obrigatório");

                const [rows] = await create_connection.execute(
                    `select u.id_user, u.nick, p.foto, p.id_post_destaque,
                            po.nome as destaque_nome, pp.descricao as destaque_descricao,
                            (select count(*) from personagem_original where id_user = u.id_user) as personagens
                     from user u
                     join perfil p on p.id_user = u.id_user
                     left join personagem_postado pp on pp.id_post = p.id_post_destaque
                     left join personagem_original po on po.id_personagem = pp.id_personagem
                     where u.id_user = ?`,
                    [idUser]
                );
                if (rows.length === 0) throw erro(404, "perfil não encontrado");

                responder(response, 200, rows[0]);
            }
            else if (metodo === "PUT") {
                const { id_user, foto } = await lerBody(request);
                if (!id_user || !foto) throw erro(400, "id_user e foto são obrigatórios");

                await create_connection.execute("update perfil set foto = ? where id_user = ?", [foto, id_user]);
                responder(response, 200, { mensagem: "foto atualizada" });
            }
            else throw erro(405, "método não permitido");
        }


        else if (caminho === "/perfil/destaque") {
            if (metodo !== "PUT") throw erro(405, "método não permitido");

            const { id_user, id_post } = await lerBody(request);
            if (!id_user || !id_post) throw erro(400, "id_user e id_post são obrigatórios");

            await create_connection.execute(
                "update perfil set id_post_destaque = ? where id_user = ?",
                [id_post, id_user]
            );
            responder(response, 200, { mensagem: "personagem destacado" });
        }


        else if (caminho === "/personagens") {
            if (metodo === "GET") {
                const idUser = url.searchParams.get("id_user");
                if (!idUser) throw erro(400, "id_user é obrigatório");

                const [rows] = await create_connection.execute(
                    "select * from personagem_original where id_user = ?",
                    [idUser]
                );
                responder(response, 200, rows);
            }
            else if (metodo === "POST") {
                const { id_user, nome, lore, idade, aparencia, poder } = await lerBody(request);
                if (!id_user || !nome) throw erro(400, "id_user e nome são obrigatórios");

                const [r] = await create_connection.execute(
                    `insert into personagem_original (id_user, nome, lore, idade, aparencia, poder)
                     values (?, ?, ?, ?, ?, ?)`,
                    [id_user, nome, lore ?? null, idade ?? null, aparencia ?? null, poder ?? null]
                );
                responder(response, 201, { id_personagem: r.insertId, nome });
            }
            else throw erro(405, "método não permitido");
        }


        else if (caminho === "/personagens/delete") {
            if (metodo !== "DELETE") throw erro(405, "método não permitido");

            const id = url.searchParams.get("id");
            if (!id) throw erro(400, "id é obrigatório");

            const [r] = await create_connection.execute(
                "delete from personagem_original where id_personagem = ?",
                [id]
            );
            if (r.affectedRows === 0) throw erro(404, "personagem não encontrado");

            responder(response, 200, { mensagem: "personagem deletado" });
        }


        else if (caminho === "/posts") {
            if (metodo === "GET") {
                const busca = url.searchParams.get("busca");

                let sql = `select pp.id_post, pp.descricao, pp.keywords, pp.tags,
                                  po.nome, po.idade, po.aparencia, po.poder, u.nick as criador
                           from personagem_postado pp
                           join personagem_original po on po.id_personagem = pp.id_personagem
                           join user u on u.id_user = po.id_user`;
                const params = [];

                if (busca) {
                    sql += " where pp.keywords like ? or pp.tags like ? or po.nome like ?";
                    params.push(`%${busca}%`, `%${busca}%`, `%${busca}%`);
                }
                sql += " order by pp.id_post desc";

                const [rows] = await create_connection.execute(sql, params);
                responder(response, 200, rows);
            }
            else if (metodo === "POST") {
                const { id_personagem, descricao, keywords, tags } = await lerBody(request);
                if (!id_personagem) throw erro(400, "id_personagem é obrigatório");

                const [r] = await create_connection.execute(
                    "insert into personagem_postado (id_personagem, descricao, keywords, tags) values (?, ?, ?, ?)",
                    [id_personagem, descricao ?? null, keywords ?? null, tags ?? null]
                );
                responder(response, 201, { id_post: r.insertId });
            }
            else throw erro(405, "método não permitido");
        }

        else {
            throw erro(404, "rota não encontrada");
        }
    } catch (e) {

        if (e.status) {
            responder(response, e.status, { erro: e.message });
        }

        else if (e.code === "ER_DUP_ENTRY") {
            responder(response, 409, { erro: "esse registro já existe" });
        }

        else if (e.code === "ER_NO_REFERENCED_ROW_2") {
            responder(response, 400, { erro: "o id informado não existe" });
        }
        // nao lembro pra oq serve 500 acho que é server
        else {
            console.error(e);
            responder(response, 500, { erro: "erro interno do servidor" });
        }
    }
}