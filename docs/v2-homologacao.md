# RAZAN Studio V2 — homologação

## Auditoria estática 2027-01-02
- IDs literais duplicados: nenhum encontrado na leitura do HTML (não inclui DOM dinâmico).
- Ordem: início, projetos, catálogo, lançamentos, oficina, como, orçamento, contato, Razan Sites.
- Razan Pay: link para página existente; não confirma recebimento.

## Testes obrigatórios antes de publicar
- Desktop 1440px, tablet 768px, mobile 360px e 390px: comparar capturas com main, sem overflow horizontal.
- Menu, busca com e sem acentos, coleção vazia, retorno, visualizador 3D, encomenda, WhatsApp, link Razan Sites.
- Teclado, foco, Escape, redução de movimento, contraste, imagens e console.
- Pix: conferir valor e destinatário no banco; geração não equivale a recebimento. Não realizar cobrança real no teste.
- Validar merge com main e preservar mudanças concorrentes.

## Stock — proposta, não integração implementada
Consumir somente projeção pública de catálogo, com identificador estável, nome, preço em centavos, moeda, disponibilidade e atualização. Nunca publicar custos, fornecedores, dados pessoais ou credenciais. Manter catálogo atual até validar fonte real. Disponibilidade desconhecida não significa estoque disponível. Baixa de estoque e confirmação de pagamento apenas no servidor autorizado, com idempotência e confirmação bancária real. Repositório/API Stock ainda não localizado.

## Estado
Não publicar até homologação visual e funcional. Não afirmar testes executados quando pendentes.
