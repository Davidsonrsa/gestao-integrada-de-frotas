# Roadmap

- [x] Equipamento: dados do contrato, início e término na ficha, com edição administrativa e salvamento/recarga validados
- [x] Medições: valores com somente duas casas decimais, conferidos na medição de novembro/2026

- [x] Compactar o comparativo de cotações e reforçar separações entre itens e fornecedores — cotação salva e edição de preços conferidas
- [x] Notas fiscais: ampliar visualização de descrição/observação e manter o mesmo conteúdo no formulário de edição — nota 15 conferida e testes de preservação aprovados

- [x] Monitoring: liberar campos de implemento para colaboradores sem liberar operadores — edição, salvamento e recarga verificados
- [x] Monitoring: corrigir busca de notas com espaços e acentos, preservando pesquisa de prefixos — nota existente encontrada e 10 testes aprovados

- [x] Cotação: preencher vários itens e salvar todos juntos — validado com salvamento e recarga
- [x] Equipamento: exibir custos das notas fiscais por período, com data, descrição e total — validado com notas reais

- [x] Ajustar impressão e PDF das medições para uma folha A4 com assinaturas e validar os dois modelos

- [x] Registrar histórico dos horímetros de operadores com acesso e impressão somente do administrador
- [ ] Solicitar localização nos lançamentos do operador nas duas telas e validar o fluxo

- [x] Restringir exclusão de contratos aos administradores
- [x] Ajustar totais e assinaturas no layout de impressão das cotações
- [x] Validar a impressão da cotação
- [x] Validar segurança e publicar a versão atual
- [x] Exibir todos os acessos administrativos no menu do celular
- [x] Restringir cadastro, edição e exclusão de usuários ao administrador MAT 0001
- [x] Corrigir receita bruta da CASAN para usar o valor mensal real das medições
- [x] Corrigir exclusão de mês e clonar equipamentos do período anterior
- [x] Permitir editar itens já lançados dentro da cotação
- [x] Ajustar assinaturas da impressão de medições para caber na folha A4
- [x] Criar tabelas do estoque para salvar cadastros de todas as telas
- [x] Pneus: saída e exclusão
- [x] Cotação: exibir total em destaque, unitário abaixo e menor preço em verde
- [x] Ajustar plano e histórico de manutenção para impressão A4 compacta e conferir botão Imprimir
- [x] Incluir observações do supervisor/técnico com assinatura abaixo e validar na mesma folha A4
- [x] Preencher automaticamente códigos dos filtros cadastrados ao criar nova manutenção
- [x] Igualar a visualização do relatório salvo no equipamento à do anexo no histórico
- [x] Imprimir relatório somente dos equipamentos vencidos
- [x] Estoque: produtos sem código interno/categoria/localização/modelo/fornecedor, só 1 campo de estoque, foto da peça; entradas sem série/responsável/observação/localização/valores; pneus com foto
- [x] Reduzir campo de busca da frota para exibir todos os botões sem corte
- [x] Criar relatório dos equipamentos filtrados por CL, busca e vencidos com testes de seleção
- [x] Alinhar campo de busca aos demais botões e compactar botões para caberem em uma linha
- [x] Compactar resumo de filtros/óleos com números dos equipamentos e conferir impressão autenticada na CL 05
- [x] Colocar equipamentos como 1ª coluna e quantidade de equipamentos como 2ª no resumo impresso
- [x] Criar cotação com códigos e quantidades dos filtros da seleção da frota e validar os itens salvos
- [ ] Perfil Operador: enum app_role + tabela operador_equipamentos + RLS (frota e pendências restritas)
- [ ] Admin: cadastrar/editar usuário com tipo Operador e equipamentos designados
- [ ] Frontend: operador vê só Frota, lança horímetro e cadastra pendências (sem editar/excluir)
- [ ] Validar com tsgo, testes e Playwright (login como operador)
- [x] Destacar blocos de sistema (motor, combustível, transmissão, hidráulico, vazamentos, eletricidade, eixos, carregador) no formulário de manutenção
- [ ] Validar lançamento com localização como operador — bloqueado: aprovação de login como operador recusada
- [x] Frota: campo Catálogos com links da frota (ADM cadastra/remove, todos visualizam) — validado no app
- [x] Pedido de compra: item ganho verde, perdido vermelho
- [x] Operador não cadastra pendências, só horímetro (tela + regra no banco)
- [x] Catálogos: anexar PDF (bucket privado, ADM envia/remove, todos abrem)
- [x] Operador acessa somente atualização de horímetro
- [x] RV-01/02/03: horímetro do implemento com controle da próxima manutenção
- [x] Concluir e validar HP/HI na medição de Bom Despacho — salvamento, recarga e impressão A4 verificados
- [x] Adaptar Copasa Varginha: manter manhã/tarde e acrescentar HP/HI ao final — salvamento, recarga e impressão A4 verificados

- [x] Tarifas HP/HI manuais em Bom Despacho e Copasa Varginha; campos em branco e cálculo/salvamento conferidos, 12 testes aprovados.

- [x] Corrigir abertura de Pendências na Frota — botão geral e botão do equipamento verificados no aplicativo.
