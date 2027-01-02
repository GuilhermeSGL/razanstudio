# RAZAN PAY — QA e arquitetura de vendas presenciais

Data: 2027-01-02. Branch de trabalho: feat/razan-pay-qr-vendedores.

## Evidências verificadas
- pay/index.html na main contém Pix Copia e Cola com campo de valor e CRC16, mas NÃO renderiza QR Code de pagamento.
- RAZAN_PAY_QR.png foi decodificado: https://guilhermesgl.github.io/razanstudio/pay/
- pix_guilherme.webp foi decodificado: payload Pix estático sem valor.
- QR-keychain.3mf é uma peça de origem MakerWorld Parametric Model Maker, com aproximadamente 65 x 57 x 3 mm. Geometria original não prova que contenha o QR RAZAN PAY; há necessidade de personalização. Perfil identificado: Bambu Lab P2S, não A1 Mini. Ausência de gcode fatiado no arquivo.
- Checkpoint main original c8618a352539f8109a2c29a5b6aa44fd74e01d3e.

## Plano de validação antes de produção
1. Abrir branch e testar QR do site e do Pix com ao menos 2 apps bancários sem efetuar pagamento não autorizado.
2. Simular apenas geração de cobrança; NÃO simular confirmação de recebimento.
3. Conferir titular e chave no banco do proprietário.
4. Utilizar URL de vendedor como /pay/?v=V01, /pay/?v=V02 etc. Esses parâmetros identificam a origem do acesso, NÃO são prova de transação paga.
5. Para conciliação real: integração autenticada de PSP/banco e webhook validado no servidor. Não colocar credenciais em GitHub Pages nem confiar em relatórios gerados apenas no navegador.
6. Regerar chaveiro personalizado com QR do link, base branca e módulos pretos, quiet zone >=4 módulos. No protótipo, 45–55 mm de largura e módulo >= 0.9 mm com bico 0.2 mm (requer avaliação do QR final), relevo 0.4–0.6 mm e base 2.4–3 mm. Testar leitura em Android e iOS, em diferentes iluminações e distâncias.
7. Antes de vender peças derivadas de modelos de terceiros, verificar licença comercial.
8. Catalogar modelos, filamento, tempo, purga, custo por peça boa, preço, estoque e defeitos.
