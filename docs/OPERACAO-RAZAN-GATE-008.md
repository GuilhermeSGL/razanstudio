# Operação Razan — gate integrado 008
Esta branch de homologação reúne as árvores aprovadas de PR #1 (PAY) e PR #2 (Studio V2); não altera main nem as branches originais. Os arquivos do aplicativo foram preservados.
- Teste integrado em caminho /razanstudio/, 360/390/768/1440 px, fluxo site → checkout → QR, CSV real gerado localmente, espera sem confirmação falsa, reset, links e escopo PWA/offline.
- Nenhuma transação bancária é executada. CSV v2 informa apenas GERADO_NAO_CONFIRMADO; reference_id local não é comprovante ou TxID bancário.
- Não simular baixa de estoque. Conferência real em extrato, operador autorizado, conciliação de pedido e idempotência permanecem requisito do Stock.
- Gate de publicação: CI integral, revisão visual, validação física do QR, validação bancária, homologação Stock.
