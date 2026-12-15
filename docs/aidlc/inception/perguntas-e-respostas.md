# Perguntas e respostas da Inception

Registro da entrevista do Bolt 1, feita em 2026-12-15 com o skill `aidlc-bolt`, das 15:12 às 17:17 (horário de Brasília). As respostas estão resumidas com as palavras do usuário; os trechos entre aspas são literais, só com a ortografia corrigida. Os requisitos estão em [`requisitos.md`](requisitos.md).

Status de cada item:

- **Respondida:** o usuário respondeu uma pergunta aberta.
- **Proposta aceita:** a IA fez uma proposta e o usuário concordou.
- **Proposta corrigida:** o usuário aceitou com uma mudança, ou trocou a proposta.
- **Assumida pela IA:** a IA anunciou uma suposição, o usuário não se opôs e ela entrou no spec aprovado.

## Rodada 1 · Forma do bolt (15:12, aceita às 16:27)

**1.1 Onde ficam os artefatos?**
Proposta: `docs/aidlc/bolt-1/spec.md` diz o que a Inception entrega, e `docs/aidlc/inception/` guarda o resultado.
Resposta: não respondida diretamente; a IA anunciou que seguiria com a proposta e o spec foi aprovado assim.
Status: assumida pela IA.

**1.2 O que fazer com os passos 4 e 5 (testes e implementação), já que o bolt não tem código?**
Proposta: trocá-los pela escrita dos documentos, com a revisão independente conferindo-os contra o spec.
Resposta: idem à 1.1.
Status: assumida pela IA.

## Rodada 2 · Produto (respostas às 15:40)

**2.1 Quem é o cliente (tenant) e como ele integra?**
Resposta: "o cliente inicial eram operadoras de planos de saúde, mas quero que seja qualquer empresa que poderia se preocupar com crédito do cliente antes de fechar o contrato". Um cliente abstrato, que manda o contrato pela API com os dados da pessoa analisada.
Status: respondida. Requisitos: RF-05, RF-10, RNF-07.

**2.2 O que é um contrato na entrada?**
Resposta: inicialmente só pessoa física; os dados financeiros vêm de um bureau de crédito, como a Serasa.
Status: respondida. Requisitos: RF-10, RF-14.

**2.3 Quais os resultados possíveis da análise?**
Resposta: aprovação automática, reprovação automática ou encaminhamento para aprovação manual. A aprovação manual pode ser de um indivíduo ou de uma cadeia (por exemplo, analista financeiro, gerente financeiro, diretor financeiro), em que cada um aprova, reprova ou escala para o próximo, conforme a configuração do tenant. Cada decisão leva um campo opcional de observação com o motivo.
Status: respondida. Requisitos: RF-07, RF-15, RF-18, RF-20.

**2.4 O que significa "decisão explicada"?**
Resposta: na rodada 3, o usuário disse que esta pergunta foi respondida pela observação da 2.3.
Status: respondida para a análise manual; para a decisão automática, ver a 3.4.

## Rodada 3 · Cadeia de aprovação e dados (respostas às 15:54)

**3.1 Quem são os aprovadores no sistema? Precisa de tela?**
Resposta: o sistema do cliente decide pela API; só API, o sistema é headless.
Status: respondida. Requisitos: RNF-07, RF-19.

**3.2 Como a cadeia é configurada? Pode pular níveis? E se o último nível escalar?**
Resposta: fixa por tenant, e um nível só encaminha para o próximo da cadeia.
Status: respondida. Requisitos: RF-07, RF-18.
Suposição da IA, depois da resposta: o último nível só aprova ou reprova. Status: assumida pela IA. Requisito: RF-18.

**3.3 Que dados do contrato entram nas regras, e o que se espera do bureau?**
Resposta: o tenant manda o CPF e os dados que a validação automática dele precisa, o que varia de cliente para cliente.
Status: respondida. Requisitos: RF-05, RF-10 (o esquema por tenant saiu da 4.1).

**3.4 Explicação da decisão automática**
Proposta (depois da resposta da 2.4): a decisão automática registra as regras que dispararam, com o valor esperado e o encontrado; sem isso, nem o tenant nem um aprovador saberiam por que o contrato caiu na análise manual.
Resposta: sem objeção; entrou no spec aprovado.
Status: assumida pela IA. Requisito: RF-16.

## Rodada 4 · Esquema, regras e bureau (respostas às 16:07)

**4.1 Como os dados variáveis entram?**
Proposta: cada tenant cadastra um esquema de campos (nome, tipo, se é obrigatório), a API rejeita o contrato que não o segue, e as regras só referenciam campos do esquema e do bureau.
Resposta: "concordo".
Status: proposta aceita. Requisitos: RF-05, RF-06, RF-10.

**4.2 Como as regras chegam aos três resultados?**
Proposta: cada regra tem uma condição e um efeito ("reprovar" ou "enviar para análise manual"); reprovação vence, depois análise manual, senão aprovação.
Resposta: "concordo".
Status: proposta aceita. Requisitos: RF-06, RF-15.

**4.3 Quem configura e como versiona?**
Proposta: o tenant configura regras, esquema e cadeia pela API; cada alteração cria uma versão nova, e o contrato guarda a versão com que foi analisado, inclusive se a regra mudar durante a análise manual.
Resposta: "concordo".
Status: proposta aceita. Requisitos: RF-05 a RF-09, RF-12.

**4.4 O que o bureau devolve, e o que acontece se ele falhar?**
Proposta: o bureau simulado devolve score, quantidade e valor de negativações e renda presumida. Se falhar depois dos retries, o contrato vai para análise manual marcado como "sem dados do bureau".
Resposta: o contrato é recusado, explicando a falta das informações, e cada erro, inclusive dos retries, acende um alerta para quem mantém o sistema, "para antes do cliente reclamar, o administrador do sistema ter como resolver".
Status: proposta corrigida. Requisitos: RF-14, RF-17, RF-28.

## Rodada 5 · Notificação, autenticação e não funcionais (respostas às 16:14)

**5.1 Como o tenant é notificado?**
Proposta: webhook assinado, configurado por tenant, ao fim da análise automática e a cada decisão da cadeia, além da consulta de estado pela API. A alternativa era só o webhook da decisão final.
Resposta: "concordo, a primeira opção".
Status: proposta aceita. Requisitos: RF-08, RF-13, RF-25.

**5.2 Quem decide na cadeia manual?**
Proposta: o sistema do tenant informa o usuário e o nível; o sistema valida que o nível é o atual e guarda o usuário como texto, sem cadastrar aprovadores.
Resposta: "concordo".
Status: proposta aceita. Requisito: RF-19.

**5.3 Autenticação, duplicidade e criação de tenants**
Proposta: uma chave de API por tenant; identificador externo por contrato, com reenvio devolvendo o existente e o mesmo CPF com outro identificador virando contrato novo; tenants criados por um administrador numa API administrativa separada.
Resposta: "concordo, sim".
Status: proposta aceita. Requisitos: RF-01, RF-02, RF-11.

**5.4 Requisitos não funcionais**
Proposta: análise automática em até 1 minuto no p95; CPF sempre mascarado nos logs; retenção como pergunta em aberto; AWS dentro do free tier.
Resposta: "concordo, porém análise automática em até 15 minutos".
Status: proposta corrigida. Requisitos: RNF-01, RNF-02, RNF-03.

## Aprovação do spec (16:27)

O usuário aprovou o rascunho do spec ("aprova") e pediu para fechar as seis perguntas em aberto antes do plano.

## Rodada 6 · Perguntas em aberto, primeira parte (respostas às 16:29)

**6.1 Por quanto tempo os dados ficam guardados (LGPD)?**
Proposta: contrato, dados do bureau e decisão por 5 anos depois da decisão final, depois anonimizados (sai o CPF, fica a decisão para estatística). O tenant pode pedir a exclusão pela API, imediata, exceto em análise manual.
Resposta: "concordo".
Status: proposta aceita. Requisitos: RF-23, RF-24.

**6.2 Como fica o direito de revisão de decisão automatizada (LGPD, art. 20)?**
Proposta: o tenant pede pela API a revisão humana de uma reprovação automática, e o contrato vai para o primeiro nível da cadeia com a origem "revisão".
Resposta: "concordo".
Status: proposta aceita. Requisito: RF-22.

**6.3 O que acontece com um contrato parado na análise manual?**
Proposta: parado no mesmo nível por mais de N dias úteis (configurável por tenant, padrão 5), gera um webhook de pendência, sem decisão automática.
Resposta: "concordo".
Status: proposta aceita. Requisitos: RF-08, RF-21.
Suposição da IA, depois da resposta: dia útil é de segunda a sexta, sem feriados, e o calendário de feriados fica fora de escopo. Status: assumida pela IA. Requisito: RF-21.

## Rodada 7 · Perguntas em aberto, segunda parte (respostas às 17:17)

**7.1 Por qual canal o operador recebe os alertas?**
Proposta: logs estruturados e métricas no CloudWatch, com um alarme num tópico SNS que manda e-mail ao administrador; Slack ou PagerDuty poderiam assinar o tópico depois.
Resposta: "concordo, só a primeira parte, não precisa do Slack nem o PagerDuty".
Status: proposta corrigida. Requisito: RNF-04.

**7.2 Como é o retry do webhook?**
Proposta: backoff exponencial por até 24 horas (1 min, 5 min, 30 min, 2 h, 6 h, 12 h); depois, o evento fica "não entregue", consultável e reenviável pela API, com alerta ao operador. Cada evento tem identificador, a ordem não é garantida, e o tenant ordena pelo número de sequência do contrato.
Resposta: "concordo".
Status: proposta aceita. Requisitos: RF-26, RF-27, RF-28.

**7.3 Como funciona a chave de API?**
Proposta: até 2 chaves ativas por tenant, para rotacionar sem parar o serviço; guardadas só como hash e mostradas uma vez, na criação. O tenant cria e revoga as próprias chaves, e o administrador cria uma nova se o tenant perder todas.
Resposta: "concordo".
Status: proposta aceita. Requisitos: RF-03, RF-04.

## Depois da entrevista · Plano e escrita dos documentos

**8.1 Onde entram a decisão automática e a cadeia manual nas unidades?** (sessão do plano)
Proposta: a decisão automática vai para U4, porque é o worker que chama o motor, e U5 fica com a cadeia manual, a revisão, a pendência e o webhook com retry. A alternativa era manter o plano original, com tudo isso em U5.
Resposta: escolheu a proposta.
Status: proposta aceita. Ver [`unidades.md`](unidades.md).

**8.2 O webhook também é versionado e fixado no contrato?**
Origem: a proposta 4.3 citava só regras, esquema e cadeia; o webhook entrou na lista do spec aprovado às 16:27 sem uma pergunta própria.
Status: assumida pela IA. A revisão independente apontou que, fixado, uma troca de URL ou de segredo vazado não alcançaria os contratos em análise manual; a dúvida ficou em aberto para o Bolt 5. Requisitos: RF-09, RF-12.

**8.3 Suposições da escrita dos requisitos**

- O CPF fica fora do esquema do tenant, porque todo contrato o tem (RF-05).
- A consulta pela API devolve, além do estado, as decisões tomadas e as explicações (RF-13), coerente com "decisões explicadas".

Status: assumidas pela IA ao escrever os documentos, sujeitas à revisão do usuário.
