# Nuvem de Afeto

Frontend responsivo da ONG de proteção animal, desenvolvido com React, Vite e Bootstrap. A página apresenta o trabalho da ONG, oferece um formulário de interesse em adoção e indica onde ficarão os canais de contato e doação. O arquivo `frontend.png` é a referência visual.

## Requisitos

- Node.js 22.12 ou superior, com npm, para instalar as dependências, desenvolver e gerar a versão compilada. O Vite também aceita Node.js a partir da versão 20.19 na linha 20.

O npm instala React, Vite, Bootstrap e as demais dependências JavaScript em `node_modules/`, conforme o `package-lock.json`.

Os comandos abaixo são para PowerShell no Windows e devem ser executados na pasta que contém este README. Em outros sistemas, use `npm` no lugar de `npm.cmd`.

## Rodar no computador para desenvolvimento

```powershell
npm.cmd ci
npm.cmd run dev
```

Abra [http://127.0.0.1:5173](http://127.0.0.1:5173) ou o endereço que aparecer no terminal, caso a porta padrão esteja ocupada. O Vite recarrega a página após alterações no código. Pressione `Ctrl+C` para parar o servidor.

## Gerar e abrir a versão compilada

Se for a primeira execução no computador, instale as dependências com `npm.cmd ci`. Depois, gere a versão de produção:

```powershell
npm.cmd run build
```

O Vite grava o resultado em `dist/`, com o `index.html`, os recursos compilados em `dist/assets/` e a foto de fundo em `dist/pets-hero.png`. Para conferir essa versão no computador, inicie a prévia do Vite:

```powershell
npm.cmd exec -- vite preview --host 127.0.0.1
```

Abra [http://127.0.0.1:4173](http://127.0.0.1:4173) ou o endereço exibido no terminal. Em produção, configure a hospedagem estática ou o servidor do backend para servir o conteúdo de `dist/`. A configuração atual considera a publicação na raiz do domínio. Se a página for publicada em um subdiretório, configure a opção `base` do Vite e confirme que a página, os estilos, os scripts e a foto carregam no caminho publicado.

## Testar a página

O projeto oferece os comandos `dev` e `build`. Use o roteiro abaixo para os testes manuais e repita os fluxos principais na versão compilada.

1. Abra a página em uma janela ampla e no modo responsivo do navegador, por exemplo, com 390 px de largura. Confira a foto, o título, o formulário e a ausência de rolagem horizontal.
2. Na tela estreita, abra o menu, selecione **Pets para Adoção** e confirme que o menu fecha e a página vai para o formulário. Teste **Doe Agora** e **Contato**. O botão de doação leva à seção informativa `#doacao`.
3. Com o campo vazio, clique em **Cadastrar Interesse**. O navegador deve pedir o preenchimento. Em seguida, informe apenas `Ana`. A página deve exibir **Informe seu nome e sobrenome.**
4. Informe um nome fictício com espaços extras, como `  Ana   da Silva  `. A página deve exibir **Seu interesse foi registrado neste navegador.** e limpar o campo.
5. Nas ferramentas de desenvolvedor, vá em **Aplicativo/Armazenamento → Armazenamento local** e confira a chave `nuvem-de-afeto:interesses`. O valor esperado após o teste é `["Ana da Silva"]`, se a chave estava vazia. Recarregue a página e confira que o valor permanece. Envie `ana da silva` e confirme que a entrada não foi duplicada. Para reiniciar o teste, remova essa chave.
6. Na aba **Rede**, confira que os arquivos da página carregam com sucesso. O envio do formulário atual não gera uma requisição HTTP. As portas padrão do desenvolvimento (`5173`) e da prévia (`4173`) têm origens distintas, portanto cada uma tem seu próprio armazenamento local.

## Onde editar

| Arquivo | Conteúdo |
| --- | --- |
| `src/main.jsx` | Componentes React, navegação, formulário e seções informativas. |
| `src/styles.css` | Estilos do site e regras responsivas complementares ao Bootstrap. |
| `public/pets-hero.png` | Foto de fundo usada na página inicial. |
| `index.html` | Ponto de entrada, idioma e metadados da página. |
| `package.json` e `package-lock.json` | Comandos e dependências JavaScript. |

## Continuidade com o backend

### Estado atual do formulário

O ponto de integração é a função `register` do componente `AdoptionForm`, em `src/main.jsx`. O campo HTML se chama `name`, tem o ID `full-name`, é obrigatório e aceita até 100 caracteres. O frontend remove espaços das extremidades, reduz sequências de espaços a um espaço e pede pelo menos duas partes no nome. O armazenamento local contém um vetor de nomes, sem IDs ou datas. A comparação sem distinção entre maiúsculas e minúsculas evita repetições no mesmo navegador.

O interesse atual é geral. O menu **Pets para Adoção** leva ao formulário, e a página ainda não possui catálogo ou seleção de um animal. Nenhum dado é enviado à ONG. Se a equipe precisar retornar ao interessado, alinhe com a ONG qual canal de retorno será coletado, como e-mail ou telefone, e atualize o formulário junto com o contrato da API.

### Contrato inicial sugerido para o cadastro

Os exemplos abaixo são uma proposta de integração. Defina o contrato final com o backend antes de conectar o formulário.

```http
POST /api/interesses-adocao
Content-Type: application/json

{"nomeCompleto":"Ana da Silva"}
```

| Resposta sugerida | Corpo de exemplo | Tratamento na página |
| --- | --- | --- |
| `201 Created` | `{"id":"identificador-do-registro"}` | Confirma o recebimento pela ONG e limpa o formulário. |
| `422 Unprocessable Content` | `{"erros":{"nomeCompleto":"Informe seu nome e sobrenome."}}` | Exibe a orientação junto ao campo e mantém os dados digitados. |
| `5xx` ou falha de conexão | Erro genérico, sem detalhes internos | Mantém os dados digitados e oferece uma mensagem para tentar novamente. |

- No servidor, valide e normalize os campos recebidos antes de gravar o registro. O mesmo nome pode pertencer a pessoas diferentes. Se a API precisar evitar dois registros gerados pelo reenvio da mesma solicitação, combine um mecanismo de idempotência.
- Na função `register`, substitua a gravação em `localStorage` pela chamada à API. Durante o envio, desabilite o botão para evitar cliques repetidos. Confirme o recebimento após uma resposta de sucesso e atualize o texto que hoje informa que o registro fica no navegador. O componente já tem uma área de mensagens com `role="status"`.
- Se frontend e API estiverem na mesma origem, uma rota relativa como `/api/interesses-adocao` basta. Para rodar em portas distintas no desenvolvimento, configure um proxy do Vite para `/api` ou autorize no backend a origem exata que o Vite exibir. Se o endereço público da API precisar variar por ambiente, a integração poderá ler uma variável como `VITE_API_BASE_URL`. Essa configuração ainda não existe. Valores `VITE_*` ficam disponíveis no código entregue ao navegador, então mantenha credenciais e segredos no servidor.
- Antes de integrar, defina com a ONG quais dados serão coletados, quem terá acesso e por quanto tempo serão mantidos. Os nomes gravados no navegador durante a demonstração são independentes da futura base. Uma eventual migração precisaria ser combinada separadamente.

Quando o endpoint estiver implementado, teste um envio válido e confira a gravação no backend. Envie também dados inválidos diretamente à API e simule uma falha de conexão no navegador. Verifique se a interface confirma apenas os envios recebidos e mantém os campos preenchidos quando há erro.

### Catálogo, contato e doações

- **Catálogo de pets.** Se a ONG quiser listar animais disponíveis, combine a fonte dos dados e a identificação de cada animal. Se o interesse passar a ser por um pet específico, inclua seu identificador no formulário e na API.
- **Contato.** Em `SiteInformation`, a seção `#contato` aguarda canais oficiais. Um link de contato pode ser configurado diretamente no frontend. Se a ONG optar por receber mensagens pelo próprio site, combine os campos, o destino e o retorno da API.
- **Doações.** O botão **Doe Agora** aponta para `#doacao`. Quando a ONG fornecer o canal oficial, atualize essa seção com o link aprovado. Se for usada uma integração de pagamento, mantenha as credenciais do provedor no backend e confirme o status do pagamento no servidor.
