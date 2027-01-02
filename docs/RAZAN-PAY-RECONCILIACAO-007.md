# Operação RAZAN — reconciliação PAY e Studio V2

- Base main: 86ad0b424bbe4a8900a7b49bf57d34b091e2ac18. PR #1 anterior: 29d8ad15c980a9255b53858433c72dc3698c2ab9.
- Mantidos catálogo ampliado (quatro coleções e quatro acessos digitais), referências locais RP de 96 bits e CSV razan-pay.v2 para todo pagamento gerado, além do visual Signature Fusion, espera manual e instalação PWA.
- Não foi alterado o contrato BR Code, recebedor ou chave. Link curto físico preservado. Vendedor/comissões não são requisito operacional; referência de atendimento legada permanece opcional e ferramenta antiga não tem link público na tela de pagamento.
- O CSV é somente cobrança GERADO_NAO_CONFIRMADO, nunca comprovante. Referência local RP não é TxID bancário. Razan Stock deverá importar como registro não confirmado e conciliar por operador autorizado após conferência de extrato; não integrar saldo, estoque ou confirmação via navegador público.
- Testes locais: 21 verificações Pix e testes PWA/QR/fallback. CI browser ampliado para catálogo, URLs, exportação CSV, espera e responsividade. Não publicar antes do gate.
- PR #2 Studio V2 independente, home/catálogo/busca/encomendas. CI anterior passou; revisão visual e validação física/bancária pendentes. Nenhum custo novo.
