# RAZAN PAY — Continuidade 2027-01-02

PR #1 (rascunho). Base principal preservada. Commit checkout c0a6b4db5ba4e8a71ae92d0602fdacc3e79a315f; QR local 6a0bf80b08ee8242468d832c0441d98341f20a63.

## QA
- Node 24: 19 verificações aprovadas com `node pay/test.cjs` (DOM simulado). Seis presets, quatro valores personalizados, sete valores inválidos, origem inválida e unicidade da referência. CRC conferido por implementação independente em tabela e campos TLV analisados. Dez matrizes QR produzidas pela biblioteca local; decodificação independente NÃO executada.
- Teste local Chromium bloqueado por ausência do executável real; Android/iOS/desktop e leitura bancária ainda não homologados.
- Página pública anterior visível por busca; alterações ainda na branch.
- Imagens e preço R$ 44,90 confirmados no index oficial para Seu Zé Pilintra, Ogum e Iemanjá. Imagens são apresentações/simulações, não prova de estoque. Nenhum preço novo inventado.
- QR code em página gerado localmente; biblioteca MIT com licença preservada; nenhum CDN executável na página.
- Manual oficial: https://www.bcb.gov.br/content/estabilidadefinanceira/pix/Regulamento_Pix/II_ManualdePadroesparaIniciacaodoPix.pdf

## Contrato inicial de exportação Razan Stock
CSV de uma cobrança: schema, seller_id, txid, amount_cents, currency, created_at, status.
schema=razan-pay.v1; currency=BRL; amount_cents inteiro positivo; status=GERADO_NAO_CONFIRMADO. Referência de vendedor tem prefixo declarado na URL + sufixo aleatório de 12 caracteres hex. Identificador não autentica vendedor. Valores e referência do navegador são dados não confiáveis: importador deve validar estrutura, limite, duplicidade e origem. Não registrar venda paga, não dar baixa automática no estoque nem calcular comissão a partir deste CSV. Somente após evento do PSP validado no backend, com chave/valor/identificador conferidos, realizar transação idempotente no estoque. CSV não contém nome do comprador ou credenciais. Sem integração bancária ativa.

## MakerWorld
Modelo original aberto no navegador: https://makerworld.com/en/models/3274459-customizable-qr-code-keychain?from=search#profileId-3713379
Customize exige login. O autor informa máximo de 32 caracteres ASCII (QR versão 2), mas a URL permanente solicitada tem 47 caracteres. Não encurtar/truncar sem autorização; não entregar modelo recriado. A licença exibida é Standard Digital File License; verificar termos de uso comercial antes de vender/distribuir o derivado. Impressão e exportação 3MF ainda bloqueadas. Próximos passos: conta autorizada + decidir sobre redirecionamento curto gratuito ou outra abordagem que preserve a URL e formato; AMS branco/preto, A1 Mini 0,2mm, teste unitário de leitura, só depois lote.
