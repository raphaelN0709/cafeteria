import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;


const DADOS_PATH = path.join(__dirname, "dados.json");

app.use(express.json());
app.use(express.static("public"));


function salvarDados(novoDado) {
  let dadosExistentes = [];


  if (fs.existsSync(DADOS_PATH)) {
    const conteudo = fs.readFileSync(DADOS_PATH, "utf8");
    if (conteudo.trim()) {
      dadosExistentes = JSON.parse(conteudo);
    }
  }

  dadosExistentes.push(novoDado);

  fs.writeFileSync(DADOS_PATH, JSON.stringify(dadosExistentes, null, 2));
}


app.get("/pedidos", (req, res) => {
  fs.readFile("dados.json", "utf8", (err, data) => {
    if (err) return res.status(500).send("Erro ao ler pedidos");
    const pedidos = data ? JSON.parse(data) : [];
    res.json(pedidos);
  });
});


app.put("/pedidos/:id", (req, res) => {
  const id = Number(req.params.id);
  const novoPedido = req.body;

  fs.readFile("dados.json", "utf8", (err, data) => {
    if (err) return res.status(500).send("Erro ao ler pedidos");

    let pedidos = data ? JSON.parse(data) : [];
    const index = pedidos.findIndex((p) => p.id === id);

    if (index === -1) return res.status(404).send("Pedido não encontrado");

    pedidos[index] = { ...pedidos[index], ...novoPedido };

    fs.writeFile("dados.json", JSON.stringify(pedidos, null, 2), (err) => {
      if (err) return res.status(500).send("Erro ao salvar arquivo");
      res.send("Pedido atualizado com sucesso!");
    });
  });
});


app.delete("/pedidos/:id", (req, res) => {
  const id = Number(req.params.id);
  fs.readFile("dados.json", "utf8", (err, data) => {
    if (err) return res.status(500).send("Erro ao ler pedidos");

    let pedidos = data ? JSON.parse(data) : [];
    pedidos = pedidos.filter((p) => p.id !== id);

    fs.writeFile("dados.json", JSON.stringify(pedidos, null, 2), (err) => {
      if (err) return res.status(500).send("Erro ao salvar arquivo");
      res.send("Pedido excluído com sucesso!");
    });
  });
});




app.post("/salvar", (req, res) => {
  const dadosParaEnviar = req.body;

  if (!dadosParaEnviar.pedidos || !dadosParaEnviar.total) {
    return res.status(400).send("Dados inválidos!");
  }

  salvarDados(dadosParaEnviar);
  res.send("Dados salvos com sucesso!");
});


app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
